import { cleanup, fireEvent, render, screen, within } from "@solidjs/testing-library";
import { createSignal, For } from "solid-js";
import { page } from "vitest/browser";
import { Button } from "../src/components/Button/Button";
import { Dialog } from "../src/components/Dialog/Dialog";
import * as D from "../src/parts/dialog";
import { expectDismissed, press, tick } from "./helpers";

afterEach(cleanup);

const sections = ["General", "Appearance", "Export", "About"] as const;

it.each(["inline", "bar", "inset"] as const)("uses the header typography for a %s dialog title without a reset", chrome => {
	render(() => <Dialog open size="sm" chrome={chrome} title="Rename project" />);

	const dialog = screen.getByRole("dialog", { name: "Rename project" });
	const title = within(dialog).getByRole("heading", { name: "Rename project" });
	const headerStyle = getComputedStyle(title.parentElement!);
	const titleStyle = getComputedStyle(title);

	expect(titleStyle.fontSize).toBe(headerStyle.fontSize);
	expect(titleStyle.fontWeight).toBe(headerStyle.fontWeight);
	expect(titleStyle.marginBlockStart).toBe("0px");
	expect(titleStyle.marginBlockEnd).toBe("0px");
});

describe("Inline dialog", () => {
	it("renders a decorative icon beside the title and retains the accessible description", () => {
		render(() => (
			<Dialog
				open
				title="Edit snippet"
				icon={<svg role="img" aria-label="Pencil" />}
				description="Update the snippet details."
				data-cui-density="compact"
			/>
		));

		const dialog = screen.getByRole("dialog", { name: "Edit snippet" });
		const title = within(dialog).getByRole("heading", { name: "Edit snippet" });
		const icon = dialog.querySelector('[data-cui="dialog-icon"]');
		expect(dialog).toHaveAttribute("data-chrome", "inline");
		expect(dialog).toHaveAttribute("data-cui-density", "compact");
		expect(dialog).toHaveAccessibleDescription("Update the snippet details.");
		expect(icon?.parentElement).toBe(title.parentElement);
		expect(icon).toHaveAttribute("aria-hidden", "true");
		expect(within(dialog).queryByRole("img", { name: "Pencil" })).toBeNull();
	});

	it.each([
		{ density: "compact", padding: "16px", height: 32 },
		{ density: "comfortable", padding: "20px", height: 36 },
		{ density: "touch", padding: "20px", height: 40 },
	] as const)("uses $density spacing and control heights at the same width", async ({ density, padding, height }) => {
		await page.viewport(1024, 768);
		render(() => <Dialog open title="Edit snippet" size="sm" data-cui-density={density} />);

		const dialog = screen.getByRole("dialog", { name: "Edit snippet" });
		const header = within(dialog).getByRole("heading").parentElement!;
		expect(dialog.getBoundingClientRect().width).toBe(448);
		expect(getComputedStyle(header).paddingInlineStart).toBe(padding);
		expect(within(dialog).getByRole("button", { name: "close" }).getBoundingClientRect().height).toBe(height);
	});

	it("keeps the header and actions visible while a phone-sized form scrolls", async () => {
		await page.viewport(390, 844);
		try {
			render(() => (
				<Dialog open title="Edit a snippet with a long title" size="xs" data-cui-density="compact">
					<form>
						<D.Body>
							<D.Section title="Details">
								<div style={{ height: "900px" }}>Snippet details</div>
							</D.Section>
						</D.Body>
						<D.Footer>
							<Button variant="secondary">Cancel</Button>
							<Button variant="primary" type="submit">Save changes</Button>
						</D.Footer>
					</form>
				</Dialog>
			));

			const dialog = screen.getByRole("dialog");
			const header = within(dialog).getByRole("heading", { name: "Edit a snippet with a long title" });
			const close = within(dialog).getByRole("button", { name: "close" });
			const cancel = within(dialog).getByRole("button", { name: "Cancel" });
			const save = within(dialog).getByRole("button", { name: "Save changes" });
			const body = within(dialog).getByRole("heading", { name: "Details" }).closest('[data-cui="dialog-panel-content"]')!;
			const before = [header, save].map(element => element.getBoundingClientRect().top);

			body.scrollTop = body.scrollHeight;
			expect(body.scrollTop).toBeGreaterThan(0);
			expect([header, save].map(element => element.getBoundingClientRect().top)).toEqual(before);
			expect(dialog.getBoundingClientRect().right).toBeLessThanOrEqual(390);
			expect(save.getBoundingClientRect().bottom).toBeLessThanOrEqual(844);
			expect(cancel.getBoundingClientRect().bottom).toBeLessThan(save.getBoundingClientRect().top);
			expect(close.getBoundingClientRect().height).toBeGreaterThanOrEqual(40);
			expect(save.getBoundingClientRect().height).toBeGreaterThanOrEqual(40);

			await page.viewport(640, 260);
			expect(cancel.getBoundingClientRect().top).toBe(save.getBoundingClientRect().top);
			expect(save.getBoundingClientRect().bottom).toBeLessThanOrEqual(260);
			expect(body.clientHeight).toBeGreaterThan(0);
			expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
		} finally {
			await page.viewport(1024, 768);
		}
	});

	it("composes independent sections and leaves the icon slot empty when omitted", () => {
		render(() => (
			<D.Root defaultOpen>
				<D.Content>
					<D.Header>
						<D.Title>Edit snippet</D.Title>
						<D.CloseButton />
					</D.Header>
					<D.Body>
						<D.Section title="Details">
							<input aria-label="Snippet name" />
						</D.Section>
						<D.Section title="Preview" variant="well">
							<p>Release banner</p>
						</D.Section>
					</D.Body>
				</D.Content>
			</D.Root>
		));

		const dialog = screen.getByRole("dialog", { name: "Edit snippet" });
		const details = within(dialog).getByRole("heading", { name: "Details" }).closest("section")!;
		const preview = within(dialog).getByRole("heading", { name: "Preview" }).closest("section")!;
		expect(dialog.querySelector('[data-cui="dialog-icon"]')).toBeNull();
		expect(within(details).getByRole("textbox", { name: "Snippet name" })).toBeInTheDocument();
		expect(details).toHaveAttribute("data-variant", "group");
		expect(preview).toHaveAttribute("data-variant", "well");
	});
});

