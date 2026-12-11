import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";

import { Switch } from "../src/components/Switch/Switch";
afterEach(cleanup);
it.each(["ltr", "rtl"] as const)("moves the checked thumb to the inline end in %s", dir => {
	const { container } = render(() => (
		<div dir={dir}>
			<Switch label="Preview" defaultChecked />
		</div>
	));
	const track = container.querySelector('[data-cui="switch-control"]')!.getBoundingClientRect();
	const thumb = container.querySelector('[data-cui="switch-thumb"]')!.getBoundingClientRect();
	const offset = thumb.x + thumb.width / 2 - (track.x + track.width / 2);
	expect(Math.sign(offset)).toBe(dir === "rtl" ? -1 : 1);
});

it("links rich field content, exposes invalid state and submits checked values", () => {
	const { container } = render(() => (
		<form>
			<Switch
				label={<strong>Notifications</strong>}
				inputId="notifications"
				name="notifications"
				defaultChecked
				description="Email updates"
				validationState="invalid"
				errorMessage="Choose a setting"
			/>
		</form>
	));
	const input = screen.getByRole("switch");
	expect(input).toHaveAccessibleName("Notifications");
	expect(input).toHaveAccessibleDescription("Email updates Choose a setting");
	expect(input).toHaveAttribute("aria-invalid", "true");
	expect(container.querySelector("label")).toHaveAttribute("for", "notifications");
	expect(new FormData(container.querySelector("form")!).get("notifications")).toBe("on");
});
it("forwards controlled boolean changes and explicit names to the input", () => {
	const changed = vi.fn();
	const [checked, setChecked] = createSignal(false);
	render(() => (
		<Switch
			aria-label="Preview"
			checked={checked()}
			onChange={value => {
				changed(value);
				setChecked(value);
			}}
		/>
	));
	const input = screen.getByRole("switch", { name: "Preview" });
	input.focus();
	expect(input).toHaveFocus();
	fireEvent.click(input);
	expect(changed).toHaveBeenCalledWith(true);
	expect(input).toBeChecked();
	flush(() => setChecked(false));
	expect(input).not.toBeChecked();
});
it.each([{ disabled: true }, { readOnly: true }])("prevents changes for %o", state => {
	const changed = vi.fn();
	render(() => <Switch label="Locked" {...state} onChange={changed} />);
	fireEvent.click(screen.getByRole("switch"));
	expect(changed).not.toHaveBeenCalled();
});
it("supports CodeImage row labels and changes through the track", () => {
	const changed = vi.fn();
	const { container } = render(() => (
		<>
			<label for="row-switch">Show preview</label>
			<Switch
				inputId="row-switch"
				onChange={changed}
				classes={{ control: "row-control" }}
			/>
		</>
	));
	expect(screen.getByRole("switch")).toHaveAccessibleName("Show preview");
	const track = container.querySelector('[data-cui="switch-control"]')!;
	expect(track).toHaveClass("row-control");
	fireEvent.click(track);
	expect(changed).toHaveBeenCalledWith(true);
});
it("records a pointer press, so a click shows no keyboard focus ring", () => {
	render(() => <Switch label="Preview" />);
	const control = document.querySelector('[data-cui="switch-control"]')!;
	fireEvent.pointerDown(control);
	fireEvent.click(control);
	expect(screen.getByRole("switch")).toBeChecked();
	// The ring and the instant toggle key off this attribute, not :focus-visible.
	expect(document.documentElement).toHaveAttribute("data-cui-input", "pointer");
	fireEvent.keyDown(screen.getByRole("switch"), { key: " " });
	expect(document.documentElement).toHaveAttribute("data-cui-input", "keyboard");
	fireEvent.keyDown(screen.getByRole("switch"), { key: "Shift" });
	expect(document.documentElement).toHaveAttribute("data-cui-input", "keyboard");
});
it("sizes the track and thumb parts with the Switch size", () => {
	render(() => <Switch label="Compact" size="sm" />);
	expect(document.querySelector('[data-cui="switch-control"]')).toHaveAttribute(
		"data-size",
		"sm",
	);
	expect(document.querySelector('[data-cui="switch-thumb"]')).toHaveAttribute(
		"data-size",
		"sm",
	);
});
