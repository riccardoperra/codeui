import "@codeui/styles/theme.css";
import "@codeui/styles/otp-field.css";
import * as styles from "@codeui/styles/otp-field";
import * as K from "@kobalte/core/otp-field";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { createContext, createUniqueId, Repeat, Show, useContext, omit } from "solid-js";
import type { ComponentProps, JSX, ValidComponent } from "@solidjs/web";
import type {
	BaseFieldProps,
	FieldContent,
} from "../../components/Field/createBaseFieldProps";
import { baseFieldVariants } from "../../components/Field/Field.css";
import { errorMessage } from "../../components/Field/FieldError/FieldError.css";
import { label as labelClass } from "../../components/Field/FieldLabel/FieldLabel.css";
import { description as descriptionClass } from "../../components/Field/FieldMessage/FieldMessage.css";
import { mergeClasses } from "../../utils/css";

type Appearance = NonNullable<BaseFieldProps>;
export type OTPFieldSize = NonNullable<Appearance["size"]>;
export type OTPFieldVariant = NonNullable<Appearance["variant"]>;
export type OTPFieldPart =
	| "root"
	| "label"
	| "group"
	| "input"
	| "slot"
	| "separator"
	| "description"
	| "errorMessage";
export type OTPFieldClasses = Partial<Record<OTPFieldPart, string>>;

const AppearanceContext = createContext<{
	size: () => OTPFieldSize;
	variant: () => OTPFieldVariant;
}>({ size: () => "sm", variant: () => "filled" });

export type OTPFieldRootProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.OTPFieldRootProps<T>
> &
	Appearance;
function Root<T extends ValidComponent = "div">(props: OTPFieldRootProps<T>) {
	const local = props as OTPFieldRootProps<"div">;
	const others = omit(local, "class", "size", "variant");
	return (
		<AppearanceContext
			value={{ size: () => local.size ?? "sm", variant: () => local.variant ?? "filled" }}
		>
			<K.Root
				{...others}
				data-cui="otp-field"
				data-field-size={local.size ?? "sm"}
				class={mergeClasses(styles.root, local.class)}
			/>
		</AppearanceContext>
	);
}

export type OTPFieldLabelProps<T extends ValidComponent = "label"> = PolymorphicProps<
	T,
	K.OTPFieldLabelProps<T>
>;
function Label<T extends ValidComponent = "label">(props: OTPFieldLabelProps<T>) {
	return (
		<K.Label<T>
			{...props}
			data-cui="otp-field-label"
			class={mergeClasses(labelClass, props.class)}
		/>
	);
}

export type OTPFieldGroupProps = ComponentProps<"div">;
/** Positions the hidden input over the slots. Put `Input`, `Slot` and `Separator` inside it. */
function Group(props: OTPFieldGroupProps) {
	return (
		<div
			{...props}
			data-cui="otp-field-group"
			class={mergeClasses(styles.group, props.class)}
		/>
	);
}

export type OTPFieldInputProps<T extends ValidComponent = "input"> = PolymorphicProps<
	T,
	K.OTPFieldInputProps<T>
>;
/** The one real input. It is transparent and covers the group; the slots draw its value. */
function Input<T extends ValidComponent = "input">(props: OTPFieldInputProps<T>) {
	return (
		<K.Input<T>
			{...props}
			data-cui="otp-field-input"
			class={mergeClasses(styles.input, props.class)}
		/>
	);
}

export type OTPFieldSlotProps = Omit<ComponentProps<"div">, "children"> &
	Appearance & {
		/** Position of the character this slot shows, from 0. */
		index: number;
	};
/** One character box. Shows a caret while it is the active, empty slot. */
function Slot(props: OTPFieldSlotProps) {
	const context = K.useOTPFieldContext();
	const appearance = useContext(AppearanceContext);
	const others = omit(props, "index", "class", "size", "variant");
	const char = () => context.value()[props.index];
	const active = () => context.isFocused() && context.activeSlots().includes(props.index);
	return (
		<div
			aria-hidden="true"
			{...others}
			data-cui="otp-field-slot"
			data-size={props.size ?? appearance.size()}
			data-variant={props.variant ?? appearance.variant()}
			data-active={active() ? "" : undefined}
			data-filled={char() ? "" : undefined}
			class={mergeClasses(baseFieldVariants(), styles.slot, props.class)}
		>
			{char() ?? (active() ? <span class={styles.caret} /> : undefined)}
		</div>
	);
}

