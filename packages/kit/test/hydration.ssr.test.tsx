import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { renderToString } from "@solidjs/web";
import { hydrationFixtures } from "./hydration/fixtures";
import { serverHtmlFile } from "./hydration/paths";

// Renders the server half of the hydration check. `pnpm test:hydration` hydrates
// these strings on the client (test/props-once.hydration.test.tsx).
it("server renders every hydration fixture", () => {
	const html: Record<string, string> = {};
	for (const [name, fixture] of Object.entries(hydrationFixtures)) {
		html[name] = renderToString(fixture);
		expect(html[name]).toContain("data-prop");
	}
	mkdirSync(dirname(serverHtmlFile), { recursive: true });
	writeFileSync(serverHtmlFile, JSON.stringify(html, null, 1));
});

import { portalFixtures } from "./hydration/portal-fixtures";
import { portalHtmlFile } from "./hydration/paths";
it("server renders portal hydration fixtures", () => {
	const html: Record<string, string> = {};
	for (const [name, fixture] of Object.entries(portalFixtures)) {
		html[name] = renderToString(fixture);
		expect(html[name]).toContain("data-portal-node");
	}
	mkdirSync(dirname(portalHtmlFile), { recursive: true });
	writeFileSync(portalHtmlFile, JSON.stringify(html, null, 1));
});

import { DefaultOpenDrawer } from "./hydration/default-open-drawer";

it("renders the drawer trigger before its client-only portal mounts", () => {
	const html = renderToString(DefaultOpenDrawer);
	expect(html).toContain('aria-expanded="true"');
	expect(html).not.toContain('role="dialog"');
	const file = new URL("../.hydration/default-open-drawer.html", import.meta.url);
	mkdirSync(dirname(file.pathname), { recursive: true });
	writeFileSync(file, html);
});
