import { createMemo, omit } from "solid-js";
import "@codeui/styles/theme.css";
import "@codeui/styles/alert-dialog.css";
import * as styles from "@codeui/styles/alert-dialog";
import * as K from "@kobalte/core/dialog";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { Portal } from "../../parts/dialog";
import { createTransitionMotion, motionRef, PopMotionContext } from "../../utils/pop-motion";
import { pointerInitiated } from "../../utils/open-source";
function CloseButton<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.DialogCloseButtonProps<T>>,
) {
	return (
		<K.CloseButton<T>
			{...props}
			aria-label={
				props["aria-label"] ??
				(typeof props.children === "string" ? props.children : undefined)
			}
			data-cui="alert-dialog-close-button"
			class={mergeClasses(styles.closeButton, props.class)}
		/>
	);
}
// Kobalte 2.1 assigns AlertDialog.Content onto the shared Dialog root on import.
function Content<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.DialogContentProps<T>>,
) {
	const local = props as PolymorphicProps<"div", K.DialogContentProps>;
	return (
		<K.Content
			role="alertdialog"
			{...omit(local, "ref")}
			ref={[motionRef(), local.ref]}
			data-cui="alert-dialog-content"
			data-cui-motion="pop"
			class={mergeClasses(styles.content, local.class)}
		/>
	);
}
function Description<T extends ValidComponent = "p">(
	props: PolymorphicProps<T, K.DialogDescriptionProps<T>>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="alert-dialog-description"
			class={mergeClasses(styles.description, props.class)}
		/>
	);
}
function Overlay<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.DialogOverlayProps<T>>,
) {
	const dialog = K.useDialogContext();
	const motion = createMemo(() => {
		dialog.isOpen();
		return pointerInitiated() ? undefined : "none";
	});
	return (
		<K.Overlay<T>
			{...props}
			data-cui="alert-dialog-overlay"
			data-cui-motion="fade"
			data-motion={motion()}
			inert={!dialog.isOpen() || undefined}
			class={mergeClasses(styles.overlay, props.class)}
		/>
	);
}
function Root(props: Parameters<typeof K.Root>[0]) {
	const motion = createTransitionMotion(props);
	return (
		<PopMotionContext value={motion.setTarget}>
			<K.Root {...props} forceMount={motion.forceMount()} onOpenChange={motion.onOpenChange} />
		</PopMotionContext>
	);
}
function Title<T extends ValidComponent = "h2">(
	props: PolymorphicProps<T, K.DialogTitleProps<T>>,
) {
	return (
		<K.Title<T>
			{...props}
			data-cui="alert-dialog-title"
			class={mergeClasses(styles.title, props.class)}
		/>
	);
}
function Trigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.DialogTriggerProps<T>>,
) {
	return (
		<K.Trigger<T>
			{...props}
			data-cui="alert-dialog-trigger"
			class={mergeClasses(styles.trigger, props.class)}
		/>
	);
}

export const AlertDialog = Object.assign(Root, {
	Root,
	CloseButton,
	Content,
	Description,
	Overlay,
	Portal,
	Title,
	Trigger,
});
export type AlertDialogProps = Parameters<typeof K.Root>[0];
