import { cleanup, render, screen, waitFor } from "@solidjs/testing-library";
import { parseColor } from "@kobalte/core/colors";
import { createSignal } from "solid-js";
import { userEvent } from "vitest/browser";
import { ColorPicker, ColorSlider, ColorSwatchPicker } from "../src";

afterEach(cleanup);

it("commits typed colors in the picker and submits the same value", async () => {
	render(() => (
		<form aria-label="Export">
			<ColorPicker defaultValue={parseColor("#0076cf")} name="background" />
		</form>
	));
	const trigger = screen.getByRole("button");
	trigger.focus();
	await userEvent.keyboard("{Enter}");
	const input = await screen.findByRole("textbox", { name: "Color" });
	await userEvent.fill(input, "#112233");
	await userEvent.keyboard("{Enter}");
	const form = screen.getByRole<HTMLFormElement>("form", { name: "Export" });
	await waitFor(() =>
		expect(String(new FormData(form).get("background")).toLowerCase()).toBe("#112233"),
	);
	await userEvent.keyboard("{Escape}");
	await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
	expect(trigger).toHaveFocus();
});

it("adjusts a controlled hue slider with the keyboard", async () => {
	render(() => {
		const [color, setColor] = createSignal(parseColor("hsl(205, 75%, 50%)"));
		return (
			<ColorSlider channel="hue" colorSpace="hsl" value={color()} onChange={setColor} />
		);
	});
	const slider = screen.getByRole("slider");
	slider.focus();
	await userEvent.keyboard("{ArrowRight}");
	expect(slider).toHaveAttribute("aria-valuenow", "206");
});

it("selects named palette options with the keyboard", async () => {
	const onChange = vi.fn();
	render(() => (
		<ColorSwatchPicker aria-label="Palette" onChange={onChange}>
			<ColorSwatchPicker.Item value="#0076cf" colorName="Blue" />
			<ColorSwatchPicker.Item value="#ed8b2c" colorName="Orange" />
		</ColorSwatchPicker>
	));
	const orange = screen.getByRole("option", { name: "Orange" });
	orange.focus();
	await userEvent.keyboard("{Enter}");
	await waitFor(() => expect(orange).toHaveAttribute("aria-selected", "true"));
	expect(onChange.mock.calls.at(-1)?.[0].toString("hex").toLowerCase()).toBe("#ed8b2c");
});
