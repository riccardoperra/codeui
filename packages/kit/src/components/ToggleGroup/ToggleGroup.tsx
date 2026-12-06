import "@codeui/styles/theme.css";
import "@codeui/styles/toggle-group.css";
import * as styles from "@codeui/styles/toggle-group";
import * as K from "@kobalte/core/toggle-group";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
function Item<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.ToggleGroupItemProps<T>>,
) {
	return (
		<K.Item<T>
			{...props}
			data-cui="toggle-group-item"
			class={mergeClasses(styles.item, props.class)}
		/>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ToggleGroupRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="toggle-group"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}

export const ToggleGroup = Object.assign(Root, { Root, Item });
export type ToggleGroupProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.ToggleGroupRootProps<T>
>;
