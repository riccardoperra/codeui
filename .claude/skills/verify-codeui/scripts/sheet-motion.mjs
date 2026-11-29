// Records what a Sheet animates with motion on (drive.mjs turns motion off).
// usage: node .claude/skills/verify-codeui/scripts/sheet-motion.mjs <baseUrl> <storyId> <openButtonName> [reduce]
import { launch } from "../../../../tools/baseline/browser.mjs";

const [base, story, buttonName, reduce] = process.argv.slice(2);
const browser = await launch();
const context = await browser.newContext({
	viewport: { width: 1280, height: 900 },
	reducedMotion: reduce ? "reduce" : "no-preference",
});
const page = await context.newPage();
await page.goto(`${base}/iframe.html?id=${story}&viewMode=story`, { waitUntil: "networkidle" });

const snapshot = () =>
	page.evaluate(() => {
		const pick = sel => {
			const el = document.querySelector(sel);
			if (!el) return null;
			return {
				motion: el.getAttribute("data-motion"),
				anims: el.getAnimations().map(a => {
					const t = a.effect.getTiming();
					return {
						type: a.constructor.name,
						name: a.animationName ?? a.transitionProperty,
						duration: t.duration,
						easing: t.easing === "linear" ? getComputedStyle(el).transitionTimingFunction || getComputedStyle(el).animationTimingFunction : t.easing,
					};
				}),
				transform: getComputedStyle(el).transform,
				opacity: getComputedStyle(el).opacity,
			};
		};
		return { content: pick('[data-cui="sheet-content"]'), overlay: pick('[data-cui="sheet-overlay"]') };
	});

const result = {};
// Pointer open
await page.getByRole("button", { name: buttonName }).click();
await page.waitForTimeout(30);
result.pointerOpen = await snapshot();
await page.waitForTimeout(600);
// Pointer close via the close button
await page.locator('[data-cui="sheet-close-button"]').click();
await page.waitForTimeout(30);
result.pointerClose30ms = await snapshot();
await page.waitForTimeout(120);
result.pointerClose150ms = await snapshot();
await page.waitForTimeout(450);
result.after600ms = await snapshot();
// Interrupt: close, then reopen 80ms into the exit
await page.getByRole("button", { name: buttonName }).click();
await page.waitForTimeout(600);
await page.locator('[data-cui="sheet-close-button"]').click();
await page.waitForTimeout(80);
result.interruptMidExit = await snapshot();
await page.getByRole("button", { name: buttonName }).click({ force: true });
await page.waitForTimeout(20);
result.interruptReopened20ms = await snapshot();
await page.waitForTimeout(600);
result.interruptSettled = await snapshot();
await page.keyboard.press("Escape");
await page.waitForTimeout(600);
// Keyboard open
await page.getByRole("button", { name: buttonName }).focus();
await page.keyboard.press("Enter");
await page.waitForTimeout(30);
result.keyboardOpen = await snapshot();
await page.keyboard.press("Escape");
await page.waitForTimeout(30);
result.keyboardClose30ms = await snapshot();
console.log(JSON.stringify(result, null, 1));
await browser.close();
