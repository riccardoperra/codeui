import { Tooltip } from "../Tooltip/Tooltip";
import "@codeui/styles/theme.css";
import "@codeui/styles/password-input.css";
import * as styles from "@codeui/styles/password-input";
import * as K from "@kobalte/core/password-input";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { createContext, Show, useContext, omit } from "solid-js";
import type { ComponentProps, JSX, ValidComponent } from "@solidjs/web";
import type {
	BaseFieldProps,
	FieldContent,
} from "../../components/Field/createBaseFieldProps";
import { baseFieldVariants } from "../../components/Field/Field.css";
import { errorMessage } from "../../components/Field/FieldError/FieldError.css";
import { label as labelClass } from "../../components/Field/FieldLabel/FieldLabel.css";
import { description as descriptionClass } from "../../components/Field/FieldMessage/FieldMessage.css";
import { IconButton, type IconButtonProps } from "../../components/IconButton/IconButton";
import { SvgIcon, type SvgIconProps } from "../../icons/SvgIcon";
import { mergeClasses } from "../../utils/css";

type Appearance = NonNullable<BaseFieldProps>;
export type PasswordInputSize = NonNullable<Appearance["size"]>;
export type PasswordInputVariant = NonNullable<Appearance["variant"]>;
export type PasswordInputPart =
	| "root"
	| "label"
	| "group"
	| "input"
	| "visibilityTrigger"
	| "description"
	| "errorMessage";
export type PasswordInputClasses = Partial<Record<PasswordInputPart, string>>;

const AppearanceContext = createContext<{
	size: () => PasswordInputSize;
	variant: () => PasswordInputVariant;
}>({ size: () => "sm", variant: () => "filled" });

export type PasswordInputRootProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.PasswordInputRootProps<T>
> &
	Appearance;
function Root<T extends ValidComponent = "div">(props: PasswordInputRootProps<T>) {
	const local = props as PasswordInputRootProps<"div">;
	const others = omit(local, "class", "size", "variant");
	return (
		<AppearanceContext
			value={{ size: () => local.size ?? "sm", variant: () => local.variant ?? "filled" }}
		>
			<K.Root
				{...others}
				data-cui="password-input"
				data-field-size={local.size ?? "sm"}
				class={mergeClasses(styles.root, local.class)}
			/>
		</AppearanceContext>
	);
}

export type PasswordInputLabelProps<T extends ValidComponent = "label"> =
	PolymorphicProps<T, K.PasswordInputLabelProps<T>>;
function Label<T extends ValidComponent = "label">(props: PasswordInputLabelProps<T>) {
	return (
		<K.Label<T>
			{...props}
			data-cui="password-input-label"
			class={mergeClasses(labelClass, props.class)}
		/>
	);
}

export type PasswordInputGroupProps = ComponentProps<"div">;
/** Holds the input and the visibility trigger, which sits over the input's end. */
function Group(props: PasswordInputGroupProps) {
	return (
		<div
			{...props}
			data-cui="password-input-group"
			class={mergeClasses(styles.group, props.class)}
		/>
	);
}

export type PasswordInputInputProps<T extends ValidComponent = "input"> =
	PolymorphicProps<T, K.PasswordInputInputProps<T>> & Appearance;
function Input<T extends ValidComponent = "input">(props: PasswordInputInputProps<T>) {
	const local = props as PasswordInputInputProps<"input">;
	const appearance = useContext(AppearanceContext);
	const others = omit(local, "class", "size", "variant");
	return (
		<K.Input
			{...others}
			data-cui="password-input-input"
			data-size={local.size ?? appearance.size()}
			data-variant={local.variant ?? appearance.variant()}
			class={mergeClasses(baseFieldVariants(), styles.input, local.class)}
		/>
	);
}

export function EyeIcon(props: SvgIconProps) {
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
			<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
			<circle cx="12" cy="12" r="3" />
		</SvgIcon>
	);
}

