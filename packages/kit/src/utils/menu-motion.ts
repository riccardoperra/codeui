import { createContext, createSignal, onCleanup } from "solid-js";

export function createMenuMotionScope(
	present: () => boolean | undefined,
	forced: () => boolean | undefined,
) {
	const [submenus, setSubmenus] = createSignal<(() => boolean)[]>([], { ownedWrite: true });
	return {
		present,
		forced,
		submenuClosing: () => submenus().some(closing => closing()),
		registerSubmenu(closing: () => boolean) {
			setSubmenus(previous => [...previous, closing]);
			onCleanup(() => setSubmenus(previous => previous.filter(submenu => submenu !== closing)));
		},
	};
}

export const MenuMotionContext = createContext<ReturnType<typeof createMenuMotionScope> & {
	submenu?: boolean;
}>();
