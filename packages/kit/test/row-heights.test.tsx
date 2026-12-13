import { cleanup, render, waitFor } from "@solidjs/testing-library";
import { createSignal, createStore } from "solid-js";
import { CommandMenu } from "../src/components/CommandMenu/CommandMenu";
import { Listbox } from "../src/components/Listbox/Listbox";
import { VirtualizedListbox } from "../src/components/Listbox/VirtualizedListbox";
import { Select } from "../src/components/Select/Select";
import * as Menu from "../src/parts/dropdown-menu";
import { expectFocus, press } from "./helpers";

afterEach(cleanup);

const options = ["PNG", "SVG"];

async function expectRows(
	container: Element,
	selector: string,
	count: number,
	height: number,
) {
	await waitFor(() => {
		const rows = container.querySelectorAll(selector);
		expect(rows, selector).toHaveLength(count);
		for (const row of rows)
			expect(row.getBoundingClientRect().height, selector).toBe(height);
	});
}

describe.each([
	["comfortable", 36],
	["compact", 32],
	["touch", 40],
] as const)("%s row density", (density, height) => {
	it("sizes Select options in the portal scope", async () => {
		const { container } = render(() => {
			let scope!: HTMLDivElement;
			return (
				<div ref={scope} data-cui-density={density}>
					<Select aria-label="Export format" options={options} open mount={scope} />
				</div>
			);
		});
		await expectRows(container, ".cui-select-item", 2, height);
	});

	it("sizes Listbox rows regardless of their typography size", async () => {
		const { container } = render(() => (
			<div data-cui-density={density}>
				<Listbox aria-label="File format" options={options} />
				<Listbox aria-label="Compact labels" size="xs" options={options} />
			</div>
		));
		await expectRows(container, ".cui-listbox-item", 4, height);
	});

	it("matches the command search height to its results", async () => {
		const { container } = render(() => {
			let scope!: HTMLDivElement;
			return (
				<div ref={scope} data-cui-density={density}>
					<CommandMenu
						open
						mount={scope}
						title="Export"
						items={options.map(label => ({ id: label, textValue: label, label }))}
						onOpenChange={() => {}}
						onSelect={() => {}}
					/>
				</div>
			);
		});
		await expectRows(container, ".cui-commandmenu-search", 1, height + 4);
		await expectRows(container, ".cui-commandmenu-item", 2, height + 4);
	});

	it("sizes DropdownMenu rows", async () => {
		const { container } = render(() => (
			<div data-cui-density={density}>
				<Menu.Root open modal={false}>
					<Menu.Trigger>Actions</Menu.Trigger>
					<Menu.Content>
						<Menu.Item>Copy</Menu.Item>
					</Menu.Content>
				</Menu.Root>
			</div>
		));
		await expectRows(container, '[role="menuitem"]', 1, height);
	});
});

it("repositions virtualized rows when density changes", async () => {
	const [density, setDensity] = createSignal<"compact" | "touch">("compact");
	const { container } = render(() => (
		<div data-cui-density={density()}>
			<style>{".virtualized-row-test { height: 120px; overflow: auto; }"}</style>
			<VirtualizedListbox
				aria-label="File format"
				options={options.map(value => ({ value, label: value }))}
				class="virtualized-row-test"
				size="xs"
			/>
		</div>
	));
	const expectSpacing = (height: number) =>
		waitFor(() => {
			const [first, second] = container.querySelectorAll('[role="option"]');
			expect(first.getBoundingClientRect().height).toBe(height);
			expect(second.getBoundingClientRect().top - first.getBoundingClientRect().top).toBe(
				height,
			);
		});

	await expectSpacing(32);
	setDensity("touch");
	await expectSpacing(40);
});

it("renders new virtualized options when the row count stays the same", async () => {
	const [formats, setFormats] = createStore(
		options.map(value => ({ value, label: value })),
	);
	const { findByRole, queryByRole } = render(() => (
		<>
			<style>{".virtualized-row-test { height: 120px; overflow: auto; }"}</style>
			<VirtualizedListbox
				aria-label="File format"
				options={formats}
				class="virtualized-row-test"
			/>
		</>
	));

	await findByRole("option", { name: "PNG" });
	setFormats(draft => {
		draft[0] = { value: "WebP", label: "WebP" };
	});
	await findByRole("option", { name: "WebP" });
	expect(queryByRole("option", { name: "PNG" })).toBeNull();
});

it("fits twelve compact actions without scrolling away the menu insets", async () => {
	const { getByRole, getAllByRole } = render(() => (
		<Menu.Root open modal={false}>
			<Menu.Trigger>Actions</Menu.Trigger>
			<Menu.Content data-cui-density="compact" style="--cui-popper-content-available-height:500px">
				{Array.from({ length: 12 }, (_, i) => <Menu.Item>Action {i + 1}</Menu.Item>)}
			</Menu.Content>
		</Menu.Root>
	));
	const menu = getByRole("menu");
	await expectFocus(menu);
	const items = getAllByRole("menuitem");
	expect(menu.scrollHeight).toBe(menu.clientHeight);
	const bounds = menu.getBoundingClientRect();
	expect(items[0].getBoundingClientRect().top - bounds.top).toBe(6);
	expect(bounds.bottom - items[11].getBoundingClientRect().bottom).toBe(6);
});

it("keeps the last menu item reachable when the anchor has limited space", async () => {
	const { getByRole } = render(() => (
		<Menu.Root open modal={false}>
			<Menu.Trigger>Actions</Menu.Trigger>
			<Menu.Content style="--cui-popper-content-available-height:100px;--cui-popper-content-available-width:154px">
				<Menu.Item>Rename</Menu.Item>
				<Menu.Item>Duplicate</Menu.Item>
				<Menu.Item>Copy link</Menu.Item>
				<Menu.Item>Delete</Menu.Item>
			</Menu.Content>
		</Menu.Root>
	));
	const menu = getByRole("menu");
	const last = getByRole("menuitem", { name: "Delete" });
	await waitFor(() => {
		expect(menu.clientWidth).toBeLessThanOrEqual(154);
		expect(menu.getBoundingClientRect().height).toBeLessThanOrEqual(100);
		expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
		expect(getComputedStyle(menu).overflowY).toBe("auto");
	});
	await expectFocus(menu);
	press("End");
	await expectFocus(last);
	expect(menu.scrollTop).toBeGreaterThan(0);
	expect(menu.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom).toBe(6);
	press("Home");
	const first = getByRole("menuitem", { name: "Rename" });
	await expectFocus(first);
	expect(first.getBoundingClientRect().top - menu.getBoundingClientRect().top).toBe(6);
});