export type OTPFieldSeparatorProps = ComponentProps<"div">;
function Separator(props: OTPFieldSeparatorProps) {
	return (
		<div
			aria-hidden="true"
			{...props}
			data-cui="otp-field-separator"
			class={mergeClasses(styles.separator, props.class)}
		/>
	);
}

export type OTPFieldDescriptionProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.OTPFieldDescriptionProps
>;
function Description<T extends ValidComponent = "div">(
	props: OTPFieldDescriptionProps<T>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="otp-field-description"
			class={mergeClasses(descriptionClass, props.class)}
		/>
	);
}

export type OTPFieldErrorMessageProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.OTPFieldErrorMessageProps<T>>;
function ErrorMessage<T extends ValidComponent = "div">(
	props: OTPFieldErrorMessageProps<T>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="otp-field-error-message"
			class={mergeClasses(errorMessage, props.class)}
		/>
	);
}

export type OTPFieldProps = K.OTPFieldRootOptions &
	Appearance &
	FieldContent & {
		/** Characters per group. A separator goes between groups. Defaults to one group. */
		groupSize?: number;
		/** Regular expression source the whole input must match. Set null to disable filtering. For example, `"^\\d*$"`. */
		pattern?: string | null;
		class?: string;
		classes?: OTPFieldClasses;
		"aria-label"?: string;
	};

function OTPFieldComposite(props: OTPFieldProps) {
	const generatedId = createUniqueId();
	const inputId = () => `${props.id ?? generatedId}-input`;
	const descriptionId = () => `${inputId()}-description`;
	const errorId = () => `${inputId()}-error`;
	const describedBy = () =>
		[
			props.description && descriptionId(),
			props.validationState === "invalid" && props.errorMessage && errorId(),
		]
			.filter(Boolean)
			.join(" ") || undefined;
	const others = omit(
		props,
		"label",
		"description",
		"errorMessage",
		"groupSize",
		"pattern",
		"class",
		"classes",
		"aria-label",
	);
	const groupSize = () =>
		props.groupSize && props.groupSize > 0 ? props.groupSize : props.maxLength;
	return (
		<Root
			{...(others as OTPFieldRootProps)}
			class={mergeClasses(props.classes?.root, props.class)}
		>
			<Show when={props.label}>
				{label => (
					<Label for={inputId()} class={props.classes?.label}>
						{label()}
					</Label>
				)}
			</Show>
			<Group class={props.classes?.group}>
				<Input
					pattern={props.pattern === undefined ? "^\\d*$" : props.pattern}
					id={inputId()}
					name={props.name}
					required={props.required}
					aria-describedby={describedBy()}
					aria-label={props["aria-label"]}
					class={props.classes?.input}
				/>
				<Repeat count={props.maxLength}>
					{index => (
						<>
							<Show when={index > 0 && index % groupSize() === 0}>
								<Separator class={props.classes?.separator} />
							</Show>
							<Slot index={index} class={props.classes?.slot} />
						</>
					)}
				</Repeat>
			</Group>
			<Show when={props.description}>
				{description => (
					<Description id={descriptionId()} class={props.classes?.description}>
						{description()}
					</Description>
				)}
			</Show>
			<Show when={props.errorMessage}>
				{message => (
					<ErrorMessage id={errorId()} class={props.classes?.errorMessage}>
						{message() as JSX.Element}
					</ErrorMessage>
				)}
			</Show>
		</Root>
	);
}

export const OTPField = Object.assign(OTPFieldComposite, {
	Root,
	Label,
	Group,
	Input,
	Slot,
	Separator,
	Description,
	ErrorMessage,
});
