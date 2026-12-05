import { callHandler } from "@kobalte/utils";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import * as dropdown from "@codeui/styles/dropdownmenu";
import { kobalteStyle } from "../../utils/kobalte-style";
import "@codeui/styles/theme.css";
import "@codeui/styles/context-menu.css";
import * as styles from "@codeui/styles/context-menu";
import * as K from "@kobalte/core/context-menu";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import {
	Arrow,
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
	Item,
	Portal,
} from "../../parts/menu";
function Content<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuContentProps<T>>,
) {
	return (
		<K.Content<T>
			{...props}
			style={kobalteStyle(props.style)}
			data-cui="context-menu-content"
			data-motion="none"
			class={mergeClasses(styles.content, dropdown.content, props.class)}
		/>
	);
}
function Root(props: Parameters<typeof K.Root>[0]) {
	return <K.Root {...props} />;
}
function Trigger<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.ContextMenuTriggerProps<T>>,
) {
	const local = props as PolymorphicProps<"div", K.ContextMenuTriggerProps<"div">>;
	const others = omit(local, "onKeyDown");
	const onKeyDown: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = event => {
		callHandler(event, local.onKeyDown);
		if (event.defaultPrevented || local.disabled || event.repeat) return;
		if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return;

		event.preventDefault();
		const target = event.currentTarget;
		const rect = target.getBoundingClientRect();
		target.dispatchEvent(
			new MouseEvent("contextmenu", {
				bubbles: true,
				cancelable: true,
				clientX: rect.left,
				clientY: rect.bottom,
			}),
		);
	};

	return (
		<K.Trigger
			tabindex={0}
			{...others}
			onKeyDown={onKeyDown}
			data-cui="context-menu-trigger"
			class={mergeClasses(styles.trigger, local.class)}
		/>
	);
}

export const ContextMenu = Object.assign(Root, {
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
	Portal,
	RadioGroup,
	RadioItem,
	Separator,
	Sub,
	SubContent,
	SubTrigger,
	Trigger,
});
export type ContextMenuProps = Parameters<typeof K.Root>[0];
