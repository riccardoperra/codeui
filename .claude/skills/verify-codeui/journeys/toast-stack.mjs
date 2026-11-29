const rects = page => page.$$eval('[data-cui-stack] > [data-cui="toast"]', els =>
	els.map(el => {
		const r = el.getBoundingClientRect();
		const visible = getComputedStyle(el.querySelector('[data-cui="toast-title"]')).opacity;
		return { index: el.getAttribute("data-cui-stack-index"), top: Math.round(r.top), bottom: Math.round(r.bottom), width: Math.round(r.width), contentOpacity: visible };
	}));
export default async ({ page, step, check, focus }) => {
	await page.waitForSelector('[data-cui-stack] > [data-cui="toast"]');
	await page.mouse.move(5, 5);
	await step("collapsed", async () => {});
	await check("collapsed: front is lowest, two peek above", async () => {
		const r = await rects(page);
		const by = i => r.find(x => x.index === String(i));
		const pass = r.length === 3 && by(0).contentOpacity === "1" && by(1).contentOpacity === "0" &&
			by(1).top < by(0).top && by(2).top < by(1).top && by(0).top - by(2).top < 40;
		return { pass, r };
	});
	await step("hover fans out", async () => {
		const front = page.locator('[data-cui-stack-index="0"]');
		await front.hover();
	});
	await check("expanded: no overlap, all readable", async () => {
		const r = (await rects(page)).sort((a, b) => a.top - b.top);
		const pass = r.every((x, i) => x.contentOpacity === "1" && (i === 0 || r[i - 1].bottom <= x.top));
		return { pass, r };
	});
	await step("pointer leaves", async () => { await page.mouse.move(5, 5); });
	await check("collapsed again", async () => {
		const r = await rects(page);
		return { pass: r.filter(x => x.contentOpacity === "0").length === 2, r };
	});
	await step("Tab reaches a toast", async () => { await page.keyboard.press("Tab"); });
	await check("focus expands the stack", async () => {
		const r = await rects(page);
		return { pass: r.every(x => x.contentOpacity === "1"), r, focus: await focus() };
	});
};
