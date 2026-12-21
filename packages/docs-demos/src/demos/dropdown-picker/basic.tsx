import { createSignal } from "solid-js";
import { Button, DropdownPicker } from "@codeui/solid";

const projects = [
	{ name: "All projects", path: "M5 5h5l2 2h10v12H5z M2 9v13h14" },
	{ name: "CodeUI", path: "m8 6-6 6 6 6 M16 6l6 6-6 6 M14 3l-4 18" },
	{ name: "CodeImage", path: "M3 3h18v18H3z M3 17l6-6 4 4 3-3 5 5 M15 8h1" },
	{ name: "No project", path: "M2 5h7l2 2h11v13H2z" },
];

export default function ProjectPicker() {
	const [project, setProject] = createSignal(projects[0]);

	return (
		<DropdownPicker.Root>
			<DropdownPicker.Trigger as={Button} variant="secondary">
				{project().name}
			</DropdownPicker.Trigger>
			<DropdownPicker.Content
				title="Choose a project"
				options={projects}
				optionValue="name"
				optionTextValue="name"
				value={project()}
				onChange={setProject}
				renderOption={option => (
					<>
						<DropdownPicker.Leading>
							<svg
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linejoin="round"
								stroke-linecap="round"
								aria-hidden="true"
							>
								<path d={option.path} />
							</svg>
						</DropdownPicker.Leading>
						<DropdownPicker.ItemLabel>{option.name}</DropdownPicker.ItemLabel>
					</>
				)}
			>
				<DropdownPicker.Search placeholder="Search projects…" />
				<DropdownPicker.Listbox />
				<DropdownPicker.Empty>No projects found. Try another name.</DropdownPicker.Empty>
			</DropdownPicker.Content>
		</DropdownPicker.Root>
	);
}
