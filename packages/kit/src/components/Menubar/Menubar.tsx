import { omit, Show, useContext } from "solid-js";
import * as dropdown from "@codeui/styles/dropdownmenu";
import { kobalteStyle } from "../../utils/kobalte-style";
import "@codeui/styles/theme.css";
import "@codeui/styles/menubar.css";
import * as styles from "@codeui/styles/menubar";
import * as K from "@kobalte/core/menubar";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { createMenuMotionScope, MenuMotionContext } from "../../utils/menu-motion";
import { menuFocusIn } from "../../utils/menu-scroll";
import { createTransitionMotion, motionRef, PopMotionContext } from "../../utils/pop-motion";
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
	const local = props as PolymorphicProps<"div", K.MenubarContentProps>;
	const motion = useContext(MenuMotionContext);
	return (
		<Show when={!motion || motion.present()}>
			<K.Content
				{...omit(local, "ref", "onFocusIn")}
				onFocusIn={menuFocusIn(local.onFocusIn)}
				ref={[motionRef(), local.ref]}
				style={kobalteStyle(local.style)}
				data-cui="menubar-content"
				data-cui-motion="pop"
				class={mergeClasses(styles.content, dropdown.content, local.class)}
			/>
		</Show>
	);
}
const Menu: typeof K.Menu = props => {
	const motion = createTransitionMotion(props);
	const scope = createMenuMotionScope(motion.present, () => props.forceMount);
	return (
		<MenuMotionContext value={scope}>
			<PopMotionContext value={motion.setTarget}>
				<K.Menu
					{...props}
					forceMount={motion.forceMount() || scope.submenuClosing()}
					onOpenChange={motion.onOpenChange}
				/>
			</PopMotionContext>
		</MenuMotionContext>
	);
};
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
