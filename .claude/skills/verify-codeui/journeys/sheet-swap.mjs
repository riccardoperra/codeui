// designsystem-sheet--drawernonmodal: clicking another row swaps the open sheet.
export default async ({ page, step, check, focus, axe }) => {
	const title = () => page.locator('[data-cui="sheet-title"]').textContent();
	await step("click Morning digest", async () => {
		await page.getByRole("button", { name: /^Morning digest/ }).click();
		await page.getByRole("dialog").waitFor();
		await page.evaluate(() => {
			const sheet = document.querySelector('[data-cui="sheet-content"]');
			window.__sheet = sheet;
			window.__lostExpanded = false;
			new MutationObserver(() => {
				if (!sheet.hasAttribute("data-expanded")) window.__lostExpanded = true;
			}).observe(sheet, { attributes: true, attributeFilter: ["data-expanded"] });
		});
	});
	await check("detail open", async () => ({ pass: (await title()) === "Morning digest" }));
	await step("click Issue triage while open", async () => {
		await page.getByRole("button", { name: /^Issue triage/ }).click();
		await page.locator('[data-cui="sheet-title"]', { hasText: "Issue triage" }).waitFor();
	});
	await check("swap: same element, never closed", async () => {
		const r = await page.evaluate(() => ({
			same: window.__sheet === document.querySelector('[data-cui="sheet-content"]'),
			lost: window.__lostExpanded,
			current: document.querySelector('[aria-current="true"]')?.textContent,
		}));
		return { pass: r.same && !r.lost && r.current?.startsWith("Issue triage"), ...r };
	});
	await axe("swapped");
	await step("Escape closes", async () => {
		await page.getByRole("dialog").focus();
		await page.keyboard.press("Escape");
		await page.getByRole("dialog").waitFor({ state: "detached" });
	});
};
