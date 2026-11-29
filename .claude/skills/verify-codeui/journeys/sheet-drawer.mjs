// Drives designsystem-sheet--drawer (modal) like a keyboard user.
export default async ({ page, step, check, focus, axe }) => {
	const dialog = () => page.getByRole("dialog");
	const tabTo = async name => {
		for (let i = 0; i < 30; i++) {
			await page.keyboard.press("Tab");
			if ((await focus()).name?.startsWith(name)) return;
		}
		throw new Error(`Tab never reached ${name}`);
	};
	const boxes = () =>
		page.evaluate(() => {
			const r = el => el && el.getBoundingClientRect().toJSON();
			return {
				main: r(document.querySelector("main")),
				sheet: r(document.querySelector('[data-cui="sheet-content"]')),
				overlay: r(document.querySelector('[data-cui="sheet-overlay"]')),
				handleShown: (() => {
					const h = document.querySelector('[data-cui="sheet-handle"]');
					return !!h && getComputedStyle(h).display !== "none";
				})(),
			};
		});

	await step("closed", async () => {});
	await check("closed: no dialog", async () => ({ pass: (await dialog().count()) === 0 }));

	await step("open New automation with Enter", async () => {
		await tabTo("New automation");
		await page.keyboard.press("Enter");
		await dialog().waitFor();
		await page.waitForFunction(() => document.activeElement?.closest('[role="dialog"]'));
	});
	await check("open: named New automation, focus inside", async () => {
		const f = await focus();
		const name = await dialog().getAttribute("aria-labelledby").then(id => page.locator(`#${id}`).textContent());
		return { pass: f.inDialog && name === "New automation", name, focus: f };
	});
	await check("open: keyboard open does not move", async () => ({
		pass: (await dialog().getAttribute("data-motion")) === "none",
	}));
	await check("open: floats inside the island, inset 8px, scrim covers only the island", async () => {
		const { main, sheet, overlay } = await boxes();
		const pass =
			Math.round(main.right - sheet.right) === 8 &&
			Math.round(sheet.top - main.top) === 8 &&
			Math.round(main.bottom - sheet.bottom) === 8 &&
			Math.round(overlay.left) === Math.round(main.left) &&
			Math.round(overlay.width) === Math.round(main.width);
		return { pass, main, sheet, overlay };
	});
	await axe("open-new");

	await step("Escape closes", async () => {
		await page.keyboard.press("Escape");
		await dialog().waitFor({ state: "detached" });
	});
	await page.waitForFunction(() => document.activeElement?.textContent === "New automation");
	await check("closed: focus back on New automation", async () => {
		const f = await focus();
		return { pass: f.name === "New automation", focus: f };
	});

	await step("open a row with Enter", async () => {
		await tabTo("Morning digest");
		await page.keyboard.press("Enter");
		await dialog().waitFor();
		await page.evaluate(() => (window.__sheet = document.querySelector('[data-cui="sheet-content"]')));
	});
	await check("detail: title is the row", async () => ({
		pass: (await page.locator('[data-cui="sheet-title"]').textContent()) === "Morning digest",
	}));
	await axe("detail");

	await step("Edit swaps the content in place", async () => {
		await tabTo("Edit");
		await page.keyboard.press("Enter");
		await page.locator('[data-cui="sheet-title"]', { hasText: "Edit automation" }).waitFor();
	});
	await check("swap: same sheet element, still open, no remount", async () => {
		const same = await page.evaluate(
			() => window.__sheet === document.querySelector('[data-cui="sheet-content"]') && window.__sheet.hasAttribute("data-expanded"),
		);
		return { pass: same };
	});
	await axe("form");

	await step("scrim click closes", async () => {
		const { main } = await boxes();
		await page.mouse.click(main.left + 40, main.top + 200);
		await dialog().waitFor({ state: "detached" });
	});
	await page.waitForFunction(() => document.activeElement?.hasAttribute("data-row"), null, { timeout: 3000 }).catch(() => {});
	await check("scrim: closed and focus back on the row", async () => {
		const f = await focus();
		return { pass: (await dialog().count()) === 0 && f.name?.startsWith("Morning digest"), focus: f };
	});

	await step("phone: open becomes a bottom sheet", async () => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.locator("body").press("Escape");
		await tabTo("New automation");
		await page.keyboard.press("Enter");
		await dialog().waitFor();
	});
	await check("phone: full width of the island, on its bottom edge, grip shown", async () => {
		const { main, sheet, handleShown } = await boxes();
		const pass =
			Math.round(sheet.left) === Math.round(main.left) &&
			Math.round(sheet.right) === Math.round(main.right) &&
			Math.round(sheet.bottom) === Math.round(main.bottom) &&
			sheet.top > main.top &&
			handleShown;
		return { pass, main, sheet, handleShown };
	});
	await axe("phone");
	await step("phone: Escape closes", async () => {
		await page.keyboard.press("Escape");
		await dialog().waitFor({ state: "detached" });
	});
};
