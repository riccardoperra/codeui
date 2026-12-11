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

const contentKeys = [
	"data-cui-density",
	"aria-label",
	"onOpenAutoFocus",
	"onCloseAutoFocus",
	"onEscapeKeyDown",
	"onPointerDownOutside",
	"onFocusOutside",
	"onInteractOutside",
] as const;

export function Dialog(props: ParentProps<DialogProps>) {
	const content = pickProps(props, ...contentKeys);
	const others = omit(
		props,
		"size",
		"chrome",
		"children",
		"title",
		"icon",
		"description",
		"closeLabel",
		"mount",
		"classes",
		...contentKeys,
	);
	return (
		<D.Root {...others}>
			<D.Portal mount={props.mount}>
				<D.Overlay class={props.classes?.overlay} />
				<D.Positioner size={props.size} class={props.classes?.positioner}>
					<D.Content {...content} size={props.size} chrome={props.chrome} class={props.classes?.panel}>
						<Show when={props.title}>
							{title => (
								<D.Header icon={props.icon} class={props.classes?.header} classes={props.classes}>
									<D.Title class={props.classes?.title}>{title()}</D.Title>
									<D.CloseButton aria-label={props.closeLabel} class={props.classes?.closeButton} />
								</D.Header>
							)}
						</Show>
						<Show when={props.description}>
							{description => <D.Description class={props.classes?.description}>{description()}</D.Description>}
						</Show>
						{props.children}
					</D.Content>
				</D.Positioner>
			</D.Portal>
		</D.Root>
	);
}
