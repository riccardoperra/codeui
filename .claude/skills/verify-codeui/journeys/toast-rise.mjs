// Toaster: the toast follows the page theme and sits 80px from the bottom of its frame.
export default async ({ page, step, check, theme }) => {
	const toast = page.getByRole("status").first();
	await step("toasts shown", () => toast.waitFor());
	await check("follows the page theme", async () => {
		const value = await toast.getAttribute("data-cui-theme");
		const scheme = await toast.evaluate(el => getComputedStyle(el).colorScheme);
		return { pass: value === null && scheme.includes(theme), value, scheme };
	});
	await check("80px from the bottom of the frame, radius 16, explicit line height", async () => {
		const m = await page.evaluate(() => {
			const region = document.querySelector("[data-cui=toast-region]");
			const frame = region.parentElement.getBoundingClientRect();
			const front = document.querySelector("[role=status][data-front]");
			const last = front.getBoundingClientRect();
			const c = getComputedStyle(front);
			return { gap: Math.round(frame.bottom - last.bottom), radius: c.borderRadius, fontSize: c.fontSize, lineHeight: c.lineHeight };
		});
		return { pass: m.gap === 80 && m.radius === "16px" && m.lineHeight !== "normal", ...m };
	});
};
