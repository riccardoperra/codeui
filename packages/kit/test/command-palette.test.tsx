import { page, userEvent } from "vitest/browser";
import { cleanup, fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal, flush, onCleanup } from "solid-js";
import {
	CommandPalette,
	CommandPaletteFooter,
	createCommandPalette,
	useCommandPalette,
} from "../src/ready/command-menu";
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

it("anchors the search field across filtering and page changes and respects explicit placement", async () => {
	await page.viewport(1024, 768);
	const [placement, setPlacement] = createSignal<"top" | "center" | "bottom">("top");
	const palette = createCommandPalette({
		root: "home",
		items: page => (page === "home" ? actions : [entry("CodeUI")]),
		pageFor: item => (item.id === "New thread" ? "projects" : undefined),
	});
	render(() => (
		<CommandPalette
			palette={palette}
			placement={placement()}
			open
			title="Search"
			pageLabel={page => page}
			onOpenChange={() => {}}
			onSelect={() => {}}
		/>
	));
	const input = screen.getByRole("combobox");
	await expectFocus(input);
	const dialog = screen.getByRole("dialog");
	const bounds = () => dialog.getBoundingClientRect();
	const { x, y } = input.getBoundingClientRect();
	expect(bounds().left + bounds().width / 2).toBe(innerWidth / 2);
	expect(bounds().top).toBeLessThan(innerHeight / 4);
	await userEvent.keyboard("new{Enter}");
	await screen.findByRole("option", { name: "CodeUI" });
	expect(input.getBoundingClientRect().top).toBe(y);
	expect(input.getBoundingClientRect().left).toBe(x);
	expect(dialog.querySelector("[aria-current=page]")).toBeNull();
	expect(screen.getByRole("button", { name: /Back.*home/ })).toBeVisible();
	flush(() => palette.push("files"));
	await tick();
	const current = screen.getByText("files");
	expect(current).toHaveAttribute("aria-current", "page");
	expect(current.getBoundingClientRect().bottom).toBeLessThan(
		input.getBoundingClientRect().top,
	);
	expect(input.getBoundingClientRect().top).toBe(y);
	await userEvent.click(screen.getByRole("button", { name: "projects" }));
	await expectFocus(input);
	expect(palette.page()).toBe("projects");
	expect(dialog.getAnimations()).toHaveLength(0);
	await userEvent.keyboard("{Escape}");
	expect(input.getBoundingClientRect().top).toBe(y);
	flush(() => setPlacement("center"));
	expect(bounds().top + bounds().height / 2).toBeCloseTo(innerHeight / 2, 0);
	flush(() => setPlacement("bottom"));
	expect(innerHeight - bounds().bottom).toBe(16);
});

it("previews only the active result and keeps long descriptions readable on phones", async () => {
	await page.viewport(1024, 768);
	const description =
		"Look through project files and jump directly to a matching line. ".repeat(5);
	const palette = createCommandPalette({
		root: "home",
		items: () => actions.map(item => ({ ...item, description, shortcut: "⌘ K" })),
	});
	render(() => (
		<CommandPalette
			palette={palette}
			open
			placement="top"
			descriptionLines={2}
			renderPreview={item => <strong>Preview of {item.id}</strong>}
			title="Search"
			emptyContent="No results"
			onOpenChange={() => {}}
			onSelect={() => {}}
		/>
	));
	const input = screen.getByRole("combobox");
	await expectFocus(input);
	const list = screen.getByRole("listbox");
	const preview = await screen.findByText("Preview of New thread");
	expect(preview.getBoundingClientRect().left).toBeGreaterThan(
		list.getBoundingClientRect().right,
	);
	await userEvent.keyboard("{ArrowDown}");
	const next = await screen.findByText("Preview of New project");
	expect(preview).not.toBeInTheDocument();
	try {
		await page.viewport(390, 844);
		const dialog = screen.getByRole("dialog");
		expect(dialog.getBoundingClientRect().top).toBe(8);
		expect(dialog.scrollWidth).toBe(dialog.clientWidth);
		expect(next.getBoundingClientRect().top).toBeGreaterThanOrEqual(
			list.getBoundingClientRect().bottom,
		);
		const detail = screen.getAllByText(description.trim())[0];
		expect(detail.clientHeight).toBeCloseTo(
			parseFloat(getComputedStyle(detail).lineHeight) * 2,
			0,
		);
		expect(screen.getAllByText("⌘ K")[0]).not.toBeVisible();
		await userEvent.keyboard("zzz");
		await screen.findByText("No results");
		expect(next).not.toBeInTheDocument();
	} finally {
		await page.viewport(1024, 768);
	}
});

