// Arrow keys read one mark at a time without moving the marks; Escape returns to the summary.
export default async ({ page, step, check, axe }) => {
	const marks = page.getByRole("slider", { name: "API" });
	const readout = page.locator('[data-cui="tracker-readout"]');
	const top = () => marks.evaluate(el => el.getBoundingClientRect().top);
	const start = await top();
	await step("Tab to the marks", () => page.keyboard.press("Tab"));
	await check("the summary shows first", async () => (await readout.innerText()) === "99.2% uptime");
	await step("ArrowLeft", () => page.keyboard.press("ArrowLeft"));
	await check("ArrowLeft reads the last mark, on screen and in aria-valuetext", async () => {
		const text = await readout.innerText();
		return { pass: text === "Yesterday: operational" && (await marks.getAttribute("aria-valuetext")) === text, text };
	});
	await check("the marks do not move", async () => (await top()) === start);
	await step("Escape", () => page.keyboard.press("Escape"));
	await check("Escape returns to the summary", async () => (await readout.innerText()) === "99.2% uptime");
	await axe("after-keyboard");
};
