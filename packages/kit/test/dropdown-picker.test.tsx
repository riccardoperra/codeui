import { cleanup, fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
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
