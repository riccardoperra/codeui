#!/usr/bin/env node
// Counts Solid dev diagnostics ([CODE] console reports) per story and theme.
// Usage: node diagnostics.mjs <story-id>... [--theme dark|light|both] [--run <runId>] [--out <file.json>]
// Needs a `launch.mjs --dev` run: Solid prints diagnostics only from its dev build.
// Stories load with `?attribution`, which the Storybook preview turns into `attribution.enable()`.
// `at` falls back to the JSX site of the nearest located component, so a Kobalte finding can point at kit
// source. `owner` is the innermost component in the report's `in` chain: read it before blaming the kit.
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import { loadRun } from "./lib.mjs";

const args = process.argv.slice(2);
const option = name => {
	const index = args.indexOf(`--${name}`);
	if (index === -1) return undefined;
	const [value] = args.splice(index, 2).slice(1);
	return value;
};
const theme = option("theme") ?? "both";
const runId = option("run");
const out = option("out");
const ids = args;
const run = await loadRun(runId);
if (!run || run.mode !== "dev") {
	console.error(
		"No dev run found. Start one with: node .claude/skills/verify-codeui/scripts/launch.mjs --dev",
	);
	process.exit(1);
}
const themes = theme === "both" ? ["dark", "light"] : [theme];

const interactions = [
	[
		/tabs|segmentedcontrol/,
		async page => {
			const tabs = page.getByRole("tab");
			if (!(await tabs.count())) return;
			await tabs.first().focus();
			for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
			await tabs.nth(Math.min(1, (await tabs.count()) - 1)).click({ force: true });
		},
	],
	[
		/dropdownmenu|menubar/,
		async page => {
			await page.locator("#storybook-root button").first().click();
			await page.getByRole("menu").first().waitFor({ timeout: 3000 });
			for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown");
			await page.keyboard.press("ArrowRight");
			await page.waitForTimeout(200);
			await page.keyboard.press("Escape");
			await page.keyboard.press("Escape");
		},
	],
	[
		/contextmenu/,
		async page => {
			await page
				.locator("#storybook-root [data-cui], #storybook-root div")
				.first()
				.click({ button: "right" });
			await page.keyboard.press("ArrowDown");
			await page.keyboard.press("Escape");
		},
	],
	[
		/switch/,
		async page => {
			const switches = page.getByRole("switch");
			for (let i = 0; i < (await switches.count()); i++)
				await switches.nth(i).click({ force: true });
		},
	],
	[
		/commandmenu/,
		async page => {
			const input = page.getByRole("combobox").first();
			if (!(await input.count()))
				await page.locator("#storybook-root button").first().click();
			await page.getByRole("combobox").first().waitFor({ timeout: 3000 });
			await page.keyboard.type("a");
			await page.keyboard.press("ArrowDown");
			await page.keyboard.press("ArrowDown");
		},
	],
	[
		/resizable/,
		async page => {
			const handle = page.getByRole("separator").first();
			await handle.focus();
			await page.keyboard.press("ArrowRight");
			await page.keyboard.press("ArrowLeft");
		},
	],
];

const browser = await chromium.launch();
const report = [];
for (const id of ids) {
	for (const t of themes) {
		const context = await browser.newContext({
			viewport: { width: 1280, height: 900 },
			colorScheme: t,
			reducedMotion: "reduce",
		});
		await context.addInitScript(
			value =>
				localStorage.setItem("sb-addon-themes-3", JSON.stringify({ current: value })),
			t,
		);
		const page = await context.newPage();
		const findings = new Map();
		const errors = [];
		page.on("pageerror", error => errors.push(error.message));
		page.on("console", message => {
			const text = message.text();
			const code = text.match(/^\[([A-Z_]+)\]/)?.[1];
			if (!code) return;
			const at = text.match(/\n\s*at (\S+)/)?.[1]?.replace(run.url, "") ?? "";
			const owner =
				(text.match(/\n\s*in (.*)/)?.[1] ?? "")
					.split(" › ")
					.filter(part => part.startsWith("<"))
					.at(-1) ?? "";
			const key = `${code} ${at} ${owner}`;
			const entry = findings.get(key) ?? { code, at, owner, count: 0, sample: text };
			entry.count++;
			findings.set(key, entry);
		});
		await page.goto(
			`${run.url}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&attribution`,
			{ waitUntil: "networkidle", timeout: 60000 },
		);
		await page.evaluate(
			value => document.documentElement.setAttribute("data-cui-theme", value),
			t,
		);
		await page.waitForTimeout(300);
		const interaction = interactions.find(([pattern]) => pattern.test(id))?.[1];
		if (interaction)
			await interaction(page).catch(error =>
				errors.push(`interaction: ${error.message.split("\n")[0]}`),
			);
		await page.waitForTimeout(500);
		report.push({ id, theme: t, errors, findings: [...findings.values()] });
		await context.close();
	}
}
await browser.close();
if (out) await writeFile(out, JSON.stringify(report, null, 2));
for (const { id, theme: t, errors, findings } of report) {
	const total = findings.reduce((sum, f) => sum + f.count, 0);
	console.log(
		`${id} [${t}] ${total} diagnostics${errors.length ? `, errors: ${errors.join("; ")}` : ""}`,
	);
	for (const f of findings) console.log(`  ${f.count}x ${f.code} ${f.at}`);
}
