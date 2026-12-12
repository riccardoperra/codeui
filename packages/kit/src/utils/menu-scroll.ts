import { composeEventHandlers } from "@kobalte/utils";
import type { JSX } from "@solidjs/web";
import { pointerInitiated } from "./open-source";

const keepMenuItemVisible: JSX.FocusEventHandler<HTMLDivElement, FocusEvent> = event => {
	const { currentTarget: menu, target } = event;
	if (target === menu || pointerInitiated({ hover: true })) return;
	if (target.closest('[role="menu"]') !== menu || menu.scrollHeight <= menu.clientHeight) return;

	// Kobalte uses offsetHeight, which includes the fixed insets outside the scrollport.
	const top = menu.getBoundingClientRect().top + menu.clientTop;
	const bottom = top + menu.clientHeight;
	const item = target.getBoundingClientRect();
	if (item.top < top) menu.scrollTop += item.top - top;
	else if (item.bottom > bottom) menu.scrollTop += item.bottom - bottom;
};

export function menuFocusIn(handler: JSX.HTMLAttributes<HTMLDivElement>["onFocusIn"]) {
	return composeEventHandlers([handler, keepMenuItemVisible]);
}
