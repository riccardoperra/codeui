import { createSignal, onCleanup } from "solid-js";
import {
	Button,
	CommandPalette,
	createCommandPalette,
	type CommandItem,
	Stack,
	TextField,
} from "@codeui/solid";

type Page = "home" | "projects" | "create" | "threads";
type Action = CommandItem & { next?: Page };

const actions: Action[] = [
	{
		id: "new",
		textValue: "New thread",
		label: "New thread",
		group: "Actions",
		next: "projects",
		description: "Choose a project or create one",
	},
	{
		id: "threads",
		textValue: "Switch thread",
		label: "Switch thread",
		group: "Actions",
		next: "threads",
		description: "Find a recent conversation",
	},
	{
		id: "settings",
		textValue: "Open settings",
		label: "Open settings",
		group: "Actions",
	},
];
const projects: Action[] = [
	{
		id: "create",
		textValue: "Create project",
		label: "Create project",
		group: "Actions",
		next: "create",
	},
	...["CodeUI", "Codeloom"].map(name => ({
		id: name,
		textValue: name,
		label: name,
		group: "Projects",
	})),
];
const titles = {
	home: "Commands",
	threads: "Switch thread",
	projects: "New thread",
	create: "Create a project",
};

export default function PagesDemo() {
	const [open, setOpen] = createSignal(false);
	const [result, setResult] = createSignal("");
	const palette = createCommandPalette<Action, Page>({
		root: "home",
		items: page => {
			if (page === "projects") return projects;
			return page === "home" ? actions : [];
		},
		pageFor: action => action.next,
	});
	const remove = palette.register(page =>
		page === "threads"
			? ["Review keyboard shortcuts", "Fix search results"].map(name => ({
					id: name,
					label: name,
					textValue: name,
					group: "Threads",
				}))
			: [],
	);
	onCleanup(remove);

	return (
		<Stack gap="3" align="start">
			<Button variant="secondary" onClick={() => setOpen(true)}>
				Open palette
			</Button>
			<span role="status">{result()}</span>
			<CommandPalette
				palette={palette}
				placement="top"
				descriptionLines={2}
				renderPreview={
					palette.page() === "threads"
						? item => (
								<Stack gap="2">
									<strong>{item.label}</strong>
									<span>
										{item.id === "Review keyboard shortcuts"
											? "Check whether Escape returns to the previous page."
											: "Keep the highlighted file in view when more results arrive."}
									</span>
								</Stack>
							)
						: undefined
				}
				open={open()}
				onOpenChange={setOpen}
				title={titles[palette.page()]}
				pageLabel={page => titles[page]}
				placeholder={palette.page() === "projects" ? "Choose a project" : "Search…"}
				emptyContent="No matches. Try a different search."
				onSelect={item =>
					setResult(
						item.group === "Projects"
							? `New thread in ${item.textValue}`
							: item.textValue,
					)
				}
				body={
					palette.page() === "create" ? (
						<form
							onSubmit={event => {
								event.preventDefault();
								const name = String(
									new FormData(event.currentTarget).get("project"),
								).trim();
								if (name) {
									setResult(`New thread in ${name}`);
									setOpen(false);
								}
							}}
						>
							<Stack gap="3">
								<TextField label="Project name" name="project" required />
								<Button type="submit">Create project</Button>
							</Stack>
						</form>
					) : undefined
				}
			/>
		</Stack>
	);
}
