import type { DialogContentProps } from "@kobalte/core/dialog";
import {
	createContext,
	createEffect,
	createMemo,
	createSignal,
	createUniqueId,
	For,
	omit,
	Show,
	untrack,
	useContext,
} from "solid-js";
import { type JSX } from "@solidjs/web";
import { Button } from "../Button/Button";
import { Kbd } from "../Kbd/Kbd";
import {
	filterCommandItems,
	groupCommandItems,
	type CommandEntry,
	type CommandGroup,
	type CommandPaletteState,
} from "./createCommandPalette";
import { NextIcon } from "../../icons/NextIcon";
import { CheckIcon } from "../../icons/CheckIcon";
import * as Popover from "../../parts/popover";
import * as P from "../../parts/command-menu";
import { mergeClasses } from "../../utils/css";

export { filterCommandItems } from "./createCommandPalette";

export type CommandItem = CommandEntry & {
	label: JSX.Element;
	description?: JSX.Element;
	/** A visual before the label, such as an icon or a theme swatch. */
	leading?: JSX.Element;
	shortcut?: JSX.Element;
	/** Marks the item that matches the current value with a check. */
	current?: boolean;
};

export type CommandMenuProps<T extends CommandItem> = {
	class?: string;
	classes?: P.CommandMenuClasses;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	items: readonly T[];
	/** The accessible name of the dialog, the search field and the list. Not shown. */
	title: JSX.Element;
	/** Defaults to bottom on desktop and top on phones. */
	placement?: "top" | "center" | "bottom";
	/** Two lines place the description below the label. */
	descriptionLines?: 1 | 2;
	/** Show details for the highlighted command alongside the results. */
	renderPreview?: (item: T) => JSX.Element;
	placeholder?: string;
	/** Key hints shown at the end of the search field, such as "↑↓ preview · ↵ apply · esc cancel". */
	hint?: JSX.Element;
	query?: string;
	onQueryChange?: (query: string) => void;
	/** Replaces the default filter, which matches every word of the query. */
	filter?: (items: readonly T[], query: string) => readonly T[];
	/** The highlighted item, from the arrows or the pointer. Use it to preview. */
	onHighlightChange?: (item: T | undefined) => void;
	/** Enter or a click. Runs after the menu closes. */
	onSelect: (item: T) => void;
	/** Runs first on every close, before `onOpenChange`. Use it to end a preview. */
	onBeforeClose?: () => void;
	/** Escape, a click outside or a programmatic close without a selection. */
	onCancel?: () => void;
	onCloseAutoFocus?: DialogContentProps["onCloseAutoFocus"];
	emptyContent?: JSX.Element;
	/** Portal target. Defaults to the document body. */
	mount?: HTMLElement;
};

export type CommandPaletteProps<T extends CommandItem, Page = string> = Omit<
	CommandMenuProps<T>,
	| "items"
	| "query"
	| "onQueryChange"
	| "filter"
	| "open"
	| "onOpenChange"
	| "title"
	| "onSelect"
> &
	(
		| { open: boolean; onOpenChange: (open: boolean) => void }
		| { open?: undefined; onOpenChange?: undefined }
	) & {
		title?: JSX.Element;
		onSelect?: (item: T) => void;
		palette: CommandPaletteState<T, Page>;
		backLabel?: string;
		pageLabel?: (page: Page) => string;
		header?: JSX.Element;
		/** Replaces the default list footer. Pass null to hide it. */
		footer?: JSX.Element;
		/** Replaces the search and results, for example with a form. */
		body?: JSX.Element;
		renderItem?: (item: T) => JSX.Element;
		renderGroup?: (group: CommandGroup<T>) => JSX.Element;
	};

const PaletteContext = createContext<{
	controller: unknown;
	canGoBack: () => boolean;
	footerClass: () => string | undefined;
}>();

/** The nearest palette controller and a close action that respects controlled open state. */
export function useCommandPalette<T extends CommandItem = CommandItem, Page = string>() {
	const context = useContext(PaletteContext);
	if (!context) throw new Error("[codeui] useCommandPalette requires a CommandPalette");
	return context.controller as CommandPaletteState<T, Page> & { close: () => void };
}

