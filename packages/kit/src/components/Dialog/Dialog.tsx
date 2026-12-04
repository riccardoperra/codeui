import { pickProps } from "../../utils/pick-props";
import type {
	DialogContentOptions as KDialogContentOptions,
	DialogRootOptions as KDialogRootOptions,
} from "@kobalte/core/dialog";
import { type ParentProps, Show, omit } from "solid-js";
import { type JSX } from "@solidjs/web";
import * as D from "../../parts/dialog";

export type DialogProps = KDialogRootOptions &
	Pick<
		KDialogContentOptions,
		| "onOpenAutoFocus"
		| "onCloseAutoFocus"
		| "onEscapeKeyDown"
		| "onPointerDownOutside"
		| "onFocusOutside"
		| "onInteractOutside"
	> & {
		size?: D.DialogSize;
		/** How the header sits in the panel. Defaults to `inline`. */
		chrome?: D.DialogChrome;
		/** `auto` animates pointer opens and closes; `none` never animates. Defaults to `auto`. */
		motion?: D.DialogMotion;
		title?: JSX.Element;
		/** A decorative icon before the title. */
		icon?: JSX.Element;
		description?: JSX.Element;
		/** Accessible name of the close button. Defaults to "close". */
		closeLabel?: string;
		/** Node the dialog is portaled into. Defaults to `document.body`. */
		mount?: globalThis.Element;
		/** Density of the panel. Defaults to the density where it is mounted. */
		"data-cui-density"?: "compact" | "comfortable" | "touch";
		/** Classes for the parts this component renders, keyed by part name. */
		classes?: Pick<
			D.DialogClasses,
			"overlay" | "positioner" | "panel" | "header" | "icon" | "title" | "description" | "closeButton"
		>;
		"aria-label"?: string;
	};

export const DialogPanel = D.Content;
export const DialogPanelContent = D.Body;
export const DialogPanelFooter = D.Footer;

export function Dialog(props: ParentProps<DialogProps>) {
	const local = props;
	const content = pickProps(props, "aria-label", "data-cui-density", "onOpenAutoFocus", "onCloseAutoFocus", "onEscapeKeyDown", "onPointerDownOutside", "onFocusOutside", "onInteractOutside");
	const others = omit(props, "size", "chrome", "children", "title", "icon", "description", "closeLabel", "mount", "classes", "aria-label", "data-cui-density", "onOpenAutoFocus", "onCloseAutoFocus", "onEscapeKeyDown", "onPointerDownOutside", "onFocusOutside", "onInteractOutside");
	return (
		<D.Root {...others}>
			<D.Portal mount={local.mount}>
				<D.Overlay class={local.classes?.overlay} />
				<D.Positioner size={local.size} class={local.classes?.positioner}>
					<D.Content {...content} size={local.size} chrome={local.chrome} class={local.classes?.panel}>
						<Show when={local.title}>
							{title => (
							<D.Header icon={local.icon} class={local.classes?.header} classes={local.classes}>
								<D.Title class={local.classes?.title}>{title()}</D.Title>
								<D.CloseButton aria-label={local.closeLabel} class={local.classes?.closeButton} />
							</D.Header>
							)}
						</Show>
						<Show when={local.description}>
							{description => <D.Description class={local.classes?.description}>{description()}</D.Description>}
						</Show>
						{local.children}
					</D.Content>
				</D.Positioner>
			</D.Portal>
		</D.Root>
	);
}
