import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, waitFor, within } from "storybook/test";
import { Button, Picker } from "@codeui/solid";
import { createSignal } from "solid-js";

const meta = { title: "DesignSystem/Picker", component: Picker.Root } satisfies Meta<
	typeof Picker.Root
>;
export default meta;

export const Projects: StoryObj<typeof meta> = {
	render: () => {
		const projects = Array.from({ length: 40 }, (_, index) => `Project ${index + 1}`);
		const [current, setCurrent] = createSignal(projects[0]);
		const [open, setOpen] = createSignal(false);
		return (
			<Picker.Root open={open()} onOpenChange={setOpen}>
				<Picker.Trigger as={Button} variant="secondary">
					{current()}
				</Picker.Trigger>
				<Picker.Content
					title="Choose a project"
					options={projects}
					value={current()}
					onChange={setCurrent}
				>
					<Picker.Search placeholder="Search projects…" />
					<Picker.Listbox />
					<Picker.Empty>No projects found</Picker.Empty>
					<Picker.Footer>Current project: {current()}</Picker.Footer>
				</Picker.Content>
			</Picker.Root>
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
