import "@codeui/styles/theme.css";
import "@codeui/styles/color-field.css";
import * as styles from "@codeui/styles/color-field";
import * as K from "@kobalte/core/color-field";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";

function Description(props: PolymorphicProps<"div", K.ColorFieldDescriptionProps>) {
	return (
		<K.Description
			{...props}
			data-cui="color-field-description"
			class={mergeClasses(styles.description, props.class)}
		/>
	);
}
function ErrorMessage<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorFieldErrorMessageProps<T>>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="color-field-error-message"
			class={mergeClasses(styles.errorMessage, props.class)}
		/>
	);
}
function Input<T extends ValidComponent = "input">(
	props: PolymorphicProps<T, K.ColorFieldInputProps<T>>,
) {
	return (
		<K.Input<T>
			{...props}
			data-cui="color-field-input"
			class={mergeClasses(styles.input, props.class)}
		/>
	);
}
function Label<T extends ValidComponent = "label">(
	props: PolymorphicProps<T, K.ColorFieldLabelProps<T>>,
) {
	return (
		<K.Label<T>
			{...props}
			data-cui="color-field-label"
			class={mergeClasses(styles.label, props.class)}
		/>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorFieldRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="color-field"
			class={mergeClasses(styles.root, props.class)}
		>
			{props.children ?? <Input aria-label={props["aria-label"] ?? "Color"} />}
		</K.Root>
	);
}

export const ColorField = Object.assign(Root, {
	Root,
	Description,
	ErrorMessage,
	Input,
	Label,
});
export type ColorFieldProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.ColorFieldRootProps<T>
>;
export { useColorFieldContext } from "@kobalte/core/color-field";
