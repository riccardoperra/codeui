import { createMemo, createSignal, For, onSettled, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import * as styles from "../../components/Toast/Toast.css";
import { type ToastClasses, type ToastPosition, toastParts, toastStyles } from "../../parts/toast";
import { mergeClasses } from "../../utils/css";
import { type ToastController, type ToastId, type ToastTheme, toastStore } from "./controller";
import type { SwipeSide } from "./swipe";
import { ToastItem, type ToastPlace } from "./ToastItem";

export { createToaster } from "./controller";
export type {
	CreateToasterOptions,
	ToastAction,
	ToastContent,
	ToastContext,
	ToastController,
	ToastId,
	ToastOptions,
	ToastPromiseOptions,
	ToastTheme,
} from "./controller";

export type ToasterProps = Omit<JSX.HTMLAttributes<HTMLElement>, "children"> & {
	toaster: ToastController;
	/** Defaults to bottom center. */
	position?: ToastPosition;
	/** The close button's accessible name, in the app's language. */
	closeLabel: string;
	/** How many toasts show in the stack. Older ones wait hidden. Defaults to 3. */
	limit?: number;
	/**
	 * Keeps every toast fanned out. By default the toasts stack like a deck,
	 * newest in front, and fan out while the pointer or focus is on them.
	 */
	expand?: boolean;
	/** Keys that move focus to the toasts, as `KeyboardEvent` codes or modifier names. Defaults to alt+T. */
	hotkey?: string[];
	/** The theme of its toasts. A toast's own `theme` overrides it. Defaults to `page`. */
	theme?: ToastTheme;
	/** Classes for the region and list. Per-toast classes go in the toast options. */
	classes?: Pick<ToastClasses, "region" | "list">;
};

function swipeSides(position: ToastPosition): SwipeSide[] {
	const [y, x] = position.split("-") as ["top" | "bottom", "left" | "center" | "right"];
	return x === "center" ? [y] : [y, x];
}

function createDocumentHidden() {
	const [hidden, setHidden] = createSignal(false);
	onSettled(() => {
		const read = () => setHidden(document.hidden);
		read();
		document.addEventListener("visibilitychange", read);
		return () => document.removeEventListener("visibilitychange", read);
	});
	return hidden;
}

/**
 * The region that shows one controller's toasts. Place it inside the app's
 * providers: toast content renders here and can read their context.
 * Motion follows Sonner (emilkowalski/sonner, src/index.tsx and styles.css).
 */
export function Toaster(props: ToasterProps) {
	const store = toastStore(props.toaster);
	const others = omit(
		props,
		"toaster",
		"position",
		"closeLabel",
		"limit",
		"expand",
		"hotkey",
		"theme",
		"classes",
		"class",
		"aria-label",
	);
	const [heights, setHeights] = createSignal<ReadonlyMap<ToastId, number>>(new Map());
	const [hovered, setHovered] = createSignal(false);
	const [focused, setFocused] = createSignal(false);
	const [interacting, setInteracting] = createSignal(false);
	const [gap, setGap] = createSignal(0);
	const documentHidden = createDocumentHidden();
	let list: HTMLDivElement | undefined;

	const position = () => props.position ?? "bottom-center";
	const limit = () => props.limit ?? 3;
	const expanded = () => Boolean(props.expand) || hovered() || focused() || interacting();
	const paused = () => hovered() || focused() || interacting() || documentHidden();

	const layout = createMemo(() => {
		const places = new Map<ToastId, ToastPlace>();
		let offset = 0;
		let front = 0;
		store
			.toasts()
			.filter(toast => !toast.closing())
			.forEach((toast, index) => {
				const height = heights().get(toast.id) ?? 0;
				if (index === 0) front = height;
				places.set(toast.id, { index, offset, height });
				if (index < limit()) offset += height + gap();
			});
		return { places, front, total: Math.max(0, offset - gap()) };
	});

	const setHeight = (id: ToastId, height: number | undefined) =>
		setHeights(current => {
			if (current.get(id) === height) return current;
			const next = new Map(current);
			if (height === undefined) next.delete(id);
			else next.set(id, height);
			return next;
		});

	onSettled(() => {
		if (list) setGap(Number.parseFloat(getComputedStyle(list).rowGap) || 0);
		const hotkey = props.hotkey ?? ["altKey", "KeyT"];
		const onKeyDown = (event: KeyboardEvent) => {
			const pressed = hotkey.every(
				key => event[key as keyof KeyboardEvent] === true || event.code === key,
			);
			if (pressed) list?.focus({ preventScroll: true });
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	});

	return (
		<section
			{...others}
			role="region"
			aria-label={props["aria-label"] ?? "Notifications (alt+T)"}
			data-cui={toastParts.region}
			data-position={position()}
			class={mergeClasses(styles.region(), props.classes?.region, props.class)}
		>
			<div
				ref={list}
				tabindex={-1}
				data-cui={toastParts.list}
				data-cui-stack=""
				data-expanded={expanded() ? "" : undefined}
				data-empty={layout().places.size === 0 ? "" : undefined}
				class={mergeClasses(toastStyles.list(), props.classes?.list)}
				style={{
					"--cui-toast-front-height": `${layout().front}px`,
					"--cui-toast-stack-height": `${layout().total}px`,
				}}
				onPointerMove={() => setHovered(true)}
				onPointerLeave={() => setHovered(false)}
				onFocusIn={() => setFocused(true)}
				onFocusOut={event => {
					if (!list?.contains(event.relatedTarget as Node | null)) setFocused(false);
				}}
			>
				<For each={store.toasts()}>
					{toast => (
						<ToastItem
							entry={toast}
							store={store}
							place={() => layout().places.get(toast.id)}
							count={() => store.toasts().length}
							limit={limit}
							expanded={expanded}
							paused={paused}
							swipeSides={() => swipeSides(position())}
							closeLabel={() => props.closeLabel}
							theme={() => props.theme ?? "page"}
							onHeight={height => setHeight(toast.id, height)}
							onInteract={setInteracting}
						/>
					)}
				</For>
			</div>
		</section>
	);
}