function SettingsDialog() {
	const [section, setSection] = createSignal<(typeof sections)[number]>("General");
	return (
		<D.Root defaultOpen>
			<D.Portal>
				<D.Overlay />
				<D.Positioner size="settings">
					<D.Content size="settings" chrome="inset">
						<D.Sidebar search={<input aria-label="Search settings" />}>
							<D.Nav aria-label="Settings sections">
								<For each={sections}>
									{item => (
										<D.NavItem current={section() === item} onClick={() => setSection(item)}>
											{item}
										</D.NavItem>
									)}
								</For>
							</D.Nav>
						</D.Sidebar>
						<D.Main>
							<D.Header>
								<D.Title>Settings / {section()}</D.Title>
								<D.CloseButton aria-label="Close settings" />
							</D.Header>
							<D.Body>
								<D.Section title="Interface">
									<div>Language</div>
								</D.Section>
							</D.Body>
						</D.Main>
					</D.Content>
				</D.Positioner>
			</D.Portal>
		</D.Root>
	);
}

describe("Dialog settings layout", () => {
	it("lists the sections and marks the current one with aria-current", () => {
		render(() => <SettingsDialog />);
		const nav = screen.getByRole("navigation", { name: "Settings sections" });
		const items = within(nav).getAllByRole("button");
		expect(within(nav).getAllByRole("listitem")).toHaveLength(4);
		expect(items.map(item => item.getAttribute("aria-current"))).toEqual(["page", null, null, null]);
	});

	it("moves focus with the arrow keys, wraps, and jumps with Home and End", () => {
		render(() => <SettingsDialog />);
		const items = within(screen.getByRole("navigation")).getAllByRole("button");
		items[0].focus();
		press("ArrowDown");
		expect(document.activeElement).toBe(items[1]);
		press("ArrowRight");
		expect(document.activeElement).toBe(items[2]);
		press("ArrowUp");
		expect(document.activeElement).toBe(items[1]);
		press("End");
		expect(document.activeElement).toBe(items[3]);
		press("ArrowDown");
		expect(document.activeElement).toBe(items[0]);
		press("ArrowLeft");
		expect(document.activeElement).toBe(items[3]);
		press("Home");
		expect(document.activeElement).toBe(items[0]);
	});

	it("selects the focused section with Enter and moves aria-current to it", () => {
		render(() => <SettingsDialog />);
		const items = within(screen.getByRole("navigation")).getAllByRole("button");
		items[0].focus();
		press("ArrowDown");
		press("ArrowDown");
		// A button activates on Enter; jsdom does not synthesize the click.
		fireEvent.click(document.activeElement!);
		expect(items[2]).toHaveAttribute("aria-current", "page");
		expect(items[0]).not.toHaveAttribute("aria-current");
		expect(screen.getByRole("dialog")).toHaveAccessibleName("Settings / Export");
	});

	it("keeps arrow keys for the search field", () => {
		render(() => <SettingsDialog />);
		const search = screen.getByRole("textbox", { name: "Search settings" });
		search.focus();
		press("ArrowDown");
		expect(document.activeElement).toBe(search);
	});

	it("puts the search in the sidebar and the section title over its island", () => {
		render(() => <SettingsDialog />);
		const sidebar = document.querySelector(`[data-cui="${D.dialogParts.sidebar}"]`)!;
		expect(within(sidebar as HTMLElement).getByRole("textbox")).toBeInTheDocument();
		const section = screen.getByRole("heading", { name: "Interface" }).closest("section")!;
		expect(section).toHaveAttribute("data-variant", "group");
		expect(section.querySelector(`[data-cui="${D.dialogParts.sectionContent}"]`)).toHaveTextContent(
			"Language",
		);
	});

	it("gives inset chrome a ghost close button", () => {
		render(() => <SettingsDialog />);
		const dialog = screen.getByRole("dialog");
		expect(dialog).toHaveAttribute("data-chrome", "inset");
		const close = screen.getByRole("button", { name: "Close settings" });
		expect(close.className).not.toBe("");
		cleanup();
		render(() => <Dialog open title="Export" chrome="bar" />);
		expect(screen.getByRole("dialog")).toHaveAttribute("data-chrome", "bar");
	});
});

