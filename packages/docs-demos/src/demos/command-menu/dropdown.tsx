import { createSignal } from "solid-js";
import { Button, CommandDropdown, PopoverTrigger } from "@codeui/solid";

const projects = [
	{ name: "All projects", path: "M5 5h5l2 2h10v12H5z M2 9v13h14" },
	{ name: "CodeUI", path: "m8 6-6 6 6 6 M16 6l6 6-6 6 M14 3l-4 18" },
	{ name: "CodeImage", path: "M3 3h18v18H3z M3 17l6-6 4 4 3-3 5 5 M15 8h1" },
	{ name: "No project", path: "M2 5h7l2 2h11v13H2z" },
];

export default function ProjectPicker() {
	const [project, setProject] = createSignal(projects[0].name);

	return (
		<CommandDropdown
			trigger={
				<PopoverTrigger as={Button} variant="secondary">
					{project()}
				</PopoverTrigger>
			}
			title="Choose a project"
			placeholder="Search projects…"
			emptyContent="No projects found. Try another name."
			items={projects.map(({ name, path }) => ({
				id: name,
				label: name,
				textValue: name,
				current: name === project(),
				leading: (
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
						<path d={path} />
					</svg>
				),
			}))}
			onSelect={item => setProject(item.id)}
		/>
	);
}
