import { HydratablePortal } from "../utils/hydratable-portal";
import "@codeui/styles/theme.css";
import "@codeui/styles/commandmenu.css";
import * as K from "@kobalte/core/combobox";
import {
	Dialog as KDialog,
	useDialogContext,
	type DialogContentProps as KDialogContentProps,
	type DialogOverlayProps as KDialogOverlayProps,
	type DialogPortalProps as KDialogPortalProps,
	type DialogRootProps as KDialogRootProps,
	type DialogTitleProps as KDialogTitleProps,
	type DialogTriggerProps as KDialogTriggerProps,
} from "@kobalte/core/dialog";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { callHandler } from "@kobalte/utils";
import { createEffect, onCleanup, onSettled, type ParentProps, Show, omit } from "solid-js";
import { type ComponentProps, type JSX, type ValidComponent } from "@solidjs/web";
import * as styles from "../components/CommandMenu/CommandMenu.css";
import { mergeClasses } from "../utils/css";
import { allowEscapeToBubble } from "../utils/escape";
import * as Dialog from "./dialog";

import { commandMenuParts, type CommandMenuPart, type CommandMenuClasses, type CommandMenuStyles, commandMenuStyles } from "@codeui/styles/commandmenu";
export { commandMenuParts, type CommandMenuPart, type CommandMenuClasses, type CommandMenuStyles, commandMenuStyles } from "@codeui/styles/commandmenu";
function partAttributes(part: CommandMenuPart, local: { class?: JSX.ClassValue }) {
	return {
		"data-cui": commandMenuParts[part],
		get class() {
			return mergeClasses(commandMenuStyles[part](), local.class);
		},
	};
}

export type RootProps = KDialogRootProps;
export function Root(props: RootProps) {
	return <KDialog {...props} />;
}

export type PortalProps = KDialogPortalProps;
export function Portal(props: PortalProps) {
	const context = useDialogContext();
	return <Show when={context.contentPresent() || context.overlayPresent()}><HydratablePortal {...props} /></Show>;
}

export type TriggerProps<T extends ValidComponent = "button"> = KDialogTriggerProps<T>;
export function Trigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, TriggerProps<T>>,
) {
	const local = props as PolymorphicProps<"button", TriggerProps>;
	const others = omit(local, "class");
	return <Dialog.Trigger {...others} {...partAttributes("trigger", local)} />;
}

export type OverlayProps<T extends ValidComponent = "div"> = KDialogOverlayProps<T>;
export function Overlay<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, OverlayProps<T>>,
) {
	const local = props as PolymorphicProps<"div", OverlayProps>;
	const others = omit(local, "class");
	return <Dialog.Overlay {...others} {...partAttributes("overlay", local)} />;
}

type EngineKeys =
	| "options"
	| "optionValue"
	| "optionTextValue"
	| "optionLabel"
	| "optionDisabled"
	| "optionGroupChildren"
	| "itemComponent"
	| "sectionComponent"
	| "defaultFilter"
	| "onInputChange"
	| "translations"
	| "virtualized"
	| "keyboardDelegate";

/**
 * The combobox engine that drives the search field and the inline list. The
 * list is always shown, so the engine has no open state or popup of its own.
 */
export type EngineProps<Option, OptGroup = never> = Pick<
	K.ComboboxRootOptions<Option, OptGroup>,
	EngineKeys
> & {
	restoreFocusKey?: () => string | undefined;
	/**
	 * Called with the option under the highlight each time it changes, from the
	 * keyboard or the pointer, and with `undefined` when nothing is highlighted.
	 */
	onHighlightChange?: (option: Option | undefined) => void;
	/** Called when Enter or a click picks an option. */
	onSelect?: (option: Option) => void;
};

const engineKeys = [
	"restoreFocusKey",
	"options",
	"optionValue",
	"optionTextValue",
	"optionLabel",
	"optionDisabled",
	"optionGroupChildren",
	"itemComponent",
	"sectionComponent",
	"defaultFilter",
	"onInputChange",
	"translations",
	"virtualized",
	"keyboardDelegate",
	"onHighlightChange",
	"onSelect",
] as const;

export type ContentProps<Option, OptGroup = never> = Omit<
	KDialogContentProps,
	"children"
> &
	EngineProps<Option, OptGroup> & { class?: string; children?: JSX.Element };

function Passthrough(props: ParentProps) {
	return <>{props.children}</>;
}

