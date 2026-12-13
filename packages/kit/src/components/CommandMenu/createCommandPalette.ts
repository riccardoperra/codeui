import { createMemo, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";

export type CommandEntry = {
	/** Unique across all sources on the page. */
	id: string;
	textValue: string;
	/** Adjacent entries with the same group and section share a heading. */
	group?: string;
	section?: string;
	disabled?: boolean;
};

export type CommandPalettePage<T extends CommandEntry> = {
	title: string;
	placeholder?: string;
	/** A component owns the whole page by default. With search it renders above the list. */
	component?: () => JSX.Element;
	search?: boolean;
	items?: () => readonly T[];
	filter?: (items: readonly T[], query: string) => readonly T[];
	renderItem?: (item: T) => JSX.Element;
	onSelect?: (item: T) => void;
};

export type CommandPaletteOptions<T extends CommandEntry, Page> = {
	root: Page;
	items?: (page: Page) => readonly T[];
	pageFor?: (item: T) => Page | undefined;
	filter?: (items: readonly T[], query: string, page: Page) => readonly T[];
	/** Cap rendered results after filtering. */
	limit?: number;
};

function createFrame<Page>(page: Page) {
	const [query, setQuery] = createSignal("");
	const [highlightedId, highlight] = createSignal<string>();
	return { location: { page }, query, setQuery, highlightedId, highlight };
}

function commandText(item: CommandEntry & { description?: unknown }) {
	const description = typeof item.description === "string" ? item.description : "";
	return [item.textValue, item.group, item.section, description].join(" ").toLowerCase();
}

/** Keeps entries matching every word, in source order. */
export function filterCommandItems<T extends CommandEntry>(
	items: readonly T[],
	query: string,
) {
	return filterByText(items, query, commandText);
}

function filterByText<T>(
	items: readonly T[],
	query: string,
	textFor: (item: T, index: number) => string,
) {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	if (!words.length) return items;
	return items.filter((item, index) => {
		const text = textFor(item, index);
		return words.every(word => text.includes(word));
	});
}

export function createCommandPalette<
	T extends CommandEntry = CommandEntry & { label: JSX.Element },
	Page = string,
>(options: CommandPaletteOptions<T, Page>) {
	const root = () => createFrame(options.root);
	const [isOpen, setVisible] = createSignal(false);
	const [pages, setPages] = createSignal(new Map<Page, CommandPalettePage<T>>(), {
		ownedWrite: true,
	});
	const [stack, setStack] = createSignal([root()]);
	const [sources, setSources] = createSignal<Array<(page: Page) => readonly T[]>>([], {
		ownedWrite: true,
	});
	const frame = () => stack().at(-1)!;
	const path = createMemo(() => stack().map(entry => entry.location));
	const page = createMemo(() => frame().location.page);
	const query = createMemo(() => frame().query());
	const getPage = (key: Page) => pages().get(key);
	const currentPage = createMemo(() => getPage(page()));
	const entries = createMemo(() => {
		const items = [...(options.items?.(page()) ?? [])];
		for (const item of currentPage()?.items?.() ?? []) items.push(item);
		for (const source of sources()) for (const item of source(page())) items.push(item);
		const ids = new Set<string>();
		for (const item of items) {
			if (ids.has(item.id)) throw new Error(`[codeui] Duplicate command id "${item.id}"`);
			ids.add(item.id);
		}
		return items;
	});
	const index = createMemo(() => entries().map(commandText));
	const matches = createMemo(() => {
		const filter = currentPage()?.filter;
		if (filter) return filter(entries(), query());
		if (options.filter) return options.filter(entries(), query(), page());
		const texts = index();
		return filterByText(entries(), query(), (_, i) => texts[i]);
	});
	const items = createMemo(() =>
		options.limit == null ? matches() : matches().slice(0, Math.max(0, options.limit)),
	);
	const groups = createMemo(() => groupCommandItems(items()));
	function push(page: Page) {
		const next = createFrame(page);
		setStack(prev => [...prev, next]);
	}

	const pageFor = (item: T) => options.pageFor?.(item);
	return {
		isOpen,
		setOpen(open: boolean) {
			setVisible(open);
		},
		getPage,
		currentPage,
		page,
		path,
		query,
		items,
		groups,
		pageFor,
		count: () => matches().length,
		canGoBack: () => stack().length > 1,
		highlightedId: () => frame().highlightedId(),
		highlight(id: string | undefined) {
			frame().highlight(id);
		},
		setQuery(query: string) {
			frame().setQuery(query);
			frame().highlight(undefined);
		},
		push,
		replace(page: Page) {
			const next = createFrame(page);
			setStack(prev => [...prev.slice(0, -1), next]);
		},
		popTo(index: number) {
			setStack(prev =>
				Number.isInteger(index) && index >= 0 && index < prev.length - 1
					? prev.slice(0, index + 1)
					: prev,
			);
		},
		back() {
			setStack(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));
		},
		reset() {
			setStack([root()]);
		},
		select(item: T, run = currentPage()?.onSelect) {
			if (item.disabled) return;
			const destination = pageFor(item);
			if (destination === undefined) return run?.(item);
			frame().highlight(item.id);
			push(destination);
		},
		registerPage(key: Page, definition: CommandPalettePage<T>) {
			setPages(prev => {
				if (prev.has(key))
					throw new Error(`[codeui] Duplicate command page "${String(key)}"`);
				return new Map(prev).set(key, definition);
			});
			let disposed = false;
			return () => {
				if (disposed) return;
				disposed = true;
				setPages(prev => {
					const next = new Map(prev);
					next.delete(key);
					return next;
				});
				setStack(prev => {
					const index = prev.findIndex(entry => entry.location.page === key);
					if (index < 0) return prev;
					return index === 0 ? [root()] : prev.slice(0, index);
				});
			};
		},
		register(source: (page: Page) => readonly T[]) {
			const read = (page: Page) => source(page);
			setSources(prev => [...prev, read]);
			return () => {
				setSources(prev => prev.filter(entry => entry !== read));
			};
		},
	};
}

export type CommandPaletteState<T extends CommandEntry, Page = string> = ReturnType<
	typeof createCommandPalette<T, Page>
>;

export type CommandGroup<T extends CommandEntry> = {
	key: string;
	group?: string;
	section?: string;
	items: T[];
};

export function groupCommandItems<T extends CommandEntry>(items: readonly T[]) {
	const groups: CommandGroup<T>[] = [];
	const ids = new Set<string>();
	for (const item of items) {
		if (ids.has(item.id))
			throw new Error(`[codeui] CommandMenu item id "${item.id}" is not unique`);
		ids.add(item.id);
		const last = groups.at(-1);
		if (last && last.group === item.group && last.section === item.section) {
			last.items.push(item);
		} else {
			groups.push({
				key: `group:${groups.length}`,
				group: item.group,
				section: item.section,
				items: [item],
			});
		}
	}
	return groups;
}
