import { cleanup, fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { Button, CommandDropdown, PopoverTrigger } from "../src";
import { expectDismissed, expectFocus, press } from "./helpers";

afterEach(cleanup);

function renderDropdown() {
	const selected: string[] = [];
	render(() => (
		<CommandDropdown
			trigger={<PopoverTrigger as={Button}>Projects</PopoverTrigger>}
			title="Choose a project"
			items={[
				{ id: "all", textValue: "All projects", label: "All projects", current: true },
				{ id: "old", textValue: "Code archive", label: "Code archive", disabled: true },
				{ id: "kit", textValue: "CodeUI", label: "CodeUI" },
			]}
			emptyContent="No projects found"
			onSelect={item => selected.push(item.id)}
		/>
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
	const { open, trigger, selected } = renderDropdown();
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
		"aria-current",
		"true",
	);
	expect(selected).toEqual([]);
	press("Enter");
	await expectDismissed(input);
	await expectFocus(trigger);
	expect(selected).toEqual(["kit"]);
});

it("clears the search after Escape and filters again on reopen", async () => {
	const { open, trigger, selected } = renderDropdown();
	const input = await open();
	fireEvent.input(input, { target: { value: "missing" } });
	expect(await screen.findByText("No projects found")).toBeVisible();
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
