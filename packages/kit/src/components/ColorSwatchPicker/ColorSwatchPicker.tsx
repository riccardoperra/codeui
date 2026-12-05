import "@codeui/styles/theme.css";
import "@codeui/styles/color-swatch-picker.css";
import * as styles from "@codeui/styles/color-swatch-picker";
import * as K from "@kobalte/core/color-swatch-picker";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { ColorSwatch } from "../ColorSwatch/ColorSwatch";

function Check() {
	return (
		<svg
			class={styles.check}
			viewBox="0 0 16 16"
			fill="none"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
		</svg>
	);
}
function ItemIndicator<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.ColorSwatchPickerItemIndicatorProps<T>>,
) {
	return (
		<K.ItemIndicator<T>
			{...props}
			data-cui="color-swatch-picker-item-indicator"
			class={mergeClasses(styles.itemIndicator, props.class)}
		/>
	);
}
function Item<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorSwatchPickerItemProps<T>>,
) {
	return (
		<K.Item<T>
			{...props}
			data-cui="color-swatch-picker-item"
			class={mergeClasses(styles.item, props.class)}
		>
			{props.children ?? (
				<>
					<ColorSwatch />
					<ItemIndicator>
						<Check />
					</ItemIndicator>
				</>
			)}
		</K.Item>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorSwatchPickerRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="color-swatch-picker"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}

export const ColorSwatchPicker = Object.assign(Root, {
	Root,
	Item,
	ItemIndicator,
});
export type ColorSwatchPickerProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.ColorSwatchPickerRootProps<T>
>;
export {
	useColorSwatchPickerContext,
	useColorSwatchPickerItemContext,
} from "@kobalte/core/color-swatch-picker";