it("keeps labels still while pointer hover nudges the navigation arrows", async () => {
	const { input } = await setup();
	const dialog = screen.getByRole("dialog");
	const row = screen.getByRole("option", { name: "New project" });
	for (const [density, height] of [
		["compact", 36],
		["touch", 44],
		["comfortable", 40],
	] as const) {
		dialog.dataset.cuiDensity = density;
		expect(input.getBoundingClientRect().height).toBe(height);
		expect(row.getBoundingClientRect().height).toBe(height);
	}
	const motion = matchMedia(
		"(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
	).matches;
	const label = row.querySelector("[data-cui=commandmenu-item-label]")!;
	const left = label.getBoundingClientRect().left;
	const arrow = row.querySelector("svg")!;
	const offset = (icon: SVGElement) => {
		const transform = getComputedStyle(icon).transform;
		return transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m41;
	};
	await userEvent.hover(input);
	await waitFor(() => expect(offset(arrow)).toBe(0));
	await userEvent.keyboard("{ArrowDown}");
	expect(arrow.getAnimations()).toHaveLength(0);
	await userEvent.hover(row);
	await waitFor(() => expect(offset(arrow)).toBe(motion ? 2 : 0));
	expect(label.getBoundingClientRect().left).toBe(left);
	await userEvent.hover(input);
	await waitFor(() => expect(offset(arrow)).toBe(0));
	await userEvent.keyboard("{Enter}");
	const back = await screen.findByRole("button", { name: "Back" });
	await userEvent.hover(back);
	await waitFor(() => expect(offset(back.querySelector("svg")!)).toBe(motion ? -2 : 0));
	await expectFocus(input);
});

it("keeps page actions inside their own form and submits by click or Enter", async () => {
	const palette = createCommandPalette({ root: "home", items: () => actions });
	const submit = vi.fn();
	const [hidden, setHidden] = createSignal(false);
	render(() => (
		<CommandPalette
			palette={palette}
			open
			title="Projects"
			onOpenChange={() => {}}
			onSelect={() => {}}
			footer={
				hidden() || palette.page() !== "home" ? null : (
					<CommandPaletteFooter navigation>
						<button onClick={() => palette.push("create")}>Add project</button>
					</CommandPaletteFooter>
				)
			}
			body={
				palette.page() === "create" && (
					<form
						onSubmit={event => {
							event.preventDefault();
							submit();
						}}
					>
						<input aria-label="Project name" required />
						<div style={{ height: "120vh" }} />
						<CommandPaletteFooter>
							<button type="submit">Create project</button>
						</CommandPaletteFooter>
					</form>
				)
			}
		/>
	));
	await expectFocus(screen.getByRole("combobox"));
	const add = screen.getByRole("button", { name: "Add project" });
	expect(add.closest("[data-cui=commandmenu-footer]")).toHaveTextContent("Navigate");
	await userEvent.click(add);
	const input = screen.getByLabelText("Project name");
	await expectFocus(input);
	const create = screen.getByRole("button", { name: "Create project" });
	const footer = create.closest("[data-cui=commandmenu-footer]");
	expect(footer).toHaveTextContent("Back");
	expect(footer).not.toHaveTextContent("Navigate");
	expect(create.closest("form")).toContainElement(input);
	const body = create.closest<HTMLElement>(".cui-commandmenu-body")!;
	const top = create.getBoundingClientRect().top;
	expect(create.getBoundingClientRect().bottom).toBeLessThanOrEqual(
		body.getBoundingClientRect().bottom,
	);
	body.scrollTop = 100;
	expect(body.scrollTop).toBeGreaterThan(0);
	expect(create.getBoundingClientRect().top).toBe(top);
	body.scrollTop = 0;
	await userEvent.click(create);
	expect(submit).not.toHaveBeenCalled();
	await expectFocus(input);
	await userEvent.keyboard("CodeUI{Enter}");
	expect(submit).toHaveBeenCalledTimes(1);
	await userEvent.click(create);
	expect(submit).toHaveBeenCalledTimes(2);
	await userEvent.keyboard("{Escape}");
	await expectFocus(screen.getByRole("combobox"));
	expect(create).not.toBeInTheDocument();
	flush(() => setHidden(true));
	expect(document.querySelector("[data-cui=commandmenu-footer]")).toBeNull();
});

