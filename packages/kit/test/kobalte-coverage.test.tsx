import { userEvent } from "vitest/browser";
import { cleanup, fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import {
	AlertDialog,
	Collapsible,
	ContextMenu,
	Drawer,
	Menubar,
	NavigationMenu,
	Meter,
	Steps,
	ToggleGroup,
} from "../src";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const transitions = new Map<EventTarget, { entering: Set<string>; exiting: Set<string> }>();

function recordTransition(event: TransitionEvent) {
	const target = event.target as HTMLElement;
	const record = transitions.get(target) ?? { entering: new Set<string>(), exiting: new Set<string>() };
	(target.hasAttribute("data-closed") || target.hasAttribute("data-closing")
		? record.exiting : record.entering).add(event.propertyName);
	transitions.set(target, record);
}

async function expectTransition(element: HTMLElement, property: string, phase: "entering" | "exiting") {
	await waitFor(() => expect(transitions.get(element)?.[phase].has(property)).toBe(true));
}

beforeEach(() => {
	document.documentElement.dataset.cuiTheme =
		matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
	document.addEventListener("transitionrun", recordTransition);
});
afterEach(() => {
	cleanup();
	document.removeEventListener("transitionrun", recordTransition);
	delete document.documentElement.dataset.cuiTheme;
	transitions.clear();
});

it("pops a context menu in and out from a pointer click", async () => {
	render(() => (
		<ContextMenu>
			<ContextMenu.Trigger>Preview</ContextMenu.Trigger>
			<ContextMenu.Portal>
				<ContextMenu.Content>
					<ContextMenu.Item>Copy name</ContextMenu.Item>
				</ContextMenu.Content>
			</ContextMenu.Portal>
		</ContextMenu>
	));
	await userEvent.click(screen.getByText("Preview"), { button: "right" });
	const menu = await screen.findByRole("menu");
	await expectTransition(menu, "opacity", "entering");
	expect(transitions.get(menu)?.entering.has("transform")).toBe(!reducedMotion);
	await Promise.all(menu.getAnimations().map(animation => animation.finished));
	const item = screen.getByRole("menuitem", { name: "Copy name" });
	fireEvent.pointerDown(item, { pointerType: "mouse", button: 0 });
	fireEvent.pointerUp(item, { pointerType: "mouse", button: 0 });
	await expectTransition(menu, "opacity", "exiting");
	await waitFor(() => expect(menu).not.toBeInTheDocument());
});


it("keeps a context menu in view when its pointer position is outside the viewport", async () => {
	render(() => (
		<ContextMenu>
			<ContextMenu.Trigger>Preview</ContextMenu.Trigger>
			<ContextMenu.Portal>
				<ContextMenu.Content>
					<ContextMenu.Item>Copy name</ContextMenu.Item>
				</ContextMenu.Content>
			</ContextMenu.Portal>
		</ContextMenu>
	));
	fireEvent.contextMenu(screen.getByText("Preview"), { clientX: window.innerWidth + 120, clientY: 40 });
	const menu = await screen.findByRole("menu");
	await waitFor(() => {
		const rect = menu.getBoundingClientRect();
		expect(rect.width).toBeGreaterThan(0);
		expect(rect.left).toBeGreaterThan(0);
		expect(rect.right).toBeLessThanOrEqual(window.innerWidth);
	});
});

it("pops a hovered context submenu and closes it instantly with ArrowLeft", async () => {
	render(() => (
		<ContextMenu>
			<ContextMenu.Trigger>Preview</ContextMenu.Trigger>
			<ContextMenu.Portal>
				<ContextMenu.Content>
					<ContextMenu.Sub>
						<ContextMenu.SubTrigger>Export</ContextMenu.SubTrigger>
						<ContextMenu.Portal>
							<ContextMenu.SubContent>
								<ContextMenu.Item>PNG</ContextMenu.Item>
							</ContextMenu.SubContent>
						</ContextMenu.Portal>
					</ContextMenu.Sub>
				</ContextMenu.Content>
			</ContextMenu.Portal>
		</ContextMenu>
	));
	await userEvent.click(screen.getByText("Preview"), { button: "right" });
	const parent = await screen.findByRole("menu");
	const trigger = screen.getByRole("menuitem", { name: "Export" });
	await userEvent.hover(trigger);
	const item = await screen.findByRole("menuitem", { name: "PNG" });
	const submenu = item.closest<HTMLElement>('[role="menu"]')!;
	await expectTransition(submenu, "opacity", "entering");

	item.focus();
	await userEvent.keyboard("{ArrowLeft}");
	expect(submenu).not.toBeInTheDocument();
	expect(parent).toBeInTheDocument();
	expect(trigger).toHaveFocus();
});

it("uses a native keyboard target to disclose content", async () => {
	render(() => <Collapsible trigger="Details">Version history</Collapsible>);
	const trigger = screen.getByRole("button", { name: "Details" });
	expect(trigger.tagName).toBe("BUTTON");
	expect(trigger).toHaveAttribute("aria-expanded", "false");
	trigger.focus();
	await userEvent.keyboard("{Enter}");
	const content = await screen.findByText("Version history");
	expect(content).toBeVisible();
	expect(content.getAnimations()).toHaveLength(0);
	expect(trigger).toHaveAttribute("aria-expanded", "true");

	await userEvent.keyboard("{Enter}");
	expect(content).not.toBeInTheDocument();
	await userEvent.click(trigger);
	const reopened = await screen.findByText("Version history");
	await expectTransition(reopened, "opacity", "entering");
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

it("animates an alert dialog and its scrim together and restores focus", async () => {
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
	await userEvent.click(trigger);
	const dialog = await screen.findByRole("alertdialog", { name: "Disconnect device?" });
	const scrim = document.querySelector<HTMLElement>('[data-cui="alert-dialog-overlay"]')!;
	expect(dialog).toHaveAccessibleDescription("Active sessions will end.");
	await expectTransition(dialog, "opacity", "entering");
	expect(transitions.get(dialog)?.entering.has("transform")).toBe(!reducedMotion);
	await expectTransition(scrim, "opacity", "entering");
	await Promise.all(dialog.getAnimations().map(animation => animation.finished));
	fireEvent.pointerDown(screen.getByRole("button", { name: "Cancel" }));
	fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
	await expectTransition(dialog, "opacity", "exiting");
	await expectTransition(scrim, "opacity", "exiting");
	await waitFor(() => expect(dialog).not.toBeInTheDocument());
	expect(trigger).toHaveFocus();

	await userEvent.keyboard("{Enter}");
	const reopened = await screen.findByRole("alertdialog", { name: "Disconnect device?" });
	expect(reopened.getAnimations()).toHaveLength(0);
	await userEvent.keyboard("{Escape}");
	expect(reopened).not.toBeInTheDocument();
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
	await expectTransition(dialog, reducedMotion ? "opacity" : "transform", "entering");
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
	expect((await screen.findByRole("menu")).getAnimations()).toHaveLength(0);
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
	await userEvent.click(trigger);
	const pointerMenu = await screen.findByRole("menu");
	await expectTransition(pointerMenu, "opacity", "entering");
	await userEvent.keyboard("{Escape}");
	expect(pointerMenu).not.toBeInTheDocument();
	trigger.focus();
	await userEvent.keyboard("{ArrowDown}");
	expect((await screen.findByRole("menu")).getAnimations()).toHaveLength(0);
	await waitFor(() =>
		expect(screen.getByRole("menuitem", { name: "Save" })).toHaveFocus(),
	);
	await userEvent.keyboard("{Enter}");
	expect(selected).toBe(true);
});

it("pops the navigation viewport once and keeps its last menu through the exit", async () => {
	render(() => (
		<NavigationMenu>
			<NavigationMenu.Menu>
				<NavigationMenu.Trigger>Resources</NavigationMenu.Trigger>
				<NavigationMenu.Portal>
					<NavigationMenu.Content>
						<NavigationMenu.Item href="#guide">Guide</NavigationMenu.Item>
					</NavigationMenu.Content>
				</NavigationMenu.Portal>
			</NavigationMenu.Menu>
			<NavigationMenu.Menu>
				<NavigationMenu.Trigger>Project</NavigationMenu.Trigger>
				<NavigationMenu.Portal>
					<NavigationMenu.Content>
						<NavigationMenu.Item href="#issues">Issues</NavigationMenu.Item>
					</NavigationMenu.Content>
				</NavigationMenu.Portal>
			</NavigationMenu.Menu>
			<NavigationMenu.Viewport data-testid="viewport" />
		</NavigationMenu>
	));
	await userEvent.click(screen.getByRole("menuitem", { name: "Resources" }));
	const viewport = await screen.findByTestId("viewport");
	await expectTransition(viewport, "opacity", "entering");
	expect(transitions.get(viewport)?.entering.has("transform")).toBe(!reducedMotion);
	await screen.findByRole("menuitem", { name: "Guide" });
	await Promise.all(viewport.getAnimations().map(animation => animation.finished));
	const nextTrigger = screen.getByRole("menuitem", { name: "Project" });
	await userEvent.hover(nextTrigger);
	const item = await screen.findByRole("menuitem", { name: "Issues" });
	expect(viewport).toContainElement(item);
	expect(viewport.getAnimations()).toHaveLength(0);

	await userEvent.click(nextTrigger);
	await expectTransition(viewport, "opacity", "exiting");
	expect(viewport).toContainElement(item);
	await waitFor(() => expect(viewport).not.toBeInTheDocument());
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