/** Place inside a custom page or form to keep actions beside the Escape hint. */
export function CommandPaletteFooter(props: {
	children?: JSX.Element;
	navigation?: boolean;
}) {
	const palette = useContext(PaletteContext);
	if (!palette)
		throw new Error("[codeui] CommandPaletteFooter requires a CommandPalette");
	return (
		<P.Footer class={palette.footerClass()}>
			<Show when={props.navigation}>
				<span>
					<Kbd size="md">↑</Kbd> <Kbd size="md">↓</Kbd> Navigate
				</span>
				<span>
					<Kbd size="md">Enter</Kbd> Select
				</span>
			</Show>
			<span>
				<Kbd size="md">Esc</Kbd> {palette.canGoBack() ? "Back" : "Close"}
			</span>
			<Show when={props.children}>
				{controls => <div class="cui-commandmenu-actions">{controls()}</div>}
			</Show>
		</P.Footer>
	);
}

export function CommandPalette<T extends CommandItem, Page = string>(
	props: CommandPaletteProps<T, Page>,
) {
	const palette = props.palette;
	const active = palette.currentPage;
	const setOpen = (next: boolean) => (props.onOpenChange ?? palette.setOpen)(next);
	const controller = {
		...palette,
		isOpen: () => props.open ?? palette.isOpen(),
		setOpen,
		close: () => setOpen(false),
	};
	const pageLabel = (page: Page) => palette.getPage(page)?.title ?? String(page);
	return (
		<PaletteContext
			value={{
				controller,
				canGoBack: palette.canGoBack,
				footerClass: () => props.classes?.footer,
			}}
		>
			<Menu
				{...props}
				open={controller.isOpen()}
				onOpenChange={setOpen}
				title={active()?.title ?? props.title ?? "Commands"}
				pageLabel={props.pageLabel ?? (active() ? pageLabel : undefined)}
				placeholder={active()?.placeholder ?? props.placeholder}
				items={palette.items()}
				query={palette.query()}
				emptyContent={
					active()?.search && active()?.component ? undefined : props.emptyContent
				}
				renderItem={active()?.renderItem ?? props.renderItem}
				onSelect={active()?.onSelect ?? props.onSelect}
			/>
		</PaletteContext>
	);
}

function PagePath<T extends CommandItem, Page>(
	props: Pick<
		CommandPaletteProps<T, Page>,
		"palette" | "pageLabel" | "backLabel" | "title"
	>,
) {
	const palette = props.palette;
	return (
		<div class="cui-commandmenu-path">
			<Show
				when={props.pageLabel}
				fallback={
					<>
						<Button size="sm" variant="secondary" ghost onClick={palette.back}>
							{props.backLabel ?? "Back"}
						</Button>
						<span aria-current="page">{props.title}</span>
					</>
				}
			>
				{label => (
					<For each={palette.path()}>
						{(entry, index) => {
							const distance = () => palette.path().length - 1 - index();
							return (
								<Show
									when={distance() > 0}
									fallback={<span aria-current="page">{label()(entry.page)}</span>}
								>
									<span>
										<Button
											size="sm"
											variant="secondary"
											ghost
											onClick={() => palette.popTo(index())}
										>
											{label()(entry.page)}
										</Button>
										<NextIcon aria-hidden="true" size="0.875rem" />
									</span>
								</Show>
							);
						}}
					</For>
				)}
			</Show>
		</div>
	);
}

function SearchIcon() {
	return (
		<svg
			width="16"
			height="16"
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<circle cx="7" cy="7" r="4.25" />
			<path d="m10.25 10.25 3.25 3.25" />
		</svg>
	);
}

function ControlledQuery(props: { value: string | undefined }) {
	const context = P.useCommandMenuContext();
	createEffect(
		() => ({ value: props.value, engineValue: context.inputValue() }),
		({ value, engineValue }) => {
			if (value !== undefined && value !== engineValue) context.setInputValue(value);
		},
	);
	return null;
}

