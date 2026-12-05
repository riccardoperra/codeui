import "@codeui/styles/theme.css";
import "@codeui/styles/color-slider.css";
import * as styles from "@codeui/styles/color-slider";
import * as K from "@kobalte/core/color-slider";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { JSX, ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { kobalteStyle } from "../../utils/kobalte-style";

function Description(props: PolymorphicProps<"div", K.ColorSliderDescriptionProps>) {
	return (
		<K.Description
			{...props}
			data-cui="color-slider-description"
			class={mergeClasses(styles.description, props.class)}
		/>
	);
}
function ErrorMessage<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorSliderErrorMessageProps<T>>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="color-slider-error-message"
			class={mergeClasses(styles.errorMessage, props.class)}
		/>
	);
}
function Input(props: K.ColorSliderInputProps) {
	return (
		<K.Input
			aria-hidden="true"
			{...props}
			data-cui="color-slider-input"
			class={mergeClasses(styles.input, props.class)}
		/>
	);
}
function Label<T extends ValidComponent = "label">(
	props: PolymorphicProps<T, K.ColorSliderLabelProps<T>>,
) {
	return (
		<K.Label<T>
			{...props}
			data-cui="color-slider-label"
			class={mergeClasses(styles.label, props.class)}
		/>
	);
}
function Thumb<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.ColorSliderThumbProps<T>>,
) {
	return (
		<K.Thumb<T>
			{...props}
			style={kobalteStyle(props.style)}
			data-cui="color-slider-thumb"
			class={mergeClasses(styles.thumb, props.class)}
		/>
	);
}
function Track<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorSliderTrackProps<T>>,
) {
	return (
		<K.Track<T>
			{...props}
			data-cui="color-slider-track"
			class={mergeClasses(styles.track, props.class)}
		/>
	);
}
function ValueLabel<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorSliderValueLabelProps<T>>,
) {
	return (
		<K.ValueLabel<T>
			{...props}
			data-cui="color-slider-value-label"
			class={mergeClasses(styles.valueLabel, props.class)}
		/>
	);
}
function Well(props: { class?: string; children?: JSX.Element }) {
	return (
		<div data-cui="color-slider-well" class={mergeClasses(styles.well, props.class)}>
			{props.children}
		</div>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorSliderRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			aria-label={props["aria-label"] ?? (props.children ? undefined : props.channel)}
			data-cui="color-slider"
			class={mergeClasses(styles.root, props.class)}
		>
			{props.children ?? (
				<Well>
					<Track>
						<Thumb>
							<Input />
						</Thumb>
					</Track>
				</Well>
			)}
		</K.Root>
	);
}

export const ColorSlider = Object.assign(Root, {
	Root,
	Description,
	ErrorMessage,
	Input,
	Label,
	Thumb,
	Track,
	ValueLabel,
	Well,
});
export type ColorSliderProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.ColorSliderRootProps<T>
>;
export { useColorSliderContext } from "@kobalte/core/color-slider";