function HighlightAdapter<Option>(props: {
	restoreFocusKey?: () => string | undefined;
	onHighlightChange?: (option: Option | undefined) => void;
}) {
	const context = K.useComboboxContext();
	const manager = () => context.listState().selectionManager();
	let reported: Option | undefined;
	const report = (option: Option | undefined) => {
		if (option === reported) return;
		reported = option;
		props.onHighlightChange?.(option);
	};
	createEffect(() => {
		const key = manager().focusedKey();
		const node = key == null ? undefined : context.listState().collection().getItem(key);
		return node?.type === "item" ? (node.rawValue as Option) : undefined;
	}, report);
	const restore = () => {
		const key = props.restoreFocusKey?.();
		const selection = manager();
		selection.setFocused(true);
		const enabled =
			key != null &&
			context.listState().collection().getItem(key)?.type === "item" &&
			!selection.isDisabled(key);
		selection.setFocusedKey(enabled ? key : context.keyboardDelegate().getFirstKey?.());
	};
	onSettled(restore);
	createEffect(
		() => [context.inputValue(), props.restoreFocusKey && context.listState().collection()],
		// The engine clears the highlight right after the query changes.
		() => queueMicrotask(restore),
		{ defer: true },
	);
	onCleanup(() => report(undefined));
	return null;
}

/**
 * The dialog panel. It hosts the combobox engine, so the search field and
 * the list inside share one highlight. The highlight starts on the first
 * enabled option and moves back to it whenever the query changes.
 */
export function Content<Option, OptGroup = never>(props: ContentProps<Option, OptGroup>) {
	const others = omit(props, ...engineKeys, "children");
	return (
		<Panel {...others}>
			<Engine<Option, OptGroup> {...props} />
		</Panel>
	);
}

export function Panel(props: Omit<ContentProps<unknown>, keyof EngineProps<unknown>>) {
	const others = omit(props, "class");
	return <Dialog.Content {...others} {...partAttributes("content", props)} />;
}

export function Engine<Option, OptGroup = never>(
	engine: ParentProps<EngineProps<Option, OptGroup>>,
) {
	return (
		<K.Root<Option, OptGroup, typeof Passthrough>
			as={Passthrough}
			options={engine.options}
			optionValue={engine.optionValue}
			optionTextValue={engine.optionTextValue}
			optionLabel={engine.optionLabel}
			optionDisabled={engine.optionDisabled}
			optionGroupChildren={engine.optionGroupChildren}
			itemComponent={engine.itemComponent}
			sectionComponent={engine.sectionComponent}
			defaultFilter={engine.defaultFilter}
			{...(engine.translations ? { translations: engine.translations } : {})}
			virtualized={engine.virtualized}
			keyboardDelegate={engine.keyboardDelegate}
			open
			value={null}
			closeOnSelection={false}
			noResetInputOnBlur
			allowsEmptyCollection
			shouldFocusWrap
			onInputChange={engine.onInputChange}
			onChange={option => {
				if (option != null) engine.onSelect?.(option);
			}}
		>
			<HighlightAdapter<Option>
				restoreFocusKey={engine.restoreFocusKey}
				onHighlightChange={engine.onHighlightChange}
			/>
			{engine.children}
		</K.Root>
	);
}

export type TitleProps<T extends ValidComponent = "h2"> = KDialogTitleProps<T>;
export function Title<T extends ValidComponent = "h2">(
	props: PolymorphicProps<T, TitleProps<T>>,
) {
	const local = props as PolymorphicProps<"h2", TitleProps>;
	const others = omit(local, "class");
	return <Dialog.Title {...others} {...partAttributes("title", local)} />;
}

export type SearchProps = ComponentProps<"div">;
/** The field around the search input, its icon and the key hint. */
export function Search(props: SearchProps) {
	const others = omit(props, "class");
	return <div {...others} {...partAttributes("search", props)} />;
}

export type SearchInputProps<T extends ValidComponent = "input"> =
	K.ComboboxInputProps<T>;
export function SearchInput<T extends ValidComponent = "input">(
	props: PolymorphicProps<T, SearchInputProps<T>>,
) {
	const local = props as PolymorphicProps<"input", SearchInputProps>;
	const others = omit(local, "class", "onKeyDown");
	return (
		<K.Input
			autocomplete="off"
			spellcheck={false}
			{...others}
			{...partAttributes("searchInput", local)}
			onKeyDown={event => {
				callHandler(event, local.onKeyDown);
				// The list is always open, so Escape belongs to the dialog.
				allowEscapeToBubble(event);
			}}
		/>
	);
}

export type HintProps = ComponentProps<"span">;
/** Key hints such as "↑↓ preview · ↵ apply · esc cancel". Hidden on phones. */
export function Hint(props: HintProps) {
	const others = omit(props, "class");
	return <span aria-hidden="true" {...others} {...partAttributes("hint", props)} />;
}

