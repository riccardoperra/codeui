import * as dropdown from "@codeui/styles/dropdownmenu";
import { kobalteStyle } from "../../utils/kobalte-style";
import "@codeui/styles/theme.css";
import "@codeui/styles/navigation-menu.css";
import * as styles from "@codeui/styles/navigation-menu";
import * as K from "@kobalte/core/navigation-menu";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import {
	CheckboxItem,
	Group,
	GroupLabel,
	Icon,
	ItemDescription,
	ItemIndicator,
	ItemLabel,
	RadioGroup,
	RadioItem,
	Separator,
	Sub,
	SubContent,
	SubTrigger,
} from "../../parts/menu";
function Arrow<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.NavigationMenuArrowProps<T>>,
) {
	return (
		<K.Arrow<T>
			{...props}
			data-cui="navigation-menu-arrow"
			class={mergeClasses(styles.arrow, props.class)}
		/>
	);
}
function Content<T extends ValidComponent = "ul">(
	props: PolymorphicProps<T, K.NavigationMenuContentProps<T>>,
) {
	return (
		<K.Content<T>
			{...props}
			style={kobalteStyle(props.style)}
			data-cui="navigation-menu-content"
			data-motion="none"
			class={mergeClasses(styles.content, dropdown.content, props.class)}
		/>
	);
}
function Item<T extends ValidComponent = "a">(
	props: PolymorphicProps<T, K.NavigationMenuItemProps<T>>,
) {
	return (
		<K.Item<T>
			{...props}
			data-cui="navigation-menu-item"
			class={mergeClasses(styles.item, dropdown.item, props.class)}
		/>
	);
}
const Menu = K.Menu;
const Portal = K.Portal;
function Root<T extends ValidComponent = "ul">(
	props: PolymorphicProps<T, K.NavigationMenuRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="navigation-menu"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}
function Trigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.NavigationMenuTriggerProps<T>>,
) {
	return (
		<K.Trigger<T>
			{...props}
			data-cui="navigation-menu-trigger"
			class={mergeClasses(styles.trigger, props.class)}
		/>
	);
}
function Viewport<T extends ValidComponent = "li">(
	props: PolymorphicProps<T, K.NavigationMenuViewportProps<T>>,
) {
	return (
		<K.Viewport<T>
			{...props}
			data-cui="navigation-menu-viewport"
			class={mergeClasses(styles.viewport, props.class)}
		/>
	);
}

export const NavigationMenu = Object.assign(Root, {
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
	Viewport,
});
export type NavigationMenuProps<T extends ValidComponent = "ul"> = PolymorphicProps<
	T,
	K.NavigationMenuRootProps<T>
>;
