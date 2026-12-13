import { createEffect, createSignal, onCleanup, Show } from "solid-js";
import {
	Button,
	CommandPalette,
	CommandPaletteFooter,
	createCommandPalette,
	useCommandPalette,
	type CommandItem,
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
	HoverCardGroup,
	Stack,
	Text,
	TextField,
} from "@codeui/solid";

type Page = "home" | "projects" | "create" | "threads" | "files";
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
		id: "files",
		textValue: "Search files",
		label: "Search files",
		group: "Actions",
		next: "files",
		description: "Find a file by name or path",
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
const paths = [
	"src/index.ts",
	"src/app.tsx",
	"src/app.css",
	"test/app.test.ts",
	"README.md",
];

function FileSearchPage() {
	const palette = useCommandPalette<Action, Page>();
	const [files, setFiles] = createSignal<Action[]>([]);
	const [pending, setPending] = createSignal(false);
	onCleanup(palette.register(page => (page === "files" ? files() : [])));
	createEffect(palette.query, query => {
		setFiles([]);
		setPending(true);
		// Simulate a remote search. Cancel the previous request on input or unmount.
		const timer = setTimeout(() => {
			setFiles(
				paths
					.filter(path => path.toLowerCase().includes(query.trim().toLowerCase()))
					.map(path => ({ id: path, label: path, textValue: path, group: "Files" })),
			);
			setPending(false);
		}, 250);
		return () => clearTimeout(timer);
	});
	return (
		<Show when={pending() || !files().length}>
			<Text role="status">{pending() ? "Searching…" : "No files found"}</Text>
		</Show>
	);
}

function ThreadRow(props: { item: Action }) {
	const palette = useCommandPalette<Action, Page>();
	const [open, setOpen] = createSignal(false);
	let timer: ReturnType<typeof setTimeout> | undefined;
	const cancel = () => clearTimeout(timer);
	createEffect(palette.highlightedId, (id, previous) => {
		if (id !== props.item.id) setOpen(false);
		else if (previous) timer = setTimeout(() => setOpen(true), 500);
		return cancel;
	});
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

function CreateProjectPage(props: { onCreate: (name: string) => void }) {
	const palette = useCommandPalette();
	return (
		<form
			onSubmit={event => {
				event.preventDefault();
				const name = String(new FormData(event.currentTarget).get("project")).trim();
				if (!name) return;
				props.onCreate(name);
				palette.close();
			}}
		>
			<TextField label="Project name" name="project" required />
			<CommandPaletteFooter>
				<Button variant="primary" type="submit">
					Create project
				</Button>
			</CommandPaletteFooter>
		</form>
	);
}

export default function PagesDemo() {
	const [result, setResult] = createSignal("");
	const palette = createCommandPalette<Action, Page>({
		root: "home",
		pageFor: action => action.next,
	});
	const select = (item: Action) => setResult(item.textValue);
	palette.registerPage("home", {
		title: "Commands",
		placeholder: "Search commands…",
		items: () => actions,
		onSelect: select,
	});
	palette.registerPage("projects", {
		title: "New thread",
		placeholder: "Choose a project",
		items: () => projects,
		onSelect: item => setResult(`New thread in ${item.textValue}`),
	});
	palette.registerPage("create", {
		title: "Create a project",
		component: () => (
			<CreateProjectPage onCreate={name => setResult(`New thread in ${name}`)} />
		),
	});
	palette.registerPage("threads", {
		title: "Switch thread",
		placeholder: "Search threads…",
		items: () =>
			["Review keyboard shortcuts", "Fix search results"].map(name => ({
				id: name,
				label: name,
				textValue: name,
				group: "Threads",
			})),
		renderItem: item => <ThreadRow item={item} />,
		onSelect: select,
	});
	palette.registerPage("files", {
		title: "Search files",
		placeholder: "Find a file…",
		search: true,
		component: FileSearchPage,
		filter: items => items,
		onSelect: select,
	});

	return (
		<Stack gap="3" align="start">
			<Button variant="secondary" onClick={() => palette.setOpen(true)}>
				Open palette
			</Button>
			<span role="status">{result()}</span>
			<HoverCardGroup>
				<CommandPalette
					palette={palette}
					placement="top"
					descriptionLines={2}
					emptyContent="No matches. Try a different search."
				/>
			</HoverCardGroup>
		</Stack>
	);
}
