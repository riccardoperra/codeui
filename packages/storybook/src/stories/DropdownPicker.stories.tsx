import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, waitFor, within } from "storybook/test";
import { Button } from "@codeui/solid";
import { DropdownPicker } from "@codeui/solid/dropdown-picker";
import { createSignal } from "solid-js";

const meta = {
	title: "DesignSystem/DropdownPicker",
	component: DropdownPicker.Root,
} satisfies Meta<typeof DropdownPicker.Root>;
export default meta;

export const Projects: StoryObj<typeof meta> = {
	render: () => {
		const projects = Array.from({ length: 40 }, (_, index) => `Project ${index + 1}`);
		const [current, setCurrent] = createSignal(projects[0]);
		const [open, setOpen] = createSignal(false);
		return (
			<DropdownPicker.Root open={open()} onOpenChange={setOpen}>
				<DropdownPicker.Trigger as={Button} variant="secondary">
					{current()}
				</DropdownPicker.Trigger>
				<DropdownPicker.Content
					title="Choose a project"
					options={projects}
					value={current()}
					onChange={setCurrent}
				>
					<DropdownPicker.Search placeholder="Search projects…" />
					<DropdownPicker.Listbox />
					<DropdownPicker.Empty>No projects found</DropdownPicker.Empty>
					<DropdownPicker.Footer>Current project: {current()}</DropdownPicker.Footer>
				</DropdownPicker.Content>
			</DropdownPicker.Root>
		);
	},
	play: async ({ canvasElement, userEvent }) => {
		const trigger = within(canvasElement).getByRole("button", { name: "Project 1" });
		await userEvent.click(trigger);
		const list = await within(document.body).findByRole("listbox");
		await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
		await userEvent.click(within(list).getByRole("option", { name: "Project 2" }));
		await expect(trigger).toHaveTextContent("Project 2");
		await userEvent.click(trigger);
		const selected = await within(document.body).findByRole("option", {
			name: "Project 2",
			selected: true,
		});
		await waitFor(() => expect(selected).toBeVisible());
		await userEvent.keyboard("{Escape}");
	},
};
