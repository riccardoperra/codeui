import { Tooltip } from "../Tooltip/Tooltip";
import "@codeui/styles/theme.css";
import "@codeui/styles/color-channel-field.css";
import * as styles from "@codeui/styles/color-channel-field";
import * as K from "@kobalte/core/color-channel-field";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { JSX, ValidComponent } from "@solidjs/web";
import { ChevronDownIcon } from "../../icons/ChevronDownIcon";
import { ChevronUpIcon } from "../../icons/ChevronUpIcon";
import { mergeClasses } from "../../utils/css";

function DecrementTrigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.ColorChannelFieldDecrementTriggerProps<T>>,
) {
	return (
		<K.DecrementTrigger<T>
			{...props}
			data-cui="color-channel-field-decrement"
			class={mergeClasses(styles.step, props.class)}
		/>
	);
}
function Description(
	props: PolymorphicProps<"div", K.ColorChannelFieldDescriptionProps>,
) {
	return (
		<K.Description
			{...props}
			data-cui="color-channel-field-description"
			class={mergeClasses(styles.description, props.class)}
		/>
	);
}
function ErrorMessage<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorChannelFieldErrorMessageProps<T>>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="color-channel-field-error-message"
			class={mergeClasses(styles.errorMessage, props.class)}
		/>
	);
}
function HiddenInput(props: K.ColorChannelFieldHiddenInputProps) {
	return (
		<K.HiddenInput
			{...props}
			data-cui="color-channel-field-hidden-input"
			class={mergeClasses(styles.hiddenInput, props.class)}
		/>
	);
}
function IncrementTrigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.ColorChannelFieldIncrementTriggerProps<T>>,
) {
	return (
		<K.IncrementTrigger<T>
			{...props}
			data-cui="color-channel-field-increment"
			class={mergeClasses(styles.step, props.class)}
		/>
	);
}
function Input<T extends ValidComponent = "input">(
	props: PolymorphicProps<T, K.ColorChannelFieldInputProps<T>>,
) {
	return (
		<K.Input<T>
			{...props}
			data-cui="color-channel-field-input"
			class={mergeClasses(styles.input, props.class)}
		/>
	);
}
function Label<T extends ValidComponent = "label">(
	props: PolymorphicProps<T, K.ColorChannelFieldLabelProps<T>>,
) {
	return (
		<K.Label<T>
			{...props}
			data-cui="color-channel-field-label"
			class={mergeClasses(styles.label, props.class)}
		/>
	);
}
function Group(props: { class?: string; children?: JSX.Element }) {
	return (
		<div
			data-cui="color-channel-field-group"
			class={mergeClasses(styles.group, props.class)}
		>
			{props.children}
		</div>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorChannelFieldRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="color-channel-field"
			class={mergeClasses(styles.root, props.class)}
		>
			{props.children ?? (
				<Group>
					<Input aria-label={props["aria-label"] ?? props.channel} />
					<div data-cui="color-channel-field-controls" class={styles.controls}>
						<Tooltip content="Increase">
							<IncrementTrigger aria-label="Increase">
								<ChevronUpIcon class={styles.stepIcon} />
							</IncrementTrigger>
						</Tooltip>
						<Tooltip content="Decrease">
							<DecrementTrigger aria-label="Decrease">
								<ChevronDownIcon class={styles.stepIcon} />
							</DecrementTrigger>
						</Tooltip>
					</div>
					<HiddenInput />
				</Group>
			)}
		</K.Root>
	);
}

export const ColorChannelField = Object.assign(Root, {
	Root,
	DecrementTrigger,
	Description,
	ErrorMessage,
	Group,
	HiddenInput,
	IncrementTrigger,
	Input,
	Label,
});
export type ColorChannelFieldProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.ColorChannelFieldRootProps<T>
>;
