import { Tooltip } from "../Tooltip/Tooltip";
import "@codeui/styles/theme.css";
import "@codeui/styles/color-picker.css";
import * as styles from "@codeui/styles/color-picker";
import * as K from "@kobalte/core/color-picker";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { Show, omit } from "solid-js";
import type { JSX, ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { Portal } from "../../parts/popover";
import { createPopMotion, motionRef, PopMotionContext } from "../../utils/pop-motion";
import { ColorArea } from "../ColorArea/ColorArea";
import { ColorField } from "../ColorField/ColorField";
import { ColorSlider } from "../ColorSlider/ColorSlider";

function Arrow<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorPickerArrowProps<T>>,
) {
	return (
		<K.Arrow<T>
			{...props}
			data-cui="color-picker-arrow"
			class={mergeClasses(styles.arrow, props.class)}
		/>
	);
}
function CloseButton<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.ColorPickerCloseButtonProps<T>>,
) {
	return (
		<K.CloseButton<T>
			{...props}
			data-cui="color-picker-close-button"
			class={mergeClasses(styles.closeButton, props.class)}
		/>
	);
}
function Content<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorPickerContentProps<T>>,
) {
	const local = props as PolymorphicProps<"div", K.ColorPickerContentProps<"div">>;
	const others = omit(local, "ref");
	return (
		<K.Content
			{...others}
			ref={[motionRef(), local.ref]}
			data-cui="color-picker-content"
			class={mergeClasses(styles.content, local.class)}
		/>
	);
}
function Description(props: PolymorphicProps<"div", K.ColorPickerDescriptionProps>) {
	return (
		<K.Description
			{...props}
			data-cui="color-picker-description"
			class={mergeClasses(styles.description, props.class)}
		/>
	);
}
function ErrorMessage<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorPickerErrorMessageProps<T>>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="color-picker-error-message"
			class={mergeClasses(styles.errorMessage, props.class)}
		/>
	);
}
function EyeDropperIcon() {
	return (
		<svg
			class={styles.eyeDropperIcon}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M9 3.5 12.5 7" />
			<path d="M8.2 4.2 11.8 7.8 5.5 14.1H2.2v-3.3L8.2 4.2z" />
		</svg>
	);
}
function EyeDropperTrigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.ColorPickerEyeDropperTriggerProps<T>>,
) {
	return (
		<K.EyeDropperTrigger<T>
			{...props}
			data-cui="color-picker-eye-dropper"
			class={mergeClasses(styles.eyeDropper, props.class)}
		/>
	);
}
function FormatSelect<T extends ValidComponent = "select">(
	props: PolymorphicProps<T, K.ColorPickerFormatSelectProps<T>>,
) {
	return (
		<K.FormatSelect<T>
			{...props}
			data-cui="color-picker-format-select"
			class={mergeClasses(styles.formatSelect, props.class)}
		/>
	);
}
function FormatTrigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.ColorPickerFormatTriggerProps<T>>,
) {
	return (
		<K.FormatTrigger<T>
			{...props}
			data-cui="color-picker-format-trigger"
			class={mergeClasses(styles.formatTrigger, props.class)}
		/>
	);
}
function EyeDropperButton() {
	const context = K.useColorPickerContext();
	return (
		<Show when={context.isEyeDropperSupported()}>
			<Tooltip content={context.translations().eyeDropper}>
				<EyeDropperTrigger>
					<EyeDropperIcon />
				</EyeDropperTrigger>
			</Tooltip>
		</Show>
	);
}
function HiddenInput<T extends ValidComponent = "input">(
	props: PolymorphicProps<T, K.ColorPickerHiddenInputProps<T>>,
) {
	return (
		<K.HiddenInput<T>
			{...props}
			data-cui="color-picker-hidden-input"
			class={mergeClasses(styles.hiddenInput, props.class)}
		/>
	);
}
function Label<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.ColorPickerLabelProps<T>>,
) {
	return (
		<K.Label<T>
			{...props}
			data-cui="color-picker-label"
			class={mergeClasses(styles.label, props.class)}
		/>
	);
}
function Trigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.ColorPickerTriggerProps<T>>,
) {
	return (
		<K.Trigger<T>
			{...props}
			data-cui="color-picker-trigger"
			class={mergeClasses(styles.trigger, props.class)}
		/>
	);
}
function ValueSwatch<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorPickerValueSwatchProps<T>>,
) {
	return (
		<K.ValueSwatch<T>
			{...props}
			data-cui="color-picker-value-swatch"
			class={mergeClasses(styles.valueSwatch, props.class)}
		/>
	);
}
function ValueText<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.ColorPickerValueTextProps<T>>,
) {
	return (
		<K.ValueText<T>
			{...props}
			data-cui="color-picker-value-text"
			class={mergeClasses(styles.valueText, props.class)}
		/>
	);
}
function SwatchWell(props: { class?: string; children?: JSX.Element }) {
	return (
		<span
			data-cui="color-picker-swatch-well"
			class={mergeClasses(styles.swatchWell, props.class)}
		>
			{props.children}
		</span>
	);
}
function Editor(props: { class?: string; children?: JSX.Element }) {
	return (
		<div data-cui="color-picker-editor" class={mergeClasses(styles.editor, props.class)}>
			{props.children}
		</div>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorPickerRootProps<T>>,
) {
	const local = props as PolymorphicProps<"div", K.ColorPickerRootProps<"div">>;
	const others = omit(
		local,
		"open",
		"defaultOpen",
		"forceMount",
		"onOpenChange",
		"children",
	);
	const motion = createPopMotion(local);
	return (
		<PopMotionContext value={motion.setTarget}>
			<K.Root
				gutter={6}
				{...others}
				open={motion.open()}
				forceMount={motion.forceMount()}
				onOpenChange={motion.onOpenChange}
				data-cui="color-picker"
				class={mergeClasses(styles.root, props.class)}
			>
				{local.children}
			</K.Root>
		</PopMotionContext>
	);
}

export type ColorPickerProps = PolymorphicProps<"div", K.ColorPickerRootProps<"div">> & {
	label?: JSX.Element;
	description?: JSX.Element;
	errorMessage?: JSX.Element;
	classes?: Partial<
		Record<
			"root" | "trigger" | "content" | "label" | "description" | "errorMessage",
			string
		>
	>;
};

function ReadyColorPicker(props: ColorPickerProps) {
	const root = omit(
		props,
		"label",
		"description",
		"errorMessage",
		"classes",
		"class",
		"children",
	);
	return (
		<Root {...root} class={mergeClasses(props.classes?.root, props.class)}>
			{props.children ?? (
				<>
					<Show when={props.label}>
						<Label class={props.classes?.label}>{props.label}</Label>
					</Show>
					<Trigger class={props.classes?.trigger}>
						<SwatchWell>
							<ValueSwatch />
						</SwatchWell>
						<ValueText />
					</Trigger>
					<Show when={props.description}>
						<Description class={props.classes?.description}>
							{props.description}
						</Description>
					</Show>
					<Show when={props.validationState === "invalid" && props.errorMessage}>
						<ErrorMessage class={props.classes?.errorMessage}>
							{props.errorMessage}
						</ErrorMessage>
					</Show>
					<Portal>
						<Content class={props.classes?.content}>
							<ColorArea colorSpace="hsb" xChannel="saturation" yChannel="brightness" />
							<ColorSlider colorSpace="hsb" channel="hue" />
							<ColorSlider channel="alpha" />
							<Editor>
								<ColorField />
								<FormatTrigger />
								<EyeDropperButton />
							</Editor>
						</Content>
					</Portal>
					<Show when={props.name}>
						<HiddenInput />
					</Show>
				</>
			)}
		</Root>
	);
}

export const ColorPicker = Object.assign(ReadyColorPicker, {
	Root,
	Arrow,
	CloseButton,
	Content,
	Description,
	Editor,
	ErrorMessage,
	EyeDropperTrigger,
	FormatSelect,
	FormatTrigger,
	HiddenInput,
	Label,
	Portal,
	SwatchWell,
	Trigger,
	ValueSwatch,
	ValueText,
});
export { useColorPickerContext } from "@kobalte/core/color-picker";
export {
	parseColor,
	tryParseColor,
	type Color,
	type ColorChannel,
	type ColorSpace,
} from "@kobalte/core/colors";
