import { userEvent } from "vitest/browser";
import { cleanup, fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import {
	AlertDialog,
	Collapsible,
	ContextMenu,
	Drawer,
	Menubar,
	Meter,
	Steps,
	ToggleGroup,
} from "../src";

afterEach(cleanup);

it("uses a native keyboard target to disclose content", async () => {
	render(() => <Collapsible trigger="Details">Version history</Collapsible>);
	const trigger = screen.getByRole("button", { name: "Details" });
	expect(trigger.tagName).toBe("BUTTON");
	expect(trigger).toHaveAttribute("aria-expanded", "false");
	fireEvent.click(trigger);
	expect(await screen.findByText("Version history")).toBeVisible();
	expect(trigger).toHaveAttribute("aria-expanded", "true");
});

it("renders and names a meter with a proportional fill", () => {
	render(() => <Meter aria-label="Storage used" value={30} showValue />);
	const meter = screen.getByRole("meter", { name: "Storage used" });
	const track = meter.querySelector<HTMLElement>('[data-cui="meter-track"]')!;
	const fill = meter.querySelector<HTMLElement>('[data-cui="meter-fill"]')!;
	expect(meter).toHaveAttribute("aria-valuenow", "30");
	expect(
		fill.getBoundingClientRect().width / track.getBoundingClientRect().width,
	).toBeCloseTo(0.3);
});

it("lets independent toggle group options stay pressed", async () => {
	render(() => (
		<ToggleGroup multiple aria-label="Visible layers">
			<ToggleGroup.Item value="notes">Notes</ToggleGroup.Item>
			<ToggleGroup.Item value="guides">Guides</ToggleGroup.Item>
		</ToggleGroup>
	));
	const notes = screen.getByRole("button", { name: "Notes" });
	const guides = screen.getByRole("button", { name: "Guides" });
	fireEvent.click(notes);
	fireEvent.click(guides);
	await waitFor(() => {
		expect(notes).toHaveAttribute("aria-pressed", "true");
		expect(guides).toHaveAttribute("aria-pressed", "true");
	});
});

it("opens a named alert dialog and returns focus to the trigger", async () => {
	render(() => (
		<AlertDialog>
			<AlertDialog.Trigger>Disconnect</AlertDialog.Trigger>
			<AlertDialog.Portal>
				<AlertDialog.Overlay />
				<AlertDialog.Content>
					<AlertDialog.Title>Disconnect device?</AlertDialog.Title>
					<AlertDialog.Description>Active sessions will end.</AlertDialog.Description>
					<AlertDialog.CloseButton>Cancel</AlertDialog.CloseButton>
				</AlertDialog.Content>
			</AlertDialog.Portal>
		</AlertDialog>
	));
	const trigger = screen.getByRole("button", { name: "Disconnect" });
	trigger.focus();
	fireEvent.click(trigger);
	const dialog = await screen.findByRole("alertdialog", { name: "Disconnect device?" });
	expect(dialog).toHaveAccessibleDescription("Active sessions will end.");
	fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
	await waitFor(() => expect(dialog).not.toBeInTheDocument());
	expect(trigger).toHaveFocus();
});

it("opens and dismisses a drawer from its trigger", async () => {
	render(() => (
		<Drawer side="right">
			<Drawer.Trigger>Details</Drawer.Trigger>
			<Drawer.Portal>
				<Drawer.Overlay />
				<Drawer.Content>
					<Drawer.Title>Record details</Drawer.Title>
					<Drawer.Description>Review the record.</Drawer.Description>
					<Drawer.CloseButton>Close</Drawer.CloseButton>
				</Drawer.Content>
			</Drawer.Portal>
		</Drawer>
	));
	await userEvent.click(screen.getByRole("button", { name: "Details" }));
	const dialog = await screen.findByRole("dialog", { name: "Record details" });
	expect(dialog).toHaveAttribute("data-side", "right");
	await userEvent.click(screen.getByRole("button", { name: "Close" }));
	await waitFor(() => expect(dialog).not.toBeInTheDocument());
});

it("reuses menu items with a context-menu root", async () => {
	let selected = false;
	render(() => (
		<ContextMenu>
			<ContextMenu.Trigger>Preview</ContextMenu.Trigger>
			<ContextMenu.Portal>
				<ContextMenu.Content>
					<ContextMenu.Item onSelect={() => (selected = true)}>
						Copy name
					</ContextMenu.Item>
				</ContextMenu.Content>
			</ContextMenu.Portal>
		</ContextMenu>
	));
	screen.getByText("Preview").focus();
	await userEvent.keyboard("{Shift>}{F10}{/Shift}");
	fireEvent.keyDown(await screen.findByRole("menuitem", { name: "Copy name" }), {
		key: "Enter",
	});
	expect(selected).toBe(true);
	await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
});

it("shares menu items with a menubar and selects them by keyboard", async () => {
	let selected = false;
	render(() => (
		<Menubar aria-label="Editor commands">
			<Menubar.Menu>
				<Menubar.Trigger>File</Menubar.Trigger>
				<Menubar.Portal>
					<Menubar.Content>
						<Menubar.Item onSelect={() => (selected = true)}>Save</Menubar.Item>
					</Menubar.Content>
				</Menubar.Portal>
			</Menubar.Menu>
		</Menubar>
	));
	const trigger = screen.getByRole("menuitem", { name: "File" });
	trigger.focus();
	await userEvent.keyboard("{ArrowDown}");
	await waitFor(() =>
		expect(screen.getByRole("menuitem", { name: "Save" })).toHaveFocus(),
	);
	await userEvent.keyboard("{Enter}");
	expect(selected).toBe(true);
});

it("derives step navigation from the items and exposes the final content", async () => {
	render(() => (
		<Steps
			items={[
				{ title: "Details", content: "Enter the details" },
				{ title: "Review", content: "Review the record" },
			]}
			nextLabel="Continue"
			completedContent="Ready to export"
		/>
	));
	expect(screen.getByText("Enter the details")).toBeVisible();
	await userEvent.click(screen.getByRole("button", { name: "Continue" }));
	expect(await screen.findByText("Review the record")).toBeVisible();
	await userEvent.click(screen.getByRole("button", { name: "Continue" }));
	expect(await screen.findByText("Ready to export")).toBeVisible();
});
