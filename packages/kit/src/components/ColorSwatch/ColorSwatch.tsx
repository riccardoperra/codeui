import "@codeui/styles/theme.css";
import "@codeui/styles/color-swatch.css";
import * as styles from "@codeui/styles/color-swatch";
import * as K from "@kobalte/core/color-swatch";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";

function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ColorSwatchRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="color-swatch"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}

export const ColorSwatch = Object.assign(Root, { Root });
export type ColorSwatchProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.ColorSwatchRootProps<T>
>;
