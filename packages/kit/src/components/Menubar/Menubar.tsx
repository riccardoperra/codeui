import * as dropdown from "@codeui/styles/dropdownmenu";
import { kobalteStyle } from "../../utils/kobalte-style";
import "@codeui/styles/theme.css";
import "@codeui/styles/menubar.css";
import * as styles from "@codeui/styles/menubar";
import * as K from "@kobalte/core/menubar";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import {
	Arrow,
	CheckboxItem,
	Group,
	GroupLabel,
	Icon,
	Item,
	ItemDescription,
	ItemIndicator,
	ItemLabel,
	Portal,
	RadioGroup,
	RadioItem,
	Separator,
	Sub,
	SubContent,
	SubTrigger,
} from "../../parts/menu";
function Content<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.MenubarContentProps<T>>,
) {
	return (
		<K.Content<T>
			{...props}
			style={kobalteStyle(props.style)}
			data-cui="menubar-content"
			data-motion="none"
			class={mergeClasses(styles.content, dropdown.content, props.class)}
		/>
	);
}
const Menu = K.Menu;
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.MenubarRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="menubar"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}
function Trigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.MenubarTriggerProps<T>>,
) {
	return (
		<K.Trigger<T>
			{...props}
			data-cui="menubar-trigger"
			class={mergeClasses(styles.trigger, props.class)}
		/>
	);
}

export const Menubar = Object.assign(Root, {
	Root,
	Arrow,
	CheckboxItem,
	Content,
	Group,
	GroupLabel,
	Icon,
	Item,
	ItemDescription,
	ItemIndicator,
	ItemLabel,
	Menu,
	Portal,
	RadioGroup,
	RadioItem,
	Separator,
	Sub,
	SubContent,
	SubTrigger,
	Trigger,
});
export type MenubarProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.MenubarRootProps<T>
>;
