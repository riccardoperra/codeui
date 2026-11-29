import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { page } from "vitest/browser";
import { Sheet } from "../src/components/Sheet/Sheet";
import * as S from "../src/parts/sheet";
import { expectFocusWithin } from "./helpers";

afterEach(cleanup);

function renderSideSheet() {
	render(() => {
		const [open, setOpen] = createSignal(false);
		return (
			<>
				<button onClick={() => setOpen(true)}>Open</button>
				<Sheet side="right" draggable title="Layers" open={open()} onOpenChange={setOpen}>
					<input aria-label="Name" />
				</Sheet>
			</>
		);
	});
	const opener = screen.getByRole("button", { name: "Open" });
	opener.focus();
	fireEvent.click(opener);
	return screen.getByRole("dialog");
}

const handle = (sheet: HTMLElement) => sheet.querySelector(`[data-cui="${S.sheetParts.handle}"]`);

describe("Side sheet", () => {
	it("floats inset on a desktop, without a grip, and takes focus", async () => {
		await page.viewport(1280, 900);
		const sheet = renderSideSheet();
		await expectFocusWithin(sheet);
		expect(handle(sheet)).toBeNull();
		const box = sheet.getBoundingClientRect();
		expect(Math.round(window.innerWidth - box.right)).toBe(8);
		expect(Math.round(box.top)).toBe(8);
	});

	it("becomes a bottom sheet with a grip on a phone", async () => {
		await page.viewport(390, 844);
		const sheet = renderSideSheet();
		await expectFocusWithin(sheet);
		expect(handle(sheet)).not.toBeNull();
		const box = sheet.getBoundingClientRect();
		expect(Math.round(box.width)).toBe(window.innerWidth);
		expect(Math.round(box.bottom)).toBe(window.innerHeight);
	});
});
