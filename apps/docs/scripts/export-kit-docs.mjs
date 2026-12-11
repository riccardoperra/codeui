#!/usr/bin/env node
// Writes the kit docs as Markdown into packages/kit/docs, so @codeui/solid ships them.
//
//   packages/kit/docs/llms.txt            the /llms.txt index, with links relative to docs/
//   packages/kit/docs/llms-full.txt       the /llms-full.txt bundle
//   packages/kit/docs/<page>.md           one file per page the index links: /docs/<page> is docs/<page>.md
//   packages/kit/skills/codeui/references/  component quick references, index and design checklist
//
// It renders through src/lib/llms.ts and the same MDX pipeline as the site (remark-kit expands demos,
// props tables and palettes), loaded with Vite. Links between exported pages become relative.
//
// Fails when a page cannot be rendered, keeps an unexpanded MDX tag, or a link in the index or in a
// page points to a file that was not written. The kit runs it on prepack, after `pnpm build:kit`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { createServer } from 'vite';
import { remarkKit } from '../src/lib/remark-kit.ts';

const docsDir = path.resolve(import.meta.dirname, '..');
const kitDir = path.resolve(docsDir, '../../packages/kit');
const referencesDir = 'skills/codeui/references';

/** `/docs/components/badge` is `components/badge.md`. `/docs` is `index.md`. */
const fileOf = url => `${url.replace(/^\/docs\/?/, '').replace(/\/$/, '') || 'index'}.md`;

function componentReference(markdown, title, pageLink) {
	const headings = [...markdown.matchAll(/^## (.+?) \[#([^\]]+)\][ \t]*$/gm)];
	const sections = new Map(headings.map(([heading, label, anchor], index) => {
		const start = headings[index].index + heading.length;
		return [anchor, { label, body: markdown.slice(start, headings[index + 1]?.index).trim() }];
	}));
	const use = sections.get('when-to-use');
	const demo = sections.get('live-demo');
	if (!use?.body || !demo?.body || !sections.has('ready-api')) {
		throw new Error('A component reference needs When to use, Live demo and Ready API sections.');
	}

	const details = ['ready-api', 'anatomy', 'styled-parts-api', 'variants', 'states'].flatMap(anchor => {
		const section = sections.get(anchor);
		return section ? [`- [${section.label}](${pageLink}#${anchor})`] : [];
	});

	const summary = [use.body, '## Basic usage', demo.body].join('\n\n')
		.replace(/\]\((#[^)\s]+)\)/g, `](${pageLink}$1)`);
	return [`# ${title}`, summary, '## Reference', [...details, `- [Full documentation](${pageLink})`].join('\n')].join('\n\n');
}

const server = await createServer({
	configFile: false,
	root: docsDir,
	logLevel: 'warn',
	appType: 'custom',
	server: { middlewareMode: true, hmr: false, ws: false },
	resolve: { tsconfigPaths: true },
	plugins: [fumadocsMdx({ globalOptions: { mdxOptions: { remarkPlugins: plugins => [remarkKit, ...plugins] } } })],
});

const failures = [];
try {
	const { kitIndex, kitFull } = await server.ssrLoadModule('/src/lib/llms.ts');
	const { source, docsLlms } = await server.ssrLoadModule('/src/lib/source.ts');

	const urls = new Set();
	const index = kitIndex({ page: url => (urls.add(url), fileOf(url)), full: 'llms-full.txt' });
	const files = new Map([...urls].map(url => [url, `docs/${fileOf(url)}`]));

	/** Rewrites `](/docs/x#y)` to a path relative to `from`, when /docs/x is exported. */
	const relink = (markdown, from) =>
		markdown.replace(/\]\((\/docs[^)#\s]*)(#[^)\s]*)?\)/g, (match, url, hash = '') => {
			const target = files.get(url.replace(/\/$/, '') || '/docs');
			return target ? `](${path.posix.relative(path.posix.dirname(from), target)}${hash})` : match;
		});

	rmSync(path.join(kitDir, 'docs'), { recursive: true, force: true });
	rmSync(path.join(kitDir, referencesDir), { recursive: true, force: true });
	const written = [];
	const write = (file, body) => {
		const target = path.join(kitDir, file);
		mkdirSync(path.dirname(target), { recursive: true });
		writeFileSync(target, body.endsWith('\n') ? body : `${body}\n`);
		written.push(file);
	};

	const components = [];
	for (const [url, file] of files) {
		const page = source.getPages().find(p => p.url === url);
		if (!page) {
			failures.push(`${url}: the index links a page the source does not have`);
			continue;
		}
		try {
			const markdown = await docsLlms.page(page);
			const tags = markdown.match(/<(SolidDemo|HtmlDemo|CssPlayground|PropsTable|TypeTable|Anatomy|ColourPalette|PaletteMatrix)\b/g);
			if (tags) failures.push(`${file}: unexpanded ${[...new Set(tags)].join(', ')}`);
			write(file, relink(markdown, file));

			if (url.startsWith('/docs/components/')) {
				const name = path.posix.basename(file);
				const reference = `${referencesDir}/${name}`;
				const pageLink = path.posix.relative(referencesDir, file);
				write(reference, relink(componentReference(markdown, page.data.title, pageLink), reference));
				components.push(`- [${page.data.title}](${name}): ${page.data.description}`);
			}
		} catch (error) {
			failures.push(`${file}: ${error instanceof Error ? error.message : error}`);
		}
	}
	write('docs/llms.txt', index);
	write('docs/llms-full.txt', relink(await kitFull(), 'docs/llms-full.txt'));
	write(`${referencesDir}/index.md`, `# CodeUI components\n\n${components.join('\n')}\n`);

	const design = readFileSync(path.join(kitDir, 'DESIGN.md'), 'utf8');
	const checklist = design.split(/^## /m).find(section => section.startsWith('12. Review checklist\n'));
	if (!checklist) throw new Error('DESIGN.md is missing the review checklist.');
	const designLink = path.posix.relative(referencesDir, 'DESIGN.md');
	write(`${referencesDir}/design-checklist.md`, `# ${checklist.trim()}\n\n[Inkstone design specification](${designLink})`);

	// Every relative link in the written files must reach a written file.
	for (const file of written) {
		const text = readFileSync(path.join(kitDir, file), 'utf8');
		for (const [, link] of text.matchAll(/\]\(([^)\s#:/][^)\s#:]*\.(?:md|txt))(?:#[^)\s]*)?\)/g))
			if (!existsSync(path.join(kitDir, path.dirname(file), link))) failures.push(`${file}: links to missing ${link}`);
	}
	console.log(`Wrote ${files.size} docs pages, ${components.length} component references, and their indexes.`);
} finally {
	await server.close();
}

if (failures.length) {
	console.error(`\n${failures.length} problems:\n${failures.map(f => `- ${f}`).join('\n')}`);
	process.exit(1);
}
