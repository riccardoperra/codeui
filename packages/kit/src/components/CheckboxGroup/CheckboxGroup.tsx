import "@codeui/styles/theme.css";
import "@codeui/styles/checkbox-group.css";
import * as styles from "@codeui/styles/checkbox-group";
import * as K from "@kobalte/core/checkbox-group";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { For, Show, omit } from "solid-js";
import type { ComponentProps, JSX, ValidComponent } from "@solidjs/web";
import { Checkbox, type CheckBoxProps } from "../../components/CheckBox/CheckBox";
import type { FieldContent } from "../../components/Field/createBaseFieldProps";
import { errorMessage } from "../../components/Field/FieldError/FieldError.css";
import { label as labelClass } from "../../components/Field/FieldLabel/FieldLabel.css";
import { description as descriptionClass } from "../../components/Field/FieldMessage/FieldMessage.css";
import { mergeClasses } from "../../utils/css";

export type CheckboxGroupOrientation = "vertical" | "horizontal";
export type CheckboxGroupPart =
	| "root"
	| "label"
	| "items"
	| "item"
	| "description"
	| "errorMessage";
export type CheckboxGroupClasses = Partial<Record<CheckboxGroupPart, string>>;

export type CheckboxGroupRootProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.CheckboxGroupRootProps<T>
> & {
	/** How the items flow. Defaults to `vertical`. */
	orientation?: CheckboxGroupOrientation;
};
function Root<T extends ValidComponent = "div">(props: CheckboxGroupRootProps<T>) {
	const local = props as CheckboxGroupRootProps<"div">;
	const others = omit(local, "class", "orientation");
	return (
		<K.Root
			{...others}
			data-cui="checkbox-group"
			data-field-size="sm"
			data-orientation={local.orientation ?? "vertical"}
			class={mergeClasses(styles.root, local.class)}
		/>
	);
}

export type CheckboxGroupLabelProps<T extends ValidComponent = "span"> = PolymorphicProps<
	T,
	K.CheckboxGroupLabelProps<T>
>;
function Label<T extends ValidComponent = "span">(props: CheckboxGroupLabelProps<T>) {
	return (
		<K.Label<T>
			{...props}
			data-cui="checkbox-group-label"
			class={mergeClasses(labelClass, styles.label, props.class)}
		/>
	);
}

export type CheckboxGroupItemsProps = ComponentProps<"div">;
/** Lays the items out along the group's orientation. */
function Items(props: CheckboxGroupItemsProps) {
	return (
		<div
			{...props}
			data-cui="checkbox-group-items"
			class={mergeClasses(styles.items, props.class)}
		/>
	);
}

export type CheckboxGroupItemProps = Omit<CheckBoxProps, "value" | "name"> & {
	/** The value this checkbox adds to the group. */
	value: string;
};
/** The kit `Checkbox`, bound to the group by `value`. Kobalte owns the checked state. */
function Item(props: CheckboxGroupItemProps) {
	return <Checkbox {...props} />;
}

export type CheckboxGroupDescriptionProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.CheckboxGroupDescriptionProps>;
function Description<T extends ValidComponent = "div">(
	props: CheckboxGroupDescriptionProps<T>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="checkbox-group-description"
			class={mergeClasses(descriptionClass, props.class)}
		/>
	);
}

export type CheckboxGroupErrorMessageProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.CheckboxGroupErrorMessageProps>;
function ErrorMessage<T extends ValidComponent = "div">(
	props: CheckboxGroupErrorMessageProps<T>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="checkbox-group-error-message"
			class={mergeClasses(errorMessage, props.class)}
		/>
	);
}

export type CheckboxGroupOption = {
	value: string;
	label: JSX.Element;
	description?: string;
	disabled?: boolean;
};

export type CheckboxGroupProps = K.CheckboxGroupRootOptions &
	FieldContent & {
		options: CheckboxGroupOption[];
		orientation?: CheckboxGroupOrientation;
		size?: CheckBoxProps["size"];
		class?: string;
		classes?: CheckboxGroupClasses;
		"aria-label"?: string;
	};

function CheckboxGroupComposite(props: CheckboxGroupProps) {
	const others = omit(
		props,
		"label",
		"description",
		"errorMessage",
		"options",
		"size",
		"class",
		"classes",
	);
	return (
		<Root
			{...(others as CheckboxGroupRootProps)}
			class={mergeClasses(props.classes?.root, props.class)}
		>
			<Show when={props.label}>
				{label => <Label class={props.classes?.label}>{label()}</Label>}
			</Show>
			<Show when={props.description}>
				{description => (
					<Description class={props.classes?.description}>{description()}</Description>
				)}
			</Show>
			<Items class={props.classes?.items}>
				<For each={props.options}>
					{option => (
						<Item
							value={option.value}
							label={option.label}
							description={option.description}
							disabled={option.disabled}
							size={props.size}
							slotClasses={{ root: props.classes?.item }}
						/>
					)}
				</For>
			</Items>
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

export const CheckboxGroup = Object.assign(CheckboxGroupComposite, {
	Root,
	Label,
	Items,
	Item,
	Description,
	ErrorMessage,
});
