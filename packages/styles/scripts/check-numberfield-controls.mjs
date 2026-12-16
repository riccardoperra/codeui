import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

// An app bundler may emit numberfield.css before button.css, so the step buttons
// must keep their size whichever stylesheet loads last.
const [theme, numberField, button] = await Promise.all(
	["theme", "numberfield", "button"].map(name =>
		readFile(new URL(`../dist/${name}.css`, import.meta.url), "utf8"),
	),
);
const browser = await chromium.launch();
try {
	const page = await browser.newPage();
	for (const order of [
		[numberField, button],
		[button, numberField],
	]) {
		await page.setContent(`
			<style>${[theme, ...order].join("\n")}</style>
			<div class="cui-numberfield cui-field" data-field-size="sm">
				<div class="cui-numberfield-group">
					<input class="cui-field-input cui-numberfield-input" data-size="sm" />
					<div class="cui-numberfield-controls" style="display: flex">
						<button class="cui-button cui-numberfield-control-button" data-size="sm" data-ghost>+</button>
						<button class="cui-button cui-numberfield-control-button" data-size="sm" data-ghost>-</button>
					</div>
				</div>
			</div>
		`);
		const sizes = await page
			.locator(".cui-numberfield-control-button")
			.evaluateAll(buttons =>
				buttons.map(({ offsetWidth, offsetHeight }) => [offsetWidth, offsetHeight]),
			);
		assert.deepEqual(
			sizes,
			[
				[14, 14],
				[14, 14],
			],
			"NumberField step buttons stay 14px square after button.css loads",
		);
	}
} finally {
	await browser.close();
}