export function EyeOffIcon(props: SvgIconProps) {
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
			<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c4.76 0 8.7 3.08 9.94 6.65a1 1 0 0 1 0 .7 10.8 10.8 0 0 1-1.62 3.04" />
			<path d="M14.08 14.16a3 3 0 0 1-4.24-4.24" />
			<path d="M17.48 17.5A10.75 10.75 0 0 1 2.06 12.35a1 1 0 0 1 0-.7 10.8 10.8 0 0 1 4.45-5.14" />
			<path d="m2 2 20 20" />
		</SvgIcon>
	);
}

export type PasswordInputIndicatorProps<T extends ValidComponent = "span"> =
	PolymorphicProps<T, K.PasswordInputIndicatorProps<T>>;
/** Shows its children while the password is visible and `fallback` while it is hidden. */
function Indicator<T extends ValidComponent = "span">(
	props: PasswordInputIndicatorProps<T>,
) {
	return (
		<K.Indicator<T>
			{...props}
			data-cui="password-input-indicator"
			class={mergeClasses(styles.indicator, props.class)}
		/>
	);
}

export type PasswordInputVisibilityTriggerProps = Omit<IconButtonProps, "aria-label"> &
	K.PasswordInputVisibilityTriggerOptions & {
		/** Accessible name. Defaults to Kobalte's "Show password". */
		"aria-label"?: string;
		children?: JSX.Element;
	};
/** Toggles visibility. Without children it shows an eye that is crossed out while the password is visible. */
function VisibilityTrigger(props: PasswordInputVisibilityTriggerProps) {
	const others = omit(props, "class", "children");
	return (
		<Tooltip
			content={props["aria-label"] ?? "Show password"}
			slotClasses={{ trigger: styles.visibilityTooltip }}
		>
			<K.VisibilityTrigger
				as={IconButton}
				size="xs"
				variant="secondary"
				ghost
				{...(others as object)}
				data-cui="password-input-visibility-trigger"
				class={mergeClasses(styles.visibilityTrigger, props.class)}
			>
				{props.children ?? (
					<Indicator fallback={<EyeIcon />}>
						<EyeOffIcon />
					</Indicator>
				)}
			</K.VisibilityTrigger>
		</Tooltip>
	);
}

export type PasswordInputDescriptionProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.PasswordInputDescriptionProps>;
function Description<T extends ValidComponent = "div">(
	props: PasswordInputDescriptionProps<T>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="password-input-description"
			class={mergeClasses(descriptionClass, props.class)}
		/>
	);
}

export type PasswordInputErrorMessageProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.PasswordInputErrorMessageProps>;
function ErrorMessage<T extends ValidComponent = "div">(
	props: PasswordInputErrorMessageProps<T>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="password-input-error-message"
			class={mergeClasses(errorMessage, props.class)}
		/>
	);
}

export type PasswordInputProps = K.PasswordInputRootOptions &
	Appearance &
	FieldContent & {
		placeholder?: string;
		autocomplete?: "current-password" | "new-password" | "off";
		class?: string;
		classes?: PasswordInputClasses;
		"aria-label"?: string;
	};

function PasswordInputComposite(props: PasswordInputProps) {
	const others = omit(
		props,
		"label",
		"description",
		"errorMessage",
		"placeholder",
		"autocomplete",
		"class",
		"classes",
		"aria-label",
	);
	return (
		<Root
			{...(others as PasswordInputRootProps)}
			class={mergeClasses(props.classes?.root, props.class)}
		>
			<Show when={props.label}>
				{label => <Label class={props.classes?.label}>{label()}</Label>}
			</Show>
			<Group class={props.classes?.group}>
				<Input
					placeholder={props.placeholder}
					autocomplete={props.autocomplete}
					aria-label={props["aria-label"]}
					class={props.classes?.input}
				/>
				<VisibilityTrigger class={props.classes?.visibilityTrigger} />
			</Group>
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

export const PasswordInput = Object.assign(PasswordInputComposite, {
	Root,
	Label,
	Group,
	Input,
	VisibilityTrigger,
	Indicator,
	Description,
	ErrorMessage,
});