describe("Dialog split body", () => {
	it("marks the body as split and lays out a well and a two-column section", () => {
		render(() => (
			<Dialog open title="Export" size="export" chrome="inset">
				<D.Body layout="split">
					<D.Section variant="well" aria-label="Preview">
						<img alt="Preview of the snippet" />
					</D.Section>
					<div>Options</div>
				</D.Body>
				<D.Footer>
					<button>Download PNG</button>
				</D.Footer>
				<D.Section variant="well" title="More" columns={2}>
					<button>Copy alt text</button>
					<button>Export settings…</button>
				</D.Section>
			</Dialog>
		));
		const body = document.querySelector(`[data-cui="${D.dialogParts.body}"]`)!;
		expect(body).toHaveAttribute("data-layout", "split");
		expect(body.children).toHaveLength(2);
		const more = screen.getByRole("heading", { name: "More" }).closest("section")!;
		expect(more).toHaveAttribute("data-variant", "well");
		expect(more).toHaveAttribute("data-columns", "2");
	});
});

describe("Dialog motion", () => {
	function renderOpener(props: Partial<Parameters<typeof Dialog>[0]> = {}) {
		render(() => {
			const [open, setOpen] = createSignal(false);
			return (
				<>
					<button onClick={() => setOpen(true)}>Open</button>
					<Dialog title="Export" open={open()} onOpenChange={setOpen} {...props} />
				</>
			);
		});
		const opener = screen.getByRole("button", { name: "Open" });
		opener.focus();
		return opener;
	}

	const positioner = () => document.querySelector(`[data-cui="${D.dialogParts.positioner}"]`);

	it("does not animate the panel or the scrim when opened from the keyboard", async () => {
		const opener = renderOpener();
		press("Enter");
		fireEvent.click(opener);
		await tick();
		expect(screen.getByRole("dialog")).toHaveAttribute("data-motion", "none");
		expect(positioner()).toHaveAttribute("data-motion", "none");
	});

	it("animates when opened with a pointer, unless motion is none", async () => {
		const opener = renderOpener();
		fireEvent.pointerDown(opener);
		fireEvent.click(opener);
		await tick();
		expect(screen.getByRole("dialog")).not.toHaveAttribute("data-motion");
		expect(positioner()).not.toHaveAttribute("data-motion");
		cleanup();

		const still = renderOpener({ motion: "none" });
		fireEvent.pointerDown(still);
		fireEvent.click(still);
		await tick();
		expect(screen.getByRole("dialog")).toHaveAttribute("data-motion", "none");
	});

	it("closes from Escape without the exit animation", async () => {
		const opener = renderOpener();
		fireEvent.pointerDown(opener);
		fireEvent.click(opener);
		await tick();
		const dialog = screen.getByRole("dialog");
		expect(dialog).not.toHaveAttribute("data-motion");
		const closingPositioner = positioner();
		press("Escape");
		// The exit plays only when the close starts with a pointer.
		expect(dialog).toHaveAttribute("data-motion", "none");
		expect(closingPositioner).toHaveAttribute("data-motion", "none");
		await expectDismissed(dialog);
	});
});
