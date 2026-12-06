import "@codeui/styles/theme.css";
import "@codeui/styles/date-field.css";
import * as styles from "@codeui/styles/date-field";
import * as K from "@kobalte/core/date-field";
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
export type DateFieldSize = NonNullable<Appearance["size"]>;
export type DateFieldVariant = NonNullable<Appearance["variant"]>;
export type DateFieldSegmentValue = K.DateSegment;
export type DateFieldPart =
	| "root"
	| "label"
	| "input"
	| "segment"
	| "description"
	| "errorMessage";
export type DateFieldClasses = Partial<Record<DateFieldPart, string>>;

const AppearanceContext = createContext<{
	size: () => DateFieldSize;
	variant: () => DateFieldVariant;
}>({ size: () => "sm", variant: () => "filled" });

export type DateFieldRootProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.DateFieldRootProps<T>
> &
	Appearance;
function Root<T extends ValidComponent = "div">(props: DateFieldRootProps<T>) {
	const local = props as DateFieldRootProps<"div">;
	const others = omit(local, "class", "size", "variant");
	return (
		<AppearanceContext
			value={{ size: () => local.size ?? "sm", variant: () => local.variant ?? "filled" }}
		>
			<K.Root
				{...others}
				data-cui="date-field"
				data-field-size={local.size ?? "sm"}
				class={mergeClasses(styles.root, local.class)}
			/>
		</AppearanceContext>
	);
}

export type DateFieldLabelProps<T extends ValidComponent = "label"> = PolymorphicProps<
	T,
	K.DateFieldLabelProps<T>
>;
function Label<T extends ValidComponent = "label">(props: DateFieldLabelProps<T>) {
	return (
		<K.Label<T>
			{...props}
			data-cui="date-field-label"
			class={mergeClasses(labelClass, props.class)}
		/>
	);
}

export type DateFieldInputProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.DateFieldInputProps<T>
> &
	Appearance;
/** The box that holds the segments. Without children it renders one `Segment` per date part. */
function Input<T extends ValidComponent = "div">(props: DateFieldInputProps<T>) {
	const local = props as DateFieldInputProps<"div">;
	const appearance = useContext(AppearanceContext);
	const others = omit(local, "class", "size", "variant", "children");
	return (
		<K.Input
			{...others}
			data-cui="date-field-input"
			data-size={local.size ?? appearance.size()}
			data-variant={local.variant ?? appearance.variant()}
			class={mergeClasses(baseFieldVariants(), styles.input, local.class)}
		>
			{local.children ?? (segment => <Segment segment={segment()} />)}
		</K.Input>
	);
}

export type DateFieldSegmentProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.DateFieldSegmentProps<T>
>;
function Segment<T extends ValidComponent = "div">(props: DateFieldSegmentProps<T>) {
	return (
		<K.Segment<T>
			{...props}
			data-cui="date-field-segment"
			class={mergeClasses(styles.segment, props.class)}
		/>
	);
}

export type DateFieldHiddenInputProps = K.DateFieldHiddenInputProps;
function HiddenInput(props: DateFieldHiddenInputProps) {
	return <K.HiddenInput {...props} />;
}

export type DateFieldDescriptionProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.DateFieldDescriptionProps>;
function Description<T extends ValidComponent = "div">(
	props: DateFieldDescriptionProps<T>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="date-field-description"
			class={mergeClasses(descriptionClass, props.class)}
		/>
	);
}

export type DateFieldErrorMessageProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.DateFieldErrorMessageProps>;
function ErrorMessage<T extends ValidComponent = "div">(
	props: DateFieldErrorMessageProps<T>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="date-field-error-message"
			class={mergeClasses(errorMessage, props.class)}
		/>
	);
}

export type DateFieldProps = K.DateFieldRootProps &
	Appearance &
	FieldContent & {
		class?: string;
		classes?: DateFieldClasses;
		"aria-label"?: string;
		"aria-labelledby"?: string;
		"aria-describedby"?: string;
	};

function DateFieldComposite(props: DateFieldProps) {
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

export const DateField = Object.assign(DateFieldComposite, {
	Root,
	Label,
	Input,
	Segment,
	HiddenInput,
	Description,
	ErrorMessage,
});
