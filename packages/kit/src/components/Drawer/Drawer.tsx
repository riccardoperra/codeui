import { createMemo, omit } from "solid-js";
import "@codeui/styles/theme.css";
import "@codeui/styles/drawer.css";
import * as styles from "@codeui/styles/drawer";
import * as K from "@kobalte/core/drawer";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { pointerInitiated } from "../../utils/open-source";

const Portal = K.Portal;
function CloseButton<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.DrawerCloseButtonProps<T>>,
) {
	return (
		<K.CloseButton<T>
			{...props}
			aria-label={
				props["aria-label"] ??
				(typeof props.children === "string" ? props.children : undefined)
			}
			data-cui="drawer-close-button"
			class={mergeClasses(styles.closeButton, props.class)}
		/>
	);
}
function Content<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.DrawerContentProps<T>>,
) {
	const local = props as PolymorphicProps<"div", K.DrawerContentProps>;
	const drawer = K.useContext();
	const offset = createMemo<number>(previous =>
		drawer.transitionState() === "closing" || drawer.isDragging()
			? previous ?? 0
			: drawer.translate(),
	);
	const style = () => {
		const value = `${offset()}px`;
		return typeof local.style === "string"
			? `--cui-drawer-resting-offset:${value};${local.style}`
			: { "--cui-drawer-resting-offset": value, ...local.style };
	};
	return (
		<K.Content
			{...omit(local, "style")}
			style={style()}
			data-motion={drawer.isTransitioning() && pointerInitiated({ hover: drawer.transitionState() === "snapping" })
				? undefined
				: "none"}
			data-snap-closed={drawer.activeSnapPoint() === 0 ? "" : undefined}
			data-cui="drawer-content"
			class={mergeClasses(styles.content, local.class)}
		/>
	);
}
function Description<T extends ValidComponent = "p">(
	props: PolymorphicProps<T, K.DrawerDescriptionProps<T>>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="drawer-description"
			class={mergeClasses(styles.description, props.class)}
		/>
	);
}
function Overlay<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.DrawerOverlayProps<T>>,
) {
	const drawer = K.useContext();
	return (
		<K.Overlay<T>
			{...props}
			data-motion={drawer.isTransitioning() && pointerInitiated({ hover: drawer.transitionState() === "snapping" })
				? undefined
				: "none"}
			data-cui="drawer-overlay"
			class={mergeClasses(styles.overlay, props.class)}
		/>
	);
}
function Root(props: Parameters<typeof K.Root>[0]) {
	return <K.Root {...props} />;
}
function Title<T extends ValidComponent = "h2">(
	props: PolymorphicProps<T, K.DrawerTitleProps<T>>,
) {
	return (
		<K.Title<T>
			{...props}
			data-cui="drawer-title"
			class={mergeClasses(styles.title, props.class)}
		/>
	);
}
function Trigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.DrawerTriggerProps<T>>,
) {
	return (
		<K.Trigger<T>
			{...props}
			data-cui="drawer-trigger"
			class={mergeClasses(styles.trigger, props.class)}
		/>
	);
}

export const Drawer = Object.assign(Root, {
	Root,
	CloseButton,
	Content,
	Description,
	Overlay,
	Portal,
	Title,
	Trigger,
});
export type DrawerProps = Parameters<typeof K.Root>[0];
