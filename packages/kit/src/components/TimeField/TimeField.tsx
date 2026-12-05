import "@codeui/styles/theme.css";
import "@codeui/styles/time-field.css";
import * as styles from "@codeui/styles/time-field";
import * as K from "@kobalte/core/time-field";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { createContext, Show, useContext, omit } from "solid-js";
import type { JSX, ValidComponent } from "@solidjs/web";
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
export type TimeFieldSize = NonNullable<Appearance["size"]>;
export type TimeFieldVariant = NonNullable<Appearance["variant"]>;
export type TimeFieldValue = NonNullable<K.TimeFieldRootOptions["value"]>;
export type TimeFieldPart =
	| "root"
	| "label"
	| "input"
	| "segment"
	| "description"
	| "errorMessage";
export type TimeFieldClasses = Partial<Record<TimeFieldPart, string>>;

const AppearanceContext = createContext<{
	size: () => TimeFieldSize;
	variant: () => TimeFieldVariant;
}>({ size: () => "sm", variant: () => "filled" });

export type TimeFieldRootProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.TimeFieldRootProps<T>
> &
	Appearance;
function Root<T extends ValidComponent = "div">(props: TimeFieldRootProps<T>) {
	const local = props as TimeFieldRootProps<"div">;
	const others = omit(local, "class", "size", "variant");
	return (
		<AppearanceContext
			value={{ size: () => local.size ?? "sm", variant: () => local.variant ?? "filled" }}
		>
			<K.Root
				{...others}
				data-cui="time-field"
				data-field-size={local.size ?? "sm"}
				class={mergeClasses(styles.root, local.class)}
			/>
		</AppearanceContext>
	);
}

export type TimeFieldLabelProps<T extends ValidComponent = "label"> = PolymorphicProps<
	T,
	K.TimeFieldLabelProps<T>
>;
function Label<T extends ValidComponent = "label">(props: TimeFieldLabelProps<T>) {
	return (
		<K.Label<T>
			{...props}
			data-cui="time-field-label"
			class={mergeClasses(labelClass, props.class)}
		/>
	);
}

export type TimeFieldInputProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.TimeFieldInputProps<T>
> &
	Appearance;
/** The box that holds the segments. Without children it renders one `Segment` per time unit. */
function Input<T extends ValidComponent = "div">(props: TimeFieldInputProps<T>) {
	const local = props as TimeFieldInputProps<"div">;
	const appearance = useContext(AppearanceContext);
	const others = omit(local, "class", "size", "variant", "children");
	return (
		<K.Input
			{...others}
			data-cui="time-field-input"
			data-size={local.size ?? appearance.size()}
			data-variant={local.variant ?? appearance.variant()}
			class={mergeClasses(baseFieldVariants(), styles.input, local.class)}
		>
			{local.children ?? (segment => <Segment segment={segment()} />)}
		</K.Input>
	);
}

export type TimeFieldSegmentProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.TimeFieldSegmentProps<T>
>;
function Segment<T extends ValidComponent = "div">(props: TimeFieldSegmentProps<T>) {
	return (
		<K.Segment<T>
			{...props}
			data-cui="time-field-segment"
			class={mergeClasses(styles.segment, props.class)}
		/>
	);
}

export type TimeFieldHiddenInputProps = K.TimeFieldHiddenInputProps;
function HiddenInput(props: TimeFieldHiddenInputProps) {
	return <K.HiddenInput {...props} />;
}

export type TimeFieldDescriptionProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.TimeFieldDescriptionProps>;
function Description<T extends ValidComponent = "div">(
	props: TimeFieldDescriptionProps<T>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="time-field-description"
			class={mergeClasses(descriptionClass, props.class)}
		/>
	);
}

export type TimeFieldErrorMessageProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.TimeFieldErrorMessageProps>;
function ErrorMessage<T extends ValidComponent = "div">(
	props: TimeFieldErrorMessageProps<T>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="time-field-error-message"
			class={mergeClasses(errorMessage, props.class)}
		/>
	);
}

export type TimeFieldProps = K.TimeFieldRootProps &
	Appearance &
	FieldContent & {
		class?: string;
		classes?: TimeFieldClasses;
		"aria-label"?: string;
		"aria-labelledby"?: string;
		"aria-describedby"?: string;
	};

function TimeFieldComposite(props: TimeFieldProps) {
	const others = omit(props, "label", "description", "errorMessage", "class", "classes");
	return (
		<Root {...others} class={mergeClasses(props.classes?.root, props.class)}>
			<Show when={props.label}>
				{label => <Label class={props.classes?.label}>{label()}</Label>}
			</Show>
			<Input class={props.classes?.input}>
				{segment => <Segment segment={segment()} class={props.classes?.segment} />}
			</Input>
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

export const TimeField = Object.assign(TimeFieldComposite, {
	Root,
	Label,
	Input,
	Segment,
	HiddenInput,
	Description,
	ErrorMessage,
});
