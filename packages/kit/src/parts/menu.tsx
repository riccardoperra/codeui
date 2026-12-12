import { omit, Show, useContext } from "solid-js";
import { MenuMotionContext } from "../utils/menu-motion";
import { menuFocusIn } from "../utils/menu-scroll";
import { createTransitionMotion, motionRef, PopMotionContext } from "../utils/pop-motion";
import * as dropdown from "@codeui/styles/dropdownmenu";
import { kobalteStyle } from "../utils/kobalte-style";
import "@codeui/styles/theme.css";
import "@codeui/styles/dropdownmenu.css";
import * as styles from "@codeui/styles/context-menu";
import * as K from "@kobalte/core/context-menu";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../utils/css";
export function Arrow<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuArrowProps<T>>,
) {
	return (
		<K.Arrow<T>
			{...props}
			data-cui="menu-arrow"
			class={mergeClasses(styles.arrow, props.class)}
		/>
	);
}

export function CheckboxItem<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuCheckboxItemProps<T>>,
) {
	return (
		<K.CheckboxItem<T>
			{...props}
			data-cui="menu-checkbox-item"
			class={mergeClasses(dropdown.item, props.class)}
		/>
	);
}

export function Group<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuGroupProps<T>>,
) {
	return (
		<K.Group<T>
			{...props}
			data-cui="menu-group"
			class={mergeClasses(styles.group, props.class)}
		/>
	);
}

export function GroupLabel<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.ContextMenuGroupLabelProps<T>>,
) {
	return (
		<K.GroupLabel<T>
			{...props}
			data-cui="menu-group-label"
			class={mergeClasses(styles.groupLabel, props.class)}
		/>
	);
}

export function Icon<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.ContextMenuIconProps<T>>,
) {
	return (
		<K.Icon<T>
			{...props}
			data-cui="menu-icon"
			class={mergeClasses(styles.icon, props.class)}
		/>
	);
}

export function Item<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuItemProps<T>>,
) {
	return (
		<K.Item<T>
			{...props}
			data-cui="menu-item"
			class={mergeClasses(dropdown.item, props.class)}
		/>
	);
}

export function ItemDescription<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuItemDescriptionProps<T>>,
) {
	return (
		<K.ItemDescription<T>
			{...props}
			data-cui="menu-item-description"
			class={mergeClasses(styles.itemDescription, props.class)}
		/>
	);
}

export function ItemIndicator<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuItemIndicatorProps<T>>,
) {
	return (
		<K.ItemIndicator<T>
			{...props}
			data-cui="menu-item-indicator"
			class={mergeClasses(styles.itemIndicator, props.class)}
		/>
	);
}

export function ItemLabel<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuItemLabelProps<T>>,
) {
	return (
		<K.ItemLabel<T>
			{...props}
			data-cui="menu-item-label"
			class={mergeClasses(styles.itemLabel, props.class)}
		/>
	);
}

export const Portal: typeof K.Portal = props => {
	const motion = useContext(MenuMotionContext);
	return <Show when={!motion || motion.present()}><K.Portal {...props} /></Show>;
};

export function RadioGroup<TValue = string, T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuRadioGroupProps<T, TValue>>,
) {
	return (
		<K.RadioGroup<TValue, T>
			{...props}
			data-cui="menu-radio-group"
			class={mergeClasses(styles.radioGroup, props.class)}
		/>
	);
}

export function RadioItem<TValue = string, T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuRadioItemProps<T, TValue>>,
) {
	return (
		<K.RadioItem<TValue, T>
			{...props}
			data-cui="menu-radio-item"
			class={mergeClasses(dropdown.item, props.class)}
		/>
	);
}

export function Separator<T extends ValidComponent = "hr">(
	props: PolymorphicProps<T, K.ContextMenuSeparatorProps<T>>,
) {
	return (
		<K.Separator<T>
			{...props}
			data-cui="menu-separator"
			class={mergeClasses(dropdown.separator, props.class)}
		/>
	);
}

export const Sub: typeof K.Sub = props => {
	const parent = useContext(MenuMotionContext);
	const motion = createTransitionMotion(props);
	parent?.registerSubmenu(motion.closing);
	const scope = parent && {
		...parent,
		submenu: true,
		present: () => parent.forced() || motion.present(),
	};
	return (
		<MenuMotionContext value={scope}>
			<PopMotionContext value={motion.setTarget}>
				<K.Sub {...props} onOpenChange={motion.onOpenChange} />
			</PopMotionContext>
		</MenuMotionContext>
	);
};

export function SubContent<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuSubContentProps<T>>,
) {
	const local = props as PolymorphicProps<"div", K.ContextMenuSubContentProps>;
	const motion = useContext(MenuMotionContext);
	return (
		<Show when={!motion || motion.present()}>
			<K.SubContent
				{...omit(local, "ref", "onFocusIn")}
				onFocusIn={menuFocusIn(local.onFocusIn)}
				ref={[motionRef({ hover: true }), local.ref]}
				style={kobalteStyle(local.style)}
				data-cui-motion="pop"
				data-cui="menu-sub-content"
				class={mergeClasses(dropdown.subMenuContent, local.class)}
			/>
		</Show>
	);
}

export function SubTrigger<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuSubTriggerProps<T>>,
) {
	return (
		<K.SubTrigger<T>
			{...props}
			data-cui="menu-sub-trigger"
			class={mergeClasses(dropdown.item, props.class)}
		/>
	);
}
