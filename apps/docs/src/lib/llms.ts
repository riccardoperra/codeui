import type { Item, Node, Root } from 'fumadocs-core/page-tree';
import kit from '../../../../packages/kit/package.json';
import { docsLlms, source } from './source';

// The curated /llms.txt index and the /llms-full.txt bundle for @codeui/solid.
// Both walk the kit sidebar. The full bundle also includes the Inkstone colour rules.
// scripts/export-kit-docs.mjs writes the same index, with relative links, into packages/kit/docs.

/** Where the index links a page and the full bundle. The site serves `/docs/<page>.md` and `/llms-full.txt`. */
export interface IndexLinks {
	page: (url: string) => string;
	full: string;
}

const subpaths = Object.keys(kit.exports)
	.filter(key => key !== '.' && key !== './package.json' && key !== './tokens')
	.map(key => `@codeui/solid/${key.slice(2)}`);

const markdownUrl = (url: string) => `${url.replace(/\/$/, '')}.md`;
const colourGuide = source.getPage(['design', 'color']);

const siteLinks: IndexLinks = { page: markdownUrl, full: '/llms-full.txt' };

function pageLine(node: Node, links: IndexLinks) {
	if (node.type !== 'page') return [];
	const page = source.getNodePage(node);
	if (!page) return [];
	const description = page.data.description ? `: ${page.data.description}` : '';
	return [`- [${page.data.title}](${links.page(page.url)})${description}`];
}

/** Lines of one sidebar root: separators become headings, pages become links. */
function section(nodes: Node[], depth: number, links: IndexLinks): string[] {
	const out: string[] = [];
	for (const node of nodes) {
		if (node.type === 'separator') out.push('', `${'#'.repeat(depth)} ${node.name}`, '');
		else if (node.type === 'folder') out.push(...(node.index ? pageLine(node.index, links) : []), ...section(node.children, depth + 1, links));
		else out.push(...pageLine(node, links));
	}
	return out;
}

function roots(tree: Root) {
	const folders = tree.children.filter(n => n.type === 'folder');
	const isDesign = (n: Node) => n.type === 'folder' && n.$id?.includes('design');
	return { kitRoot: folders.find(n => n.$id?.includes('(kit)')), designRoot: folders.find(isDesign) };
}

export function kitIndex(links: IndexLinks = siteLinks) {
	const { kitRoot, designRoot } = roots(source.getPageTree());
	return [
		`# CodeUI kit (@codeui/solid ${kit.version})`,
		'',
		'> Accessible Solid components with the CodeImage look, built on Kobalte. Every color, radius, and spacing value is a --cui-* CSS custom property.',
		'',
		`- Install: \`pnpm add @codeui/solid solid-js\`. Peer dependency: solid-js ${kit.peerDependencies['solid-js']}. Solid components automatically import their CSS and theme. CSS-only consumers load theme.css and component files, or all.css. No vanilla-extract plugin is required. See Installation.`,
		'- Ready components import from `@codeui/solid` or a component entry such as `@codeui/solid/combobox`.',
		`- Styled parts for custom layouts: ${subpaths.filter(s => s.endsWith('/parts')).map(s => `\`${s}\``).join(', ')}.`,
		'- Token objects import from `@codeui/solid` or `@codeui/solid/tokens`.',
		...(colourGuide ? [`- Use the [Inkstone colour rules](${links.page(colourGuide.url)}) when styling an interface.`] : []),
		`- Each link below is the Markdown of one page. [All kit pages in one file](${links.full}).`,
		...(kitRoot?.type === 'folder' ? section(kitRoot.children, 2, links) : []),
		'',
		'## Optional',
		'',
		'The Inkstone design language behind the kit. Read it before changing a visual rule.',
		'',
		...(designRoot?.type === 'folder' ? [
			...(designRoot.index ? pageLine(designRoot.index, links) : []),
			...designRoot.children.filter(node => node.type !== 'page' || node.url !== colourGuide?.url).flatMap(node => pageLine(node, links)),
		] : []),
		'',
	].join('\n');
}

export async function kitFull() {
	const { kitRoot } = roots(source.getPageTree());
	const pages: Item[] = [];
	const visit = (node: Node) => {
		if (node.type === 'page') pages.push(node);
		if (node.type === 'folder') {
			if (node.index) pages.push(node.index);
			node.children.forEach(visit);
		}
	};
	if (kitRoot) visit(kitRoot);
	const content = [...pages.map(node => source.getNodePage(node)), colourGuide];
	const rendered = await Promise.all(content.filter(page => page !== undefined).map(page => docsLlms.page(page)));
	return rendered.join('\n\n');
}

// Keep the npm package export and the Solid bundle independent of the Rust site.
export function siteIndex() {
	return kitIndex() + [
		'',
		'## Native desktop (Rust)',
		'',
		'- [CodeUI for Rune](/docs/native.md)',
		'- [Native component index for agents](/docs/native/agents.md)',
		'- [All native guides and components](/llms-native.txt)',
		'',
	].join('\n');
}

export async function nativeFull() {
	const pages = source.getPages()
		.filter(page => page.slugs[0] === 'native')
		.sort((a, b) => a.url.localeCompare(b.url, 'en'));
	return (await Promise.all(pages.map(page => docsLlms.page(page)))).join('\n\n');
}

export const text = (body: string, type = 'text/plain') =>
	new Response(body, { headers: { 'Content-Type': `${type}; charset=utf-8` } });
