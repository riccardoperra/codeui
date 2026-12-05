import "@codeui/styles/theme.css";
import "@codeui/styles/alert-dialog.css";
import * as styles from "@codeui/styles/alert-dialog";
import * as K from "@kobalte/core/dialog";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { Portal } from "../../parts/dialog";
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
	return (
		<K.Content<T>
			role="alertdialog"
			{...props}
			data-cui="alert-dialog-content"
			class={mergeClasses(styles.content, props.class)}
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
	return (
		<K.Overlay<T>
			{...props}
			data-cui="alert-dialog-overlay"
			class={mergeClasses(styles.overlay, props.class)}
		/>
	);
}
function Root(props: Parameters<typeof K.Root>[0]) {
	return <K.Root {...props} />;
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
