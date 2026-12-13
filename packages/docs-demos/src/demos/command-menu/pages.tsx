import { createEffect, createSignal, createUniqueId, onCleanup } from "solid-js";
import {
	Button,
	CommandPalette,
	createCommandPalette,
	type CommandItem,
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
	HoverCardGroup,
	Stack,
	Text,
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

function ThreadRow(props: { item: Action; highlightedId?: string }) {
	const [open, setOpen] = createSignal(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	const cancel = () => clearTimeout(timer);
	createEffect(
		() => props.highlightedId,
		(id, previous) => {
			if (id !== props.item.id) setOpen(false);
			else if (previous) timer = setTimeout(() => setOpen(true), 500);
			return cancel;
		},
	);
	return (
		<HoverCard gutter={28} open={open()} onOpenChange={setOpen}>
			<HoverCardTrigger
				as="span"
				onPointerLeave={cancel}
				style={{
					flex: "1",
					"align-self": "stretch",
					display: "flex",
					"align-items": "center",
				}}
			>
				{props.item.label}
			</HoverCardTrigger>
			<HoverCardContent>
				<Stack gap="2">
					<Text weight="semibold">{props.item.label}</Text>
					<Text>
						{props.item.id === "Review keyboard shortcuts"
							? "Check whether Escape returns to the previous page."
							: "Keep the highlighted file in view when more results arrive."}
					</Text>
				</Stack>
			</HoverCardContent>
		</HoverCard>
	);
}

export default function PagesDemo() {
	const [open, setOpen] = createSignal(false);
	const [result, setResult] = createSignal("");
	const projectForm = createUniqueId();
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
			<HoverCardGroup>
				<CommandPalette
					palette={palette}
					placement="top"
					descriptionLines={2}
					renderItem={
						palette.page() === "threads"
							? item => <ThreadRow item={item} highlightedId={palette.highlightedId()} />
							: undefined
					}
					open={open()}
					onOpenChange={setOpen}
					title={titles[palette.page()]}
					pageLabel={page => titles[page]}
					placeholder={
						palette.page() === "projects"
							? "Choose a project"
							: palette.page() === "threads"
								? "Search threads…"
								: "Search commands…"
					}
					emptyContent="No matches. Try a different search."
					onSelect={item =>
						setResult(
							item.group === "Projects"
								? `New thread in ${item.textValue}`
								: item.textValue,
						)
					}
					footerActions={
						palette.page() === "create" && (
							<Button variant="primary" type="submit" form={projectForm}>
								Create project
							</Button>
						)
					}
					body={
						palette.page() === "create" ? (
							<form
								id={projectForm}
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
								<TextField label="Project name" name="project" required />
							</form>
						) : undefined
					}
				/>
			</HoverCardGroup>
		</Stack>
	);
}
