import "@codeui/styles/theme.css";
import "@codeui/styles/separator.css";
import * as styles from "@codeui/styles/separator";
import * as K from "@kobalte/core/separator";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
export function Separator<T extends ValidComponent = "hr">(
	props: PolymorphicProps<T, K.SeparatorRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="separator"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}
export type SeparatorProps<T extends ValidComponent = "hr"> = PolymorphicProps<
	T,
	K.SeparatorRootProps<T>
>;