it("registers independent pages, rejects duplicate keys and unwinds a disposed ancestor", () => {
	const palette = createCommandPalette({ root: "home" });
	const remove = palette.registerPage("projects", {
		title: "Projects",
		items: () => actions,
	});
	flush(() => palette.push("projects"));
	expect(palette.items()).toEqual(actions);
	expect(() => palette.registerPage("projects", { title: "Duplicate" })).toThrow(
		/Duplicate command page/,
	);
	flush(() => palette.push("settings"));
	flush(remove);
	expect(palette.page()).toBe("home");
	expect(palette.getPage("projects")).toBeUndefined();
	flush(() => {
		palette.registerPage("projects", { title: "Replacement" });
		remove();
	});
	expect(palette.getPage("projects")?.title).toBe("Replacement");
});

it("uses the same textbox for a registered search and ignores results after leaving", async () => {
	type Item = ReturnType<typeof entry>;
	const palette = createCommandPalette<Item>({
		root: "home",
		pageFor: item => (item.id === "Search files" ? "files" : undefined),
	});
	const selected = vi.fn();
	const disposed = vi.fn();
	const [files, setFiles] = createSignal<Item[]>([]);
	function Files() {
		const page = useCommandPalette<Item>();
		onCleanup(page.register(key => (key === "files" ? files() : [])));
		onCleanup(disposed);
		return <span role="status">{page.query()}</span>;
	}
	palette.registerPage("home", { title: "Commands", items: () => actions });
	palette.registerPage("files", {
		title: "Files",
		placeholder: "Search files",
		search: true,
		component: Files,
		filter: items => items,
		onSelect: selected,
	});
	palette.setOpen(true);
	render(() => <CommandPalette palette={palette} />);
	const input = await screen.findByRole("combobox");
	await expectFocus(input);
	await userEvent.keyboard("search{Enter}");
	await waitFor(() => expect(input).toHaveAttribute("placeholder", "Search files"));
	await expectFocus(input);
	await userEvent.keyboard("abc");
	expect(screen.getByRole("status")).toHaveTextContent("abc");
	flush(() => setFiles([entry("remote.ts")]));
	await screen.findByRole("option", { name: "remote.ts" });
	await userEvent.keyboard("{Escape}");
	await waitFor(() => expect(input).toHaveValue("search"));
	expect(disposed).toHaveBeenCalledTimes(1);
	flush(() => setFiles([entry("late.ts")]));
	expect(palette.items()).toEqual([entry("Search files")]);
	await userEvent.keyboard("{Enter}");
	await screen.findByRole("option", { name: "late.ts" });
	await userEvent.keyboard("{Enter}");
	await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
	expect(selected).toHaveBeenCalledExactlyOnceWith(entry("late.ts"));
	expect(palette.isOpen()).toBe(false);
	expect(disposed).toHaveBeenCalledTimes(2);
});

it("lets registered custom pages own their form and close a controlled palette", async () => {
	const palette = createCommandPalette({
		root: "home",
		items: () => actions,
		pageFor: () => "form",
	});
	const [open, setOpen] = createSignal(true);
	function Form() {
		const page = useCommandPalette();
		expect(page.isOpen()).toBe(true);
		return (
			<form
				onSubmit={event => {
					event.preventDefault();
					page.close();
				}}
			>
				<input aria-label="Name" />
				<CommandPaletteFooter>
					<button type="submit">Save</button>
				</CommandPaletteFooter>
			</form>
		);
	}
	palette.registerPage("form", { title: "Add project", component: Form });
	render(() => (
		<CommandPalette
			palette={palette}
			open={open()}
			onOpenChange={setOpen}
			title="Commands"
		/>
	));
	await expectFocus(await screen.findByRole("combobox"));
	await userEvent.keyboard("{Enter}");
	await expectFocus(await screen.findByLabelText("Name"));
	expect(screen.queryByRole("combobox")).toBeNull();
	expect(screen.getByRole("dialog", { name: "Add project" })).toHaveTextContent("Back");
	await userEvent.keyboard("{Enter}");
	await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
	await waitFor(() => expect(palette.page()).toBe("home"));
});
