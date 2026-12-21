import { cleanup, fireEvent, render, screen, waitFor, within } from "@solidjs/testing-library";
import { Button, DropdownPicker } from "../src";
import { expectDismissed, expectFocus, press } from "./helpers";

afterEach(cleanup);

function renderDropdownPicker() {
	const selected: string[] = [];
	const projects = [
		{ id: "all", name: "All projects" },
		{ id: "old", name: "Code archive", disabled: true },
		{ id: "kit", name: "CodeUI" },
	];
	render(() => (
		<DropdownPicker.Root>
			<DropdownPicker.Trigger as={Button}>Projects</DropdownPicker.Trigger>
			<DropdownPicker.Content
				title="Choose a project"
				options={projects}
				optionValue="id"
				optionTextValue="name"
				optionDisabled="disabled"
				value={{ ...projects[0] }}
				onChange={item => selected.push(item.id)}
				renderOption={item => <strong>{item.name}</strong>}
			>
				<DropdownPicker.Search placeholder="Search projects…" />
				<DropdownPicker.Listbox />
				<DropdownPicker.Empty>No projects found</DropdownPicker.Empty>
				<DropdownPicker.Footer>Choose one project</DropdownPicker.Footer>
			</DropdownPicker.Content>
		</DropdownPicker.Root>
	));
	const trigger = screen.getByRole("button", { name: "Projects" });
	async function open() {
		trigger.focus();
		fireEvent.click(trigger);
		const input = await screen.findByRole("combobox", { name: "Choose a project" });
		await expectFocus(input);
		return input;
	}
	return { open, trigger, selected };
}

it("moves past disabled projects and commits once on Enter", async () => {
	const { open, trigger, selected } = renderDropdownPicker();
	const input = await open();
	expect(screen.getByRole("listbox", { name: "Choose a project" })).toBeVisible();
	press("ArrowDown");
	await waitFor(() =>
		expect(input).toHaveAttribute(
			"aria-activedescendant",
			screen.getByRole("option", { name: "CodeUI" }).id,
		),
	);
	expect(screen.getByRole("option", { name: "All projects" })).toHaveAttribute(
		"aria-selected",
		"true",
	);
	expect(selected).toEqual([]);
	press("Enter");
	await expectDismissed(input);
	await expectFocus(trigger);
	expect(selected).toEqual(["kit"]);
});

it("clears the search after Escape and filters again on reopen", async () => {
	const { open, trigger, selected } = renderDropdownPicker();
	const input = await open();
	fireEvent.input(input, { target: { value: "missing" } });
	expect(await screen.findByText("No projects found")).toBeVisible();
	expect(screen.getByText("Choose one project")).toBeVisible();
	press("Escape");
	await expectDismissed(input);
	await expectFocus(trigger);
	expect(selected).toEqual([]);
	const reopened = await open();
	expect(reopened).toHaveValue("");
	fireEvent.input(reopened, { target: { value: "ui" } });
	await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
	fireEvent.click(screen.getByRole("option", { name: "CodeUI" }));
	await expectDismissed(reopened);
	expect(selected).toEqual(["kit"]);
});

it.each([
	["compact", 32],
	["comfortable", 36],
	["touch", 40],
] as const)("aligns search and option columns at %s density", async (density, height) => {
	render(() => (
		<DropdownPicker.Root open>
			<DropdownPicker.Trigger>Currency</DropdownPicker.Trigger>
			<DropdownPicker.Content
				data-cui-density={density}
				title="Currency"
				options={["EUR", "USD"]}
				value="USD"
				onChange={() => {}}
				renderOption={code => (
					<>
						<DropdownPicker.Leading>{code === "EUR" ? "€" : "$"}</DropdownPicker.Leading>
						<DropdownPicker.ItemLabel>
							{code === "EUR" ? "Euro" : "US dollar"}
						</DropdownPicker.ItemLabel>
						<DropdownPicker.ItemDescription>{code}</DropdownPicker.ItemDescription>
					</>
				)}
			>
				<DropdownPicker.Search />
				<DropdownPicker.Listbox />
			</DropdownPicker.Content>
		</DropdownPicker.Root>
	));
	const input = await screen.findByRole("combobox");
	await expectFocus(input);
	const list = within(screen.getByRole("listbox"));
	const bounds = (text: string) => list.getByText(text).getBoundingClientRect();
	const icon = input.parentElement!.querySelector("svg")!.getBoundingClientRect();
	expect(input.getBoundingClientRect().height).toBe(height);
	for (const row of screen.getAllByRole("option")) {
		expect(row.getBoundingClientRect().height).toBe(height);
	}
	expect(bounds("€").left + bounds("€").width / 2).toBe(icon.left + icon.width / 2);
	expect(bounds("Euro").left).toBe(input.getBoundingClientRect().left);
	expect(bounds("EUR").right).toBeCloseTo(bounds("USD").right, 3);
});
