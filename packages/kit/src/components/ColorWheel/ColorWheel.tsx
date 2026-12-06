import "@codeui/styles/theme.css";
import "@codeui/styles/color-wheel.css";
import * as styles from "@codeui/styles/color-wheel";
import * as K from "@kobalte/core/color-wheel";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { kobalteStyle } from "../../utils/kobalte-style";

function Description(props: PolymorphicProps<"div", K.ColorWheelDescriptionProps>) {
	return (
		<K.Description
			{...props}
			data-cui="color-wheel-description"
			class={mergeClasses(styles.description, props.class)}
		/>
	);
}
function ErrorMessage<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorWheelErrorMessageProps<T>>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="color-wheel-error-message"
			class={mergeClasses(styles.errorMessage, props.class)}
		/>
	);
}
function Input(props: K.ColorWheelInputProps) {
	return (
		<K.Input
			aria-hidden="true"
			{...props}
			data-cui="color-wheel-input"
			class={mergeClasses(styles.input, props.class)}
		/>
	);
}
function Label<T extends ValidComponent = "label">(
	props: PolymorphicProps<T, K.ColorWheelLabelProps<T>>,
) {
	return (
		<K.Label<T>
			{...props}
			data-cui="color-wheel-label"
			class={mergeClasses(styles.label, props.class)}
		/>
	);
}
function Thumb<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.ColorWheelThumbProps<T>>,
) {
	return (
		<K.Thumb<T>
			{...props}
			style={kobalteStyle(props.style)}
			data-cui="color-wheel-thumb"
			class={mergeClasses(styles.thumb, props.class)}
		/>
	);
}
function Track<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorWheelTrackProps<T>>,
) {
	return (
		<K.Track<T>
			{...props}
			data-cui="color-wheel-track"
			class={mergeClasses(styles.track, props.class)}
		/>
	);
}
function ValueLabel<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorWheelValueLabelProps<T>>,
) {
	return (
		<K.ValueLabel<T>
			{...props}
			data-cui="color-wheel-value-label"
			class={mergeClasses(styles.valueLabel, props.class)}
		/>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorWheelRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			aria-label={props["aria-label"] ?? (props.children ? undefined : "Hue")}
			data-cui="color-wheel"
			class={mergeClasses(styles.root, props.class)}
		>
			{props.children ?? (
				<>
					<Track>
						<Thumb />
					</Track>
					<Input />
				</>
			)}
		</K.Root>
	);
}

export const ColorWheel = Object.assign(Root, {
	Root,
	Description,
	ErrorMessage,
	Input,
	Label,
	Thumb,
	Track,
	ValueLabel,
});
export type ColorWheelProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.ColorWheelRootProps<T>
>;
export { useColorWheelContext } from "@kobalte/core/color-wheel";