/**
 * A searchable list of commands in a dialog, for a shortcut such as Cmd+K
 * that the app binds. Moving the highlight previews through
 * `onHighlightChange`; only Enter or a click calls `onSelect`. It opens and
 * closes without animation, focuses the search on open, gives focus back on
 * close and starts every open with an empty query.
 */
export function CommandMenu<T extends CommandItem>(props: CommandMenuProps<T>) {
	return <Menu {...props} />;
}

export type CommandDropdownProps<T extends CommandItem> = Pick<
	CommandMenuProps<T>,
	| "class"
	| "classes"
	| "items"
	| "onSelect"
	| "placeholder"
	| "emptyContent"
	| "filter"
	| "onHighlightChange"
	| "mount"
> & {
	/** A PopoverTrigger, optionally rendered as a Button. */
	trigger: JSX.Element;
	title: string;
	placement?: Popover.RootProps["placement"];
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

export function CommandDropdown<T extends CommandItem>(props: CommandDropdownProps<T>) {
	const [open, setOpen] = createSignal(false);
	const menu = omit(props, "trigger", "placement", "open", "onOpenChange");
	return (
		<Menu
			{...menu}
			dropdown={props}
			open={props.open ?? open()}
			onOpenChange={next => {
				setOpen(next);
				props.onOpenChange?.(next);
			}}
		/>
	);
}

function Menu<T extends CommandItem, Page>(
	props: Omit<CommandMenuProps<T>, "onSelect"> &
		Partial<Omit<CommandPaletteProps<T, Page>, "open" | "onOpenChange">> & {
			dropdown?: Pick<CommandDropdownProps<T>, "trigger" | "placement">;
		},
) {
	const palette = props.palette;
	const footer = createMemo(() => (props.open ? props.footer : undefined));
	const instance = createMemo(() => {
		if (!props.open || !palette) return;
		const definition = palette.currentPage();
		if (!definition?.component) return;
		// Two visits to the same component get separate owners and cleanup.
		return {
			frame: palette.path().at(-1),
			Component: definition.component,
			search: definition.search,
		};
	});
	const body = createMemo(() => {
		if (!props.open) return;
		if (palette?.currentPage()) {
			const page = instance();
			if (!page || page.search) return;
			return <page.Component />;
		}
		const content = props.body;
		return content === false ? undefined : content;
	});
	const listPath = () =>
		body() == null && props.pageLabel && palette && palette.path().length > 2;
	let input: HTMLInputElement | undefined;
	let list: HTMLUListElement | undefined;
	let custom: HTMLDivElement | undefined;
	const offsets = new WeakMap<object, number>();
	if (palette) {
		createEffect(
			palette.path,
			path => {
				queueMicrotask(() => {
					if (custom?.isConnected) {
						const target =
							custom.querySelector<HTMLElement>("[autofocus]") ??
							custom.querySelector<HTMLElement>(
								"input:enabled:not([type=hidden]), textarea:enabled, select:enabled, button:enabled",
							);
						(target ?? custom).focus({ preventScroll: true });
					} else if (input?.isConnected) {
						input.focus({ preventScroll: true });
						if (list) list.scrollTop = offsets.get(path.at(-1)!) ?? 0;
					}
				});
			},
			{ defer: true },
		);
	}
	const classes = (part: P.CommandMenuPart) => props.classes?.[part];
	const titleId = createUniqueId();
	const [ownQuery, setOwnQuery] = createSignal("");
	const query = () => props.query ?? ownQuery();
	const groups = createMemo(
		() =>
			palette?.groups() ??
			groupCommandItems((props.filter ?? filterCommandItems)(props.items, query())),
	);
	// Throw a duplicate id here, before the dialog opens around an error.
	if (!palette) untrack(groups);
	const hasLeading = createMemo(
		() =>
			new Set(
				groups().flatMap(group =>
					group.items.some(item => item.leading != null) ? group.items : [],
				),
			),
	);
	let closedByMenu = false;
	const [highlighted, setHighlighted] = createSignal<T>();
	const reportHighlight = (item: T | undefined) => {
		if (untrack(highlighted) === item) return;
		setHighlighted(() => item);
		if (item) palette?.highlight(item.id);
		props.onHighlightChange?.(item);
	};

	const end = (selected?: T) => {
		props.onBeforeClose?.();
		if (!selected) props.onCancel?.();
		palette?.reset();
		setOwnQuery("");
		if (!palette && props.query) props.onQueryChange?.("");
	};
	const close = (selected?: T) => {
		const select = props.onSelect;
		closedByMenu = true;
		end(selected);
		props.onOpenChange(false);
		if (selected) select?.(selected);
	};
	createEffect(
		() => props.open,
		open => {
			if (!open && !closedByMenu) end();
			closedByMenu = false;
		},
		{ defer: true },
	);

	const onOpenChange = (open: boolean) => (open ? props.onOpenChange(true) : close());
	function Surface(surface: { children?: JSX.Element }) {
		if (props.dropdown) {
			return (
				<Popover.Root
					open={props.open}
					onOpenChange={onOpenChange}
					placement={props.dropdown.placement ?? "bottom-start"}
				>
					{props.dropdown.trigger}
					<Popover.Portal mount={props.mount}>
						<Popover.Content
							class={mergeClasses(
								"cui-commandmenu-dropdown",
								props.class,
								classes("content"),
							)}
							aria-labelledby={titleId}
						>
							<span
								id={titleId}
								class={mergeClasses("cui-commandmenu-title", classes("title"))}
							>
								{props.title}
							</span>
							{surface.children}
						</Popover.Content>
					</Popover.Portal>
				</Popover.Root>
			);
		}
		return (
			<P.Root open={props.open} onOpenChange={onOpenChange}>
				<P.Portal mount={props.mount}>
					<P.Panel
						class={mergeClasses(
							props.class,
							classes("content"),
							props.placement && `cui-commandmenu-${props.placement}`,
							props.descriptionLines === 2 && "cui-commandmenu-multiline",
							listPath() && "cui-commandmenu-with-path",
							props.renderPreview && body() == null && "cui-commandmenu-split",
						)}
						aria-labelledby={titleId}
						onEscapeKeyDown={event => {
							if (palette?.canGoBack()) {
								event.preventDefault();
								palette.back();
							} else reportHighlight(undefined);
						}}
						onCloseAutoFocus={props.onCloseAutoFocus}
					>
						<P.Title id={titleId} class={classes("title")}>
							{props.title}
						</P.Title>
						{surface.children}
					</P.Panel>
				</P.Portal>
			</P.Root>
		);
	}

	return (
		<Surface>
			<P.Engine<T, CommandGroup<T>>
				options={body() == null ? groups() : []}
				optionValue="id"
				optionTextValue="textValue"
				optionDisabled="disabled"
				optionGroupChildren="items"
				defaultFilter={() => true}
				onInputChange={value => {
					if (palette) {
						if (value !== palette.query()) palette.setQuery(value);
						return;
					}
					setOwnQuery(value);
					props.onQueryChange?.(value);
				}}
				onHighlightChange={reportHighlight}
				restoreFocusKey={palette?.highlightedId}
				onSelect={item => (palette ? palette.select(item, close) : close(item))}
				sectionComponent={node => {
					const group = node.section.rawValue;
					const label =
						group.section && group.group && group.section !== group.group
							? `${group.section} / ${group.group}`
							: (group.group ?? group.section);
					if (!label && !props.renderGroup) return null;
					return (
						<P.Group class={classes("group")}>
							<P.GroupLabel class={classes("groupLabel")}>
								{props.renderGroup ? props.renderGroup(group) : label}
							</P.GroupLabel>
						</P.Group>
					);
				}}
				itemComponent={node => {
					const item = node.item.rawValue;
					if (props.renderItem)
						return (
							<P.Item
								item={node.item}
								class={classes("item")}
								aria-label={item.textValue}
							>
								{props.renderItem(item)}
							</P.Item>
						);
					return (
						<P.Item
							item={node.item}
							class={classes("item")}
							aria-current={item.current ? "true" : undefined}
						>
							<Show when={hasLeading().has(item)}>
								<P.Leading class={classes("leading")}>{item.leading}</P.Leading>
							</Show>
							<div class="cui-commandmenu-text">
								<P.ItemLabel class={classes("itemLabel")}>{item.label}</P.ItemLabel>
								<Show when={item.description}>
									<P.ItemDescription class={classes("itemDescription")}>
										{item.description}
									</P.ItemDescription>
								</Show>
							</div>
							<Show when={item.current}>
								<P.ItemIndicator forceMount class={classes("itemIndicator")}>
									<CheckIcon />
								</P.ItemIndicator>
							</Show>
							<Show when={item.shortcut}>
								<P.Shortcut class={classes("shortcut")}>{item.shortcut}</P.Shortcut>
							</Show>
							<Show when={palette?.pageFor(item) !== undefined}>
								<NextIcon
									class="cui-commandmenu-next"
									aria-hidden="true"
									size="1rem"
									style={{ color: "var(--cui-text-hint)" }}
								/>
							</Show>
						</P.Item>
					);
				}}
			>
				<ControlledQuery value={props.query} />
				<Show when={palette?.canGoBack() && (body() != null || listPath())}>
					<PagePath
						palette={palette!}
						pageLabel={props.pageLabel}
						backLabel={props.backLabel}
						title={props.title}
					/>
				</Show>
				<Show when={body() == null}>
					<P.Search class={classes("search")}>
						<Show when={palette?.canGoBack()} fallback={<SearchIcon />}>
							<Button
								class="cui-commandmenu-back"
								size="sm"
								variant="secondary"
								ghost
								onClick={() => palette!.back()}
							>
								<span class="cui-commandmenu-title">
									{props.backLabel ?? "Back"}
									<Show when={palette?.path().at(-2)}>
										{parent => <> {props.pageLabel?.(parent().page)}</>}
									</Show>
								</span>
								<svg
									width="16"
									height="16"
									viewBox="0 0 16 16"
									fill="none"
									stroke="currentColor"
									stroke-width="1.5"
									stroke-linecap="round"
									stroke-linejoin="round"
									aria-hidden="true"
								>
									<path d="M14 8H2m5-5L2 8l5 5" />
								</svg>
							</Button>
						</Show>
						<P.SearchInput
							ref={element => {
								input = element;
							}}
							aria-labelledby={titleId}
							placeholder={props.placeholder}
							onKeyDown={event => {
								if (
									event.key === "Backspace" &&
									!event.isComposing &&
									!event.repeat &&
									event.currentTarget.value === "" &&
									palette?.canGoBack()
								) {
									event.preventDefault();
									palette.back();
								}
							}}
							class={classes("searchInput")}
						/>
						<Show when={props.hint}>
							{hint => <P.Hint class={classes("hint")}>{hint()}</P.Hint>}
						</Show>
					</P.Search>
					{props.header}
					<Show when={instance()?.search && instance()} keyed>
						{page => <page.Component />}
					</Show>
					<div class="cui-commandmenu-results">
						<P.Listbox
							aria-labelledby={titleId}
							class={classes("listbox")}
							ref={element => {
								list = element;
							}}
							onScroll={event => {
								if (palette)
									offsets.set(palette.path().at(-1)!, event.currentTarget.scrollTop);
							}}
						/>
						<Show when={props.emptyContent}>
							{emptyContent => (
								<P.Empty class={classes("empty")}>{emptyContent()}</P.Empty>
							)}
						</Show>
						<Show when={props.renderPreview && highlighted()} keyed>
							{item => (
								<P.Preview class={classes("preview")}>
									{props.renderPreview?.(item)}
								</P.Preview>
							)}
						</Show>
					</div>
				</Show>
				<Show when={body() != null}>
					<div
						ref={element => {
							custom = element;
						}}
						tabindex={-1}
						class="cui-commandmenu-body"
					>
						{body()}
					</div>
				</Show>
				<Show
					when={palette && footer() === undefined && body() == null}
					fallback={footer()}
				>
					<CommandPaletteFooter navigation />
				</Show>
			</P.Engine>
		</Surface>
	);
}

export { CommandMenuParts, commandMenuStyles } from "../../parts/command-menu";
export type {
	CommandMenuClasses,
	CommandMenuPart,
	CommandMenuStyles,
} from "../../parts/command-menu";
