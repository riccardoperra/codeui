import "@codeui/styles/theme.css";
import "@codeui/styles/toggle-button.css";
import * as styles from "@codeui/styles/toggle-button";
import * as K from "@kobalte/core/toggle-button";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
export function ToggleButton<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.ToggleButtonRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="toggle-button"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}
export type ToggleButtonProps<T extends ValidComponent = "button"> = PolymorphicProps<
	T,
	K.ToggleButtonRootProps<T>
>;
