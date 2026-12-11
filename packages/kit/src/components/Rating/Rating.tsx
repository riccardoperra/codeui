import "@codeui/styles/theme.css";
import "@codeui/styles/rating.css";
import * as styles from "@codeui/styles/rating";
import * as K from "@kobalte/core/rating";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { Repeat, Show, omit } from "solid-js";
import type { JSX, ValidComponent } from "@solidjs/web";
import type { FieldContent } from "../../components/Field/createBaseFieldProps";
import { errorMessage } from "../../components/Field/FieldError/FieldError.css";
import { label as labelClass } from "../../components/Field/FieldLabel/FieldLabel.css";
import { description as descriptionClass } from "../../components/Field/FieldMessage/FieldMessage.css";
import { SvgIcon, type SvgIconProps } from "../../icons/SvgIcon";
import { mergeClasses } from "../../utils/css";

export type RatingPart =
	| "root"
	| "label"
	| "control"
	| "item"
	| "itemControl"
	| "description"
	| "errorMessage";
export type RatingClasses = Partial<Record<RatingPart, string>>;

export type RatingRootProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.RatingRootProps<T>
>;
function Root<T extends ValidComponent = "div">(props: RatingRootProps<T>) {
	return (
		<K.Root<T>
			{...props}
			data-cui="rating"
			data-field-size="sm"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}

export type RatingLabelProps<T extends ValidComponent = "span"> = PolymorphicProps<
	T,
	K.RatingLabelProps<T>
>;
function Label<T extends ValidComponent = "span">(props: RatingLabelProps<T>) {
	return (
		<K.Label<T>
			{...props}
			data-cui="rating-label"
			class={mergeClasses(labelClass, props.class)}
		/>
	);
}

export type RatingControlProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.RatingControlProps<T>
>;
/** Holds the items in a row. */
function Control<T extends ValidComponent = "div">(props: RatingControlProps<T>) {
	return (
		<K.Control<T>
			{...props}
			data-cui="rating-control"
			class={mergeClasses(styles.control, props.class)}
		/>
	);
}

export type RatingItemProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.RatingItemProps<T>
>;
/** One radio. Its value is its position in the control, from 1. */
function Item<T extends ValidComponent = "div">(props: RatingItemProps<T>) {
	return (
		<K.Item<T>
			{...props}
			data-cui="rating-item"
			class={mergeClasses(styles.item, props.class)}
		/>
	);
}

function StarIcon(props: SvgIconProps) {
	return (
		<SvgIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true" {...props}>
			<path d="M11.48 3.5a.56.56 0 0 1 1.04 0l2.12 5.11a.56.56 0 0 0 .48.35l5.52.44c.5.04.7.66.32.99l-4.2 3.6a.56.56 0 0 0-.18.56l1.28 5.38a.56.56 0 0 1-.84.61l-4.73-2.89a.56.56 0 0 0-.58 0l-4.73 2.89a.56.56 0 0 1-.84-.61l1.28-5.38a.56.56 0 0 0-.18-.56l-4.2-3.6a.56.56 0 0 1 .32-.99l5.52-.44a.56.56 0 0 0 .48-.35z" />
		</SvgIcon>
	);
}

export type RatingItemControlProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.RatingItemControlProps<T>
>;
/**
 * The drawn mark. Without children it stacks a track star and a brand star
 * that the item's `data-highlighted` and `data-half` reveal.
 */
function ItemControl<T extends ValidComponent = "div">(props: RatingItemControlProps<T>) {
	const local = props as RatingItemControlProps<"div">;
	const others = omit(local, "class", "children");
	return (
		<K.ItemControl
			{...others}
			data-cui="rating-item-control"
			class={mergeClasses(styles.itemControl, local.class)}
		>
			{local.children ?? (
				<>
					<StarIcon class={styles.icon} />
					<StarIcon fill="currentColor" class={mergeClasses(styles.icon, styles.iconFill)} />
				</>
			)}
		</K.ItemControl>
	);
}

export type RatingItemLabelProps<T extends ValidComponent = "label"> = PolymorphicProps<
	T,
	K.RatingItemLabelProps<T>
>;
/** The item's accessible name. Kobalte hides it visually. */
function ItemLabel<T extends ValidComponent = "label">(props: RatingItemLabelProps<T>) {
	return <K.ItemLabel<T> {...props} data-cui="rating-item-label" />;
}

export type RatingItemDescriptionProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.RatingItemDescriptionProps<T>>;
function ItemDescription<T extends ValidComponent = "div">(
	props: RatingItemDescriptionProps<T>,
) {
	return <K.ItemDescription<T> {...props} data-cui="rating-item-description" />;
}

export type RatingHiddenInputProps = K.RatingHiddenInputProps;
function HiddenInput(props: RatingHiddenInputProps) {
	return <K.HiddenInput {...props} />;
}

export type RatingDescriptionProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.RatingDescriptionProps
>;
function Description<T extends ValidComponent = "div">(props: RatingDescriptionProps<T>) {
	return (
		<K.Description<T>
			{...props}
			data-cui="rating-description"
			class={mergeClasses(descriptionClass, props.class)}
		/>
	);
}

export type RatingErrorMessageProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.RatingErrorMessageProps
>;
function ErrorMessage<T extends ValidComponent = "div">(
	props: RatingErrorMessageProps<T>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="rating-error-message"
			class={mergeClasses(errorMessage, props.class)}
		/>
	);
}

export type RatingProps = K.RatingRootOptions &
	FieldContent & {
		/** Number of items. Defaults to 5. */
		count?: number;
		/** Accessible name of the item with this value. Defaults to "1 star", "2 stars", … */
		itemLabel?: (value: number) => string;
		class?: string;
		classes?: RatingClasses;
		"aria-label"?: string;
	};

const defaultItemLabel = (value: number) => `${value} ${value === 1 ? "star" : "stars"}`;

/** A row of stars that sets a number from 1 to `count`. */
function RatingComposite(props: RatingProps) {
	const others = omit(
		props,
		"label",
		"description",
		"errorMessage",
		"count",
		"itemLabel",
		"class",
		"classes",
	);
	return (
		<Root
			{...(others as RatingRootProps)}
			class={mergeClasses(props.classes?.root, props.class)}
		>
			<Show when={props.label}>
				{label => <Label class={props.classes?.label}>{label()}</Label>}
			</Show>
			<Control class={props.classes?.control}>
				<Repeat count={props.count ?? 5}>
					{index => (
						<Item class={props.classes?.item}>
							<ItemControl class={props.classes?.itemControl} />
							<ItemLabel>{(props.itemLabel ?? defaultItemLabel)(index + 1)}</ItemLabel>
						</Item>
					)}
				</Repeat>
			</Control>
			<Show when={props.name}>
				<HiddenInput />
			</Show>
			<Show when={props.description}>
				{description => (
					<Description class={props.classes?.description}>{description()}</Description>
				)}
			</Show>
			<Show when={props.errorMessage}>
				{message => (
					<ErrorMessage class={props.classes?.errorMessage}>
						{message() as JSX.Element}
					</ErrorMessage>
				)}
			</Show>
		</Root>
	);
}

export const Rating = Object.assign(RatingComposite, {
	Root,
	Label,
	Control,
	Item,
	ItemControl,
	ItemLabel,
	ItemDescription,
	HiddenInput,
	Description,
	ErrorMessage,
});
