import "@codeui/styles/theme.css";
import "@codeui/styles/divider.css";
import * as styles from "@codeui/styles/divider";
import * as K from "@kobalte/core/divider";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
export function Divider<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.DividerRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="divider"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}
export type DividerProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.DividerRootProps<T>
>;
