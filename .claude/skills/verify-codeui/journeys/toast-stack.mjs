const rects = page =>
	page.$$eval('[data-cui-stack] > [data-cui="toast"]:not([data-closed])', els =>
		els.map(el => {
			const r = el.getBoundingClientRect();
			const title = el.querySelector('[data-cui="toast-title"]');
			return {
				index: el.style.getPropertyValue("--cui-toast-index"),
				top: Math.round(r.top),
				bottom: Math.round(r.bottom),
				width: Math.round(r.width),
				contentOpacity: title ? getComputedStyle(title).opacity : null,
			};
		}),
	);

export default async ({ page, step, check, focus }) => {
	await page.waitForSelector('[data-cui-stack] > [data-cui="toast"][data-mounted]');
	await page.mouse.move(5, 5);
	await step("collapsed", async () => {});
	await check("collapsed: front is lowest, two peek above", async () => {
		const r = await rects(page);
		const by = i => r.find(x => x.index === String(i));
		const pass =
			r.length === 3 &&
			by(0).contentOpacity === "1" &&
			by(1).contentOpacity === "0" &&
			by(1).top < by(0).top &&
			by(2).top < by(1).top &&
			by(0).top - by(2).top < 40;
		return { pass, r };
	});
	await step("hover fans out", async () => {
		await page.locator('[data-cui="toast"][data-front]').hover();
	});
	await check("expanded: no overlap, all readable", async () => {
		const r = (await rects(page)).sort((a, b) => a.top - b.top);
		const pass = r.every(
			(x, i) => x.contentOpacity === "1" && (i === 0 || r[i - 1].bottom <= x.top),
		);
		return { pass, r };
	});
	await step("pointer leaves", async () => {
		await page.mouse.move(5, 5);
	});
	await check("collapsed again", async () => {
		const r = await rects(page);
		return { pass: r.filter(x => x.contentOpacity === "0").length === 2, r };
	});
	await step("Tab reaches a toast", async () => {
		await page.keyboard.press("Tab");
		await page.keyboard.press("Tab");
	});
	await check("focus expands the stack", async () => {
		const r = await rects(page);
		return { pass: r.every(x => x.contentOpacity === "1"), r, focus: await focus() };
	});
	await step("Escape closes the focused toast", async () => {
		await page.keyboard.press("Escape");
		await page.waitForTimeout(400);
	});
	await check("two toasts remain", async () => {
		const r = await rects(page);
		return { pass: r.length === 2, r };
	});
};
