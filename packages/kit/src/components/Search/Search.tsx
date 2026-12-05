import "@codeui/styles/theme.css";
import "@codeui/styles/search.css";
import * as styles from "@codeui/styles/search";
import { comboboxStyleProps } from "@codeui/styles/combobox";
import * as K from "@kobalte/core/search";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { Show, omit } from "solid-js";
import type { JSX, ValidComponent } from "@solidjs/web";
import { Spinner } from "../../components/Spinner/Spinner";
import { SvgIcon, type SvgIconProps } from "../../icons/SvgIcon";
import * as P from "../../parts/combobox";
import { mergeClasses } from "../../utils/css";
import { createPopMotion, PopMotionContext } from "../../utils/pop-motion";

export type SearchSize = NonNullable<P.ComboboxVariants>["size"];
export type SearchPart =
	| "root"
	| "label"
	| "control"
	| "input"
	| "indicator"
	| "content"
	| "listbox"
	| "item"
	| "itemLabel"
	| "itemDescription"
	| "noResult"
	| "description"
	| "errorMessage";
export type SearchClasses = Partial<Record<SearchPart, string>>;

export type SearchRootProps<
	Option,
	OptGroup = never,
	T extends ValidComponent = "div",
> = PolymorphicProps<T, K.SearchRootProps<Option, OptGroup, T>> & {
	size?: SearchSize;
	class?: string;
};
/**
 * Kobalte's search: a combobox whose options come from outside, usually from
 * `onInputChange`. The kit's combobox parts render its control, popover and rows.
 */
function Root<Option, OptGroup = never, T extends ValidComponent = "div">(
	props: SearchRootProps<Option, OptGroup, T>,
) {
	const local = props as SearchRootProps<Option, OptGroup, "div">;
	const others = omit(local, "class", "size", "forceMount", "onOpenChange");
	const motion = createPopMotion(local);
	const size = () => local.size ?? comboboxStyleProps()["data-size"];
	return (
		<PopMotionContext value={motion.setTarget}>
			<K.Root<Option, OptGroup>
				{...(others as K.SearchRootProps<Option, OptGroup>)}
				forceMount={motion.forceMount()}
				onOpenChange={motion.onOpenChange}
				data-cui="search"
				data-size={size()}
				class={mergeClasses(P.comboboxStyles.root(), styles.root, local.class)}
			/>
		</PopMotionContext>
	);
}

export type SearchControlProps<Option, T extends ValidComponent = "div"> = P.ControlProps<
	Option,
	T
>;
/** The field. Put `Indicator` and `Input` inside it. */
function Control<Option, T extends ValidComponent = "div">(
	props: PolymorphicProps<T, SearchControlProps<Option, T>>,
) {
	const local = props as PolymorphicProps<"div", SearchControlProps<Option>>;
	return (
		<P.Control<Option>
			{...local}
			data-cui="search-control"
			class={mergeClasses(styles.control, local.class)}
		/>
	);
}

function SearchIcon(props: SvgIconProps) {
	return (
		<SvgIcon
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
			{...props}
		>
			<circle cx="11" cy="11" r="8" />
			<path d="m21 21-4.3-4.3" />
		</SvgIcon>
	);
}

export type SearchIndicatorProps<T extends ValidComponent = "span"> = PolymorphicProps<
	T,
	K.SearchIndicatorProps<T>
>;
/** The leading magnifier. It turns into a spinner while debounced suggestions load. */
function Indicator<T extends ValidComponent = "span">(props: SearchIndicatorProps<T>) {
	const local = props as SearchIndicatorProps<"span">;
	const others = omit(local, "class", "children", "loadingComponent");
	return (
		<K.Indicator
			{...others}
			loadingComponent={local.loadingComponent ?? <Spinner size="sm" />}
			data-cui="search-indicator"
			class={mergeClasses(styles.indicator, local.class)}
		>
			{local.children ?? <SearchIcon />}
		</K.Indicator>
	);
}

export type SearchNoResultProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.SearchNoResultProps<T>
>;
/** Shown inside the content while there are no options. */
function NoResult<T extends ValidComponent = "div">(props: SearchNoResultProps<T>) {
	return (
		<K.NoResult<T>
			{...props}
			data-cui="search-no-result"
			class={mergeClasses(styles.noResult, props.class)}
		/>
	);
}

export type SearchProps<Option, OptGroup = never> = Omit<
	K.SearchRootProps<Option, OptGroup>,
	"itemComponent"
> &
	Pick<FieldLike, "label" | "description" | "errorMessage"> & {
		/** Renders one row. Defaults to the option's text value. */
		itemComponent?: K.SearchRootOptions<Option, OptGroup>["itemComponent"];
		placeholder?: string;
		/** Shown in the popover when `options` is empty. */
		noResult?: JSX.Element;
		size?: SearchSize;
		class?: string;
		classes?: SearchClasses;
		"aria-label"?: string;
	};
type FieldLike = {
	label?: JSX.Element;
	description?: JSX.Element;
	errorMessage?: JSX.Element;
};

/** A search field whose suggestions come from `onInputChange`. Kobalte does not filter them. */
function SearchComposite<Option, OptGroup = never>(props: SearchProps<Option, OptGroup>) {
	const others = omit(
		props,
		"label",
		"description",
		"errorMessage",
		"placeholder",
		"noResult",
		"itemComponent",
		"class",
		"classes",
		"aria-label",
	);
	const classes = (part: SearchPart) => props.classes?.[part];
	return (
		<Root<Option, OptGroup>
			{...(others as SearchRootProps<Option, OptGroup>)}
			class={mergeClasses(classes("root"), props.class)}
			itemComponent={
				props.itemComponent ??
				(item => (
					<P.Item item={item.item} class={classes("item")}>
						<P.ItemLabel class={classes("itemLabel")}>{item.item.textValue}</P.ItemLabel>
					</P.Item>
				))
			}
		>
			<Show when={props.label}>
				{label => <P.Label class={classes("label")}>{label()}</P.Label>}
			</Show>
			<Control class={classes("control")}>
				<Indicator class={classes("indicator")} />
				<P.Input
					placeholder={props.placeholder}
					aria-label={props["aria-label"]}
					class={classes("input")}
				/>
			</Control>
			<Show when={props.description}>
				{description => (
					<P.Description class={classes("description")}>{description()}</P.Description>
				)}
			</Show>
			<Show when={props.errorMessage}>
				{message => (
					<P.ErrorMessage class={classes("errorMessage")}>
						{message() as JSX.Element}
					</P.ErrorMessage>
				)}
			</Show>
			<P.Portal>
				<P.Content class={classes("content")}>
					<Show when={props.noResult}>
						{noResult => <NoResult class={classes("noResult")}>{noResult()}</NoResult>}
					</Show>
					<P.Listbox class={classes("listbox")} />
				</P.Content>
			</P.Portal>
		</Root>
	);
}

export const Search = Object.assign(SearchComposite, {
	Root,
	Label: P.Label,
	Control,
	Indicator,
	Input: P.Input,
	Portal: P.Portal,
	Content: P.Content,
	Arrow: P.Arrow,
	Listbox: P.Listbox,
	Section: P.Section,
	Item: P.Item,
	ItemLabel: P.ItemLabel,
	ItemDescription: P.ItemDescription,
	HiddenSelect: P.HiddenSelect,
	NoResult,
	Description: P.Description,
	ErrorMessage: P.ErrorMessage,
});
