#!/usr/bin/env node
// Writes the kit docs as Markdown into packages/kit/docs, so @codeui/solid ships them.
//
//   packages/kit/docs/llms.txt            the /llms.txt index, with links relative to docs/
//   packages/kit/docs/llms-full.txt       the /llms-full.txt bundle
//   packages/kit/docs/<page>.md           one file per page the index links: /docs/<page> is docs/<page>.md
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
const outDir = path.resolve(docsDir, '../../packages/kit/docs');

/** `/docs/components/badge` is `components/badge.md`. `/docs` is `index.md`. */
const fileOf = url => `${url.replace(/^\/docs\/?/, '').replace(/\/$/, '') || 'index'}.md`;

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
	const files = new Map([...urls].map(url => [url, fileOf(url)]));

	/** Rewrites `](/docs/x#y)` to a path relative to `from`, when /docs/x is exported. */
	const relink = (markdown, from) =>
		markdown.replace(/\]\((\/docs[^)#\s]*)(#[^)\s]*)?\)/g, (match, url, hash = '') => {
			const target = files.get(url.replace(/\/$/, '') || '/docs');
			return target ? `](${path.posix.relative(path.posix.dirname(from), target)}${hash})` : match;
		});

	rmSync(outDir, { recursive: true, force: true });
	const write = (file, body) => {
		mkdirSync(path.dirname(path.join(outDir, file)), { recursive: true });
		writeFileSync(path.join(outDir, file), body.endsWith('\n') ? body : `${body}\n`);
	};

	for (const [url, file] of files) {
		const page = source.getPages().find(p => p.url === url);
		if (!page) {
			failures.push(`${url}: the index links a page the source does not have`);
			continue;
		}
		try {
			const markdown = relink(await docsLlms.page(page), file);
			const tags = markdown.match(/<(SolidDemo|HtmlDemo|CssPlayground|PropsTable|TypeTable|Anatomy|ColourPalette|PaletteMatrix)\b/g);
			if (tags) failures.push(`${file}: unexpanded ${[...new Set(tags)].join(', ')}`);
			write(file, markdown);
		} catch (error) {
			failures.push(`${file}: ${error instanceof Error ? error.message : error}`);
		}
	}
	write('llms.txt', index);
	write('llms-full.txt', relink(await kitFull(), 'llms-full.txt'));

	// Every relative link in the written files must reach a written file.
	for (const file of ['llms.txt', 'llms-full.txt', ...files.values()]) {
		if (!existsSync(path.join(outDir, file))) continue;
		const text = readFileSync(path.join(outDir, file), 'utf8');
		for (const [, link] of text.matchAll(/\]\(([^)\s#:/][^)\s#:]*\.(?:md|txt))(?:#[^)\s]*)?\)/g))
			if (!existsSync(path.join(outDir, path.dirname(file), link))) failures.push(`${file}: links to missing ${link}`);
	}
	console.log(`Wrote ${files.size} pages, llms.txt and llms-full.txt to ${path.relative(process.cwd(), outDir)}.`);
} finally {
	await server.close();
}

if (failures.length) {
	console.error(`\n${failures.length} problems:\n${failures.map(f => `- ${f}`).join('\n')}`);
	process.exit(1);
}
