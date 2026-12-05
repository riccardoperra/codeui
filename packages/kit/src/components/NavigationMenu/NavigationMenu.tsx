import { createContext, createEffect, createMemo, createSignal, omit, Show, useContext, type ParentProps } from "solid-js";
import * as dropdown from "@codeui/styles/dropdownmenu";
import { kobalteStyle } from "../../utils/kobalte-style";
import "@codeui/styles/theme.css";
import "@codeui/styles/navigation-menu.css";
import * as styles from "@codeui/styles/navigation-menu";
import * as K from "@kobalte/core/navigation-menu";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { createMenuMotionScope, MenuMotionContext } from "../../utils/menu-motion";
import { createTransitionMotion, motionRef, PopMotionContext } from "../../utils/pop-motion";
import {
	CheckboxItem,
	Group,
	GroupLabel,
	Icon,
	ItemDescription,
	ItemIndicator,
	ItemLabel,
	Portal as MenuPortal,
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
const ViewportMotionContext = createContext<{
	closing: () => boolean;
	activeMenu: () => symbol | undefined;
	setActiveMenu: (menu: symbol) => void;
}>();

function TrackViewport(props: ParentProps<{ onExpanded: (expanded: boolean) => void }>) {
	const navigation = K.useNavigationMenuContext();
	createEffect(() => navigation.dataset()["data-expanded"] !== undefined, expanded => {
		props.onExpanded(expanded);
	});
	return props.children;
}

const Menu: typeof K.Menu = props => {
	const viewport = useContext(ViewportMotionContext);
	const menu = Symbol();
	const scope = createMenuMotionScope(() => true, () => props.forceMount);
	return (
		<MenuMotionContext value={scope}>
			<K.Menu
				{...props}
				forceMount={props.forceMount || scope.submenuClosing() ||
					(viewport?.closing() && viewport.activeMenu() === menu)}
				onOpenChange={open => {
					if (open) viewport?.setActiveMenu(menu);
					props.onOpenChange?.(open);
				}}
			/>
		</MenuMotionContext>
	);
};

const Portal: typeof K.Portal = props => {
	const navigation = K.useNavigationMenuContext();
	const menu = useContext(MenuMotionContext);
	const mount = createMemo(() => props.mount ?? (menu?.submenu ? undefined : navigation.viewportRef()));
	return (
		<Show when={navigation.viewportRef()}>
			<MenuPortal {...omit(props, "mount")} mount={mount()} />
		</Show>
	);
};
function Root<T extends ValidComponent = "ul">(
	props: PolymorphicProps<T, K.NavigationMenuRootProps<T>>,
) {
	const local = props as PolymorphicProps<"ul", K.NavigationMenuRootProps>;
	const [expanded, setExpanded] = createSignal(false);
	const [activeMenu, setActiveMenu] = createSignal<symbol>();
	const motion = createTransitionMotion({
		get open() { return expanded(); },
		get forceMount() { return local.forceMount; },
	});
	return (
		<ViewportMotionContext value={{ closing: motion.closing, activeMenu, setActiveMenu }}>
			<PopMotionContext value={motion.setTarget}>
				<K.Root
					{...omit(local, "children", "forceMount")}
					forceMount={motion.forceMount()}
					data-cui="navigation-menu"
					class={mergeClasses(styles.root, local.class)}
				>
					<TrackViewport onExpanded={setExpanded}>{local.children}</TrackViewport>
				</K.Root>
			</PopMotionContext>
		</ViewportMotionContext>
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
	const local = props as PolymorphicProps<"li", K.NavigationMenuViewportProps>;
	return (
		<K.Viewport
			{...omit(local, "ref")}
			ref={[motionRef({ hover: true }), local.ref]}
			style={kobalteStyle(local.style)}
			data-cui="navigation-menu-viewport"
			data-cui-motion="pop"
			class={mergeClasses(styles.viewport, local.class)}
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