export type ListboxProps<
	Option = unknown,
	OptGroup = never,
	T extends ValidComponent = "ul",
> = K.ComboboxListboxProps<Option, OptGroup, T>;
export function Listbox<
	Option = unknown,
	OptGroup = never,
	T extends ValidComponent = "ul",
>(props: PolymorphicProps<T, ListboxProps<Option, OptGroup, T>>) {
	const local = props as PolymorphicProps<"ul", ListboxProps<Option, OptGroup>>;
	const others = omit(local, "class");
	return (
		<K.Listbox<Option, OptGroup> {...others} {...partAttributes("listbox", local)} />
	);
}

export type GroupProps<T extends ValidComponent = "li"> = K.ComboboxSectionProps<T>;
/** The heading row that starts a group of options. */
export function Group<T extends ValidComponent = "li">(
	props: PolymorphicProps<T, GroupProps<T>>,
) {
	const local = props as PolymorphicProps<"li", GroupProps>;
	const others = omit(local, "class");
	return <K.Section {...others} {...partAttributes("group", local)} />;
}

export type GroupLabelProps = ComponentProps<"span">;
export function GroupLabel(props: GroupLabelProps) {
	const others = omit(props, "class");
	return <span {...others} {...partAttributes("groupLabel", props)} />;
}

export type ItemProps<T extends ValidComponent = "li"> = K.ComboboxItemProps<T>;
export function Item<T extends ValidComponent = "li">(
	props: PolymorphicProps<T, ItemProps<T>>,
) {
	const local = props as PolymorphicProps<"li", ItemProps>;
	const others = omit(local, "class");
	return <K.Item {...others} {...partAttributes("item", local)} />;
}

export type LeadingProps = ComponentProps<"span">;
/** A fixed box before the label, so labels line up with or without a visual. */
export function Leading(props: LeadingProps) {
	const others = omit(props, "class");
	return <span aria-hidden="true" {...others} {...partAttributes("leading", props)} />;
}

export type ItemLabelProps<T extends ValidComponent = "div"> =
	K.ComboboxItemLabelProps<T>;
export function ItemLabel<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, ItemLabelProps<T>>,
) {
	const local = props as PolymorphicProps<"div", ItemLabelProps>;
	const others = omit(local, "class");
	return <K.ItemLabel {...others} {...partAttributes("itemLabel", local)} />;
}

export type ItemDescriptionProps<T extends ValidComponent = "div"> =
	K.ComboboxItemDescriptionProps<T>;
export function ItemDescription<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, ItemDescriptionProps<T>>,
) {
	const local = props as PolymorphicProps<"div", ItemDescriptionProps>;
	const others = omit(local, "class");
	return <K.ItemDescription {...others} {...partAttributes("itemDescription", local)} />;
}

export type ItemIndicatorProps<T extends ValidComponent = "div"> =
	K.ComboboxItemIndicatorProps<T>;
/** Pass `forceMount` to mark an option as current; the menu never keeps a selection. */
export function ItemIndicator<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, ItemIndicatorProps<T>>,
) {
	const local = props as PolymorphicProps<"div", ItemIndicatorProps>;
	const others = omit(local, "class");
	return <K.ItemIndicator {...others} {...partAttributes("itemIndicator", local)} />;
}

export type ShortcutProps = ComponentProps<"span">;
export function Shortcut(props: ShortcutProps) {
	const others = omit(props, "class");
	return <span {...others} {...partAttributes("shortcut", props)} />;
}

export type PreviewProps = ComponentProps<"div">;
export function Preview(props: PreviewProps) {
	const others = omit(props, "class");
	return <div {...others} {...partAttributes("preview", props)} />;
}

export type FooterProps = ComponentProps<"div">;
export function Footer(props: FooterProps) {
	const others = omit(props, "class");
	return <div {...others} {...partAttributes("footer", props)} />;
}

export type EmptyProps = ComponentProps<"div">;
/** Rendered only while no option matches the query. */
export function Empty(props: EmptyProps) {
	const others = omit(props, "class");
	const context = K.useComboboxContext();
	return (
		<Show when={context.listState().collection().getSize() === 0}>
			<div role="status" {...others} {...partAttributes("empty", props)} />
		</Show>
	);
}

export { useComboboxContext as useCommandMenuContext } from "@kobalte/core/combobox";

export const CommandMenuParts = {
	Root,
	Trigger,
	Portal,
	Overlay,
	Content,
	Title,
	Search,
	SearchInput,
	Hint,
	Listbox,
	Group,
	GroupLabel,
	Item,
	Leading,
	ItemLabel,
	ItemDescription,
	ItemIndicator,
	Shortcut,
	Empty,
	Footer,
	Preview,
};
