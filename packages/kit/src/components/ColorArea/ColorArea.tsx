import "@codeui/styles/theme.css";
import "@codeui/styles/color-area.css";
import * as styles from "@codeui/styles/color-area";
import * as K from "@kobalte/core/color-area";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { JSX, ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { kobalteStyle } from "../../utils/kobalte-style";

function Background<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorAreaBackgroundProps<T>>,
) {
	return (
		<K.Background<T>
			{...props}
			data-cui="color-area-background"
			class={mergeClasses(styles.background, props.class)}
		/>
	);
}
function Description(props: PolymorphicProps<"div", K.ColorAreaDescriptionProps>) {
	return (
		<K.Description
			{...props}
			data-cui="color-area-description"
			class={mergeClasses(styles.description, props.class)}
		/>
	);
}
function ErrorMessage<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorAreaErrorMessageProps<T>>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="color-area-error-message"
			class={mergeClasses(styles.errorMessage, props.class)}
		/>
	);
}
function HiddenInputX(props: K.ColorAreaHiddenInputXProps) {
	return (
		<K.HiddenInputX
			{...props}
			data-cui="color-area-hidden-input-x"
			class={mergeClasses(styles.hiddenInputX, props.class)}
		/>
	);
}
function HiddenInputY(props: K.ColorAreaHiddenInputYProps) {
	return (
		<K.HiddenInputY
			{...props}
			data-cui="color-area-hidden-input-y"
			class={mergeClasses(styles.hiddenInputY, props.class)}
		/>
	);
}
function Label<T extends ValidComponent = "label">(
	props: PolymorphicProps<T, K.ColorAreaLabelProps<T>>,
) {
	return (
		<K.Label<T>
			{...props}
			data-cui="color-area-label"
			class={mergeClasses(styles.label, props.class)}
		/>
	);
}
function Thumb<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.ColorAreaThumbProps<T>>,
) {
	return (
		<K.Thumb<T>
			{...props}
			style={kobalteStyle(props.style)}
			data-cui="color-area-thumb"
			class={mergeClasses(styles.thumb, props.class)}
		/>
	);
}
function Plane(props: { class?: string; children?: JSX.Element }) {
	return (
		<div data-cui="color-area-plane" class={mergeClasses(styles.plane, props.class)}>
			{props.children}
		</div>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorAreaRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			xChannel={
				props.xChannel ??
				(props.colorSpace === "rgb" ? "red" : props.colorSpace ? "saturation" : props.xChannel)
			}
			yChannel={
				props.yChannel ??
				(props.colorSpace === "hsb"
					? "brightness"
					: props.colorSpace === "rgb"
						? "green"
						: props.colorSpace
							? "lightness"
							: props.yChannel)
			}
			data-cui="color-area"
			class={mergeClasses(styles.root, props.class)}
		>
			{props.children ?? (
				<>
					<Plane>
						<Background />
						<Thumb />
					</Plane>
					<HiddenInputX />
					<HiddenInputY />
				</>
			)}
		</K.Root>
	);
}

export const ColorArea = Object.assign(Root, {
	Root,
	Background,
	Description,
	ErrorMessage,
	HiddenInputX,
	HiddenInputY,
	Label,
	Plane,
	Thumb,
});
export type ColorAreaProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.ColorAreaRootProps<T>
>;
export { useColorAreaContext } from "@kobalte/core/color-area";
