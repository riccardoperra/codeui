import { userEvent } from "vitest/browser";
import { cleanup, fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal, flush, onCleanup } from "solid-js";
import { CommandPalette, createCommandPalette } from "../src/ready/command-menu";
import { expectDismissed, expectFocus, press, tick } from "./helpers";

afterEach(cleanup);

const entry = (id: string, group = "Actions") => ({
	id,
	textValue: id,
	label: id,
	group,
});
const actions = [entry("New thread"), entry("New project"), entry("Search files")];

it("combines modules, limits results after search and removes only the disposed source", () => {
	const [project, setProject] = createSignal("Loom");
	const palette = createCommandPalette({ root: "home", items: () => actions, limit: 2 });
	const remove = palette.register(() => [entry(project(), "Projects")]);
	flush();
	expect(palette.items()).toEqual(actions.slice(0, 2));
	expect(palette.count()).toBe(4);
	flush(() => palette.setQuery("proj loom"));
	expect(palette.groups()[0].items).toEqual([entry("Loom", "Projects")]);
	flush(() => setProject("Kit"));
	expect(palette.items()).toEqual([]);
	flush(() => {
		remove();
		remove();
		palette.reset();
	});
	expect(palette.count()).toBe(3);
});

async function setup() {
	const [open, setOpen] = createSignal(false);
	const [files, setFiles] = createSignal<ReturnType<typeof entry>[]>([]);
	const destinations = new Map([
		["New project", "project"],
		["Configure", "form"],
		["Search files", "files"],
	]);
	const palette = createCommandPalette({
		root: "home",
		items: page => {
			if (page === "home") return actions;
			if (page === "files") return files();
			return [entry("Choose folder"), entry("Configure")];
		},
		pageFor: item => destinations.get(item.id),
	});
	const select = vi.fn();
	render(() => (
		<>
			<button onClick={() => setOpen(true)}>Open</button>
			<CommandPalette
				palette={palette}
				open={open()}
				onOpenChange={setOpen}
				title={palette.page()}
				onSelect={select}
				emptyContent="Nothing found"
				body={palette.page() === "form" && <input aria-label="Project name" />}
			/>
		</>
	));
	const opener = screen.getByText("Open");
	opener.focus();
	fireEvent.click(opener);
	const input = await screen.findByRole("combobox");
	await expectFocus(input);
	return { palette, opener, input, select, setFiles };
}

it("restores the parent query and active row, then closes before running the leaf", async () => {
	const { input, select, opener, palette } = await setup();
	fireEvent.input(input, { target: { value: "new" } });
	await tick();
	press("ArrowDown");
	press("Enter");
	await tick();
	expect(screen.getByRole("dialog", { name: "project" })).toBeInTheDocument();
	expect(input).toHaveValue("");
	expect(select).not.toHaveBeenCalled();
	fireEvent.input(input, { target: { value: "folder" } });
	press("Backspace");
	expect(palette.page()).toBe("project");
	press("Escape");
	await tick();
	expect(input).toHaveValue("new");
	expect(screen.getByRole("option", { name: "New project" })).toHaveAttribute(
		"data-highlighted",
	);
	press("Enter");
	await tick();
	press("Enter");
	await expectFocus(opener);
	expect(select).toHaveBeenCalledExactlyOnceWith(entry("Choose folder"));
	expect(palette.page()).toBe("home");
	expect(palette.query()).toBe("");
});

it("navigates through a custom page and returns keyboard focus to search", async () => {
	const { palette } = await setup();
	await userEvent.keyboard("{ArrowDown}");
	await userEvent.keyboard("{Enter}");
	await tick();
	await userEvent.keyboard("{ArrowDown}");
	await userEvent.keyboard("{Enter}");
	await expectFocus(await screen.findByLabelText("Project name"));
	await tick();
	await userEvent.keyboard("{Escape}");
	await expectFocus(await screen.findByRole("combobox"));
	await userEvent.keyboard("{Backspace}");
	await tick();
	expect(palette.page()).toBe("home");
	await userEvent.keyboard("{Escape}");
	await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("highlights a late result and accepts it without another keystroke", async () => {
	const { select, setFiles } = await setup();
	fireEvent.click(screen.getByText("Search files"));
	await screen.findByText("Nothing found");
	flush(() => setFiles([entry("index.ts")]));
	await tick();
	const dialog = screen.getByRole("dialog");
	press("Enter");
	await expectDismissed(dialog);
	expect(select).toHaveBeenCalledExactlyOnceWith(entry("index.ts"));
});

it("keeps repeated visits separate and can replace a step or jump back to an ancestor", () => {
	const palette = createCommandPalette({ root: "home", items: () => actions });
	flush(() => palette.setQuery("new"));
	flush(() => palette.push("project"));
	flush(() => palette.setQuery("kit"));
	flush(() => palette.push("project"));
	expect(palette.query()).toBe("");
	flush(() => palette.replace("create"));
	expect(palette.path().map(entry => entry.page)).toEqual(["home", "project", "create"]);
	flush(() => palette.back());
	expect(palette.query()).toBe("kit");
	flush(() => palette.push("confirm"));
	flush(() => palette.popTo(0));
	expect(palette.query()).toBe("new");
	expect(palette.canGoBack()).toBe(false);
});

it("restores a scrolled list after drilling down and lets a mounted module add custom rows", async () => {
	const rows = Array.from({ length: 40 }, (_, i) => entry("File " + i, "Files"));
	const palette = createCommandPalette({
		root: "home",
		items: () => actions,
		pageFor: item => (item.group === "Files" ? "details" : undefined),
	});
	function Files() {
		const remove = palette.register(page => (page === "home" ? rows : []));
		onCleanup(remove);
		return null;
	}
	render(() => (
		<>
			<Files />
			<CommandPalette
				open
				title="Search"
				palette={palette}
				onOpenChange={() => {}}
				onSelect={() => {}}
				pageLabel={page => page}
				renderGroup={group => group.group + " (" + group.items.length + ")"}
				renderItem={item => <strong>{item.label}</strong>}
			/>
		</>
	));
	const list = await screen.findByRole("listbox");
	await expectFocus(screen.getByRole("combobox"));
	expect(screen.getByText("Files (40)")).toBeInTheDocument();
	const target = screen.getByRole("option", { name: "File 20" });
	target.scrollIntoView({ block: "center" });
	fireEvent.scroll(list);
	const top = list.scrollTop;
	expect(top).toBeGreaterThan(0);
	await userEvent.click(target);
	await userEvent.click(await screen.findByRole("button", { name: /home/ }));
	await waitFor(() => expect(list.scrollTop).toBe(top));
	expect(screen.getByRole("option", { name: "File 20" })).toHaveAttribute(
		"data-highlighted",
	);
});

it("keeps server ordering and skips disabled commands in a headless palette", () => {
	const first = { id: "a", textValue: "First", disabled: true };
	const second = { id: "b", textValue: "Second", disabled: false };
	const palette = createCommandPalette({
		root: "files",
		items: () => [first, second],
		filter: (items, query) => (query === "remote" ? [...items].reverse() : items),
	});
	flush(() => palette.setQuery("remote"));
	expect(palette.items()).toEqual([second, first]);
	const run = vi.fn();
	palette.select(first, run);
	palette.select(second, run);
	expect(run).toHaveBeenCalledExactlyOnceWith(second);
});
