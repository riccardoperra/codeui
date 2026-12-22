// A selectable tile is one tab stop per choice; Enter selects it and moves the accent ring.
export default async ({ page, step, check, axe }) => {
	const tiles = page.getByRole("group", { name: "Metric" }).getByRole("button");
	const ring = tile =>
		tile.evaluate(el => ({
			outline: getComputedStyle(el).outline,
			offset: getComputedStyle(el).outlineOffset,
		}));
	await step("Tab to the second tile", async () => {
		await page.keyboard.press("Tab");
		await page.keyboard.press("Tab");
	});
	await check("the focused tile has a 2px ring outside its edge", async () => {
		const s = await ring(tiles.nth(1));
		return { pass: s.outline.includes("2px") && s.offset === "2px", ...s };
	});
	await step("Enter", () => page.keyboard.press("Enter"));
	await check("Enter selects the tile and clears the first", async () =>
		(await tiles.nth(1).getAttribute("aria-pressed")) === "true" &&
		(await tiles.nth(0).getAttribute("aria-pressed")) === "false",
	);
	await step("Tab on", () => page.keyboard.press("Tab"));
	await check("the selected tile keeps the inset accent ring", async () => {
		const s = await ring(tiles.nth(1));
		return { pass: s.offset === "-2px", ...s };
	});
	await axe("after-keyboard");
};
