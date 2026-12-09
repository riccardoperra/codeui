import {
	type Accessor,
	createEffect,
	createMemo,
	createSignal,
	createUniqueId,
	onCleanup,
	onSettled,
	Show,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { CloseIcon } from "../../icons/CloseIcon";
import { ToneIcon } from "../../icons/ToneIcon";
import { toastParts, toastStyles } from "../../parts/toast";
import { mergeClasses } from "../../utils/css";
import type { ToastContent, ToastEntry, ToastStore, ToastTheme } from "./controller";
import { createSwipe, type SwipeSide } from "./swipe";

/** Sonner unmounts 200ms after a toast starts to leave; Inkstone's leave is 200ms too. */
const TIME_BEFORE_UNMOUNT = 200;

export type ToastPlace = { index: number; offset: number; height: number };

export type ToastItemProps = {
	entry: ToastEntry;
	store: ToastStore;
	place: Accessor<ToastPlace | undefined>;
	count: Accessor<number>;
	limit: Accessor<number>;
	expanded: Accessor<boolean>;
	paused: Accessor<boolean>;
	swipeSides: Accessor<SwipeSide[]>;
	closeLabel: Accessor<string>;
	theme: Accessor<ToastTheme>;
	onHeight: (height: number | undefined) => void;
	onInteract: (interacting: boolean) => void;
};

function createPageScheme(element: () => HTMLElement | undefined) {
	const [scheme, setScheme] = createSignal<"light" | "dark">();
	onSettled(() => {
		const read = () => {
			const parent = element()?.parentElement;
			if (!parent) return;
			const value = [
				getComputedStyle(parent).colorScheme,
				parent.closest("[data-cui-theme]")?.getAttribute("data-cui-theme"),
			].find(value => value === "light" || value === "dark");
			setScheme(value as "light" | "dark" | undefined);
		};
		read();
		// Follow a theme switch while the toast is open: the app flips
		// `data-cui-theme`, a class or the system preference.
		const observer = new MutationObserver(read);
		const scopes = new Set([
			document.documentElement,
			document.body,
			element()?.parentElement?.closest("[data-cui-theme]"),
		]);
		for (const scope of scopes) {
			if (scope)
				observer.observe(scope, {
					attributes: true,
					attributeFilter: ["data-cui-theme", "class", "style"],
				});
		}
		const media = window.matchMedia?.("(prefers-color-scheme: dark)");
		media?.addEventListener?.("change", read);
		return () => {
			observer.disconnect();
			media?.removeEventListener?.("change", read);
		};
	});
	return scheme;
}

function createCloseTimer(props: ToastItemProps) {
	let remaining = 0;
	let lastTimer = -1;
	createEffect(
		() => ({
			paused: props.paused(),
			timer: props.entry.timer(),
			closing: props.entry.closing(),
			duration: props.entry.duration(),
		}),
		({ paused, timer, closing, duration }) => {
			if (timer !== lastTimer) {
				lastTimer = timer;
				remaining = duration;
			}
			if (paused || closing || !Number.isFinite(remaining)) return;
			const startedAt = Date.now();
			const id = window.setTimeout(props.entry.context.dismiss, remaining);
			return () => {
				window.clearTimeout(id);
				remaining -= Date.now() - startedAt;
			};
		},
	);
}

export function ToastItem(props: ToastItemProps) {
	const entry = props.entry;
	const options = entry.options;
	const classes = () => options().classes;
	const titleId = createUniqueId();
	const descriptionId = createUniqueId();
	const [element, setElement] = createSignal<HTMLElement>();
	const [mounted, setMounted] = createSignal(false);
	const pageScheme = createPageScheme(element);

	const place = createMemo<ToastPlace>(
		previous =>
			(entry.closing() && previous) || props.place() || previous || { index: 0, offset: 0, height: 0 },
	);
	const swipe = createSwipe({
		sides: props.swipeSides,
		onDismiss: entry.context.dismiss,
		onInteract: props.onInteract,
	});
	createCloseTimer(props);

	const render = (content: ToastContent) =>
		typeof content === "function" ? content(entry.context) : content;
	const title = createMemo(() => options().title);
	const icon = createMemo(() => {
		const { icon, tone } = options();
		return icon === undefined ? () => <ToneIcon tone={tone} /> : icon;
	});
	const hasIcon = () =>
		options().icon === undefined
			? (options().tone ?? "neutral") !== "neutral"
			: icon() != null && icon() !== false;
	const theme = () => {
		const theme = options().theme ?? props.theme();
		if (theme === "page") return undefined;
		if (theme !== "inverted") return theme;
		const page = pageScheme();
		return page && (page === "dark" ? "light" : "dark");
	};

	entry.rendered = true;
	onSettled(() => {
		const root = element();
		if (!root) return;
		props.onHeight(root.offsetHeight);
		const resize = new ResizeObserver(() => {
			if (!entry.closing()) props.onHeight(root.offsetHeight);
		});
		resize.observe(root);
		const frame = requestAnimationFrame(() => setMounted(true));
		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
		};
	});
	createEffect(entry.closing, closing => {
		if (!closing) return;
		props.onHeight(undefined);
		const id = window.setTimeout(() => props.store.remove(entry.id), TIME_BEFORE_UNMOUNT);
		return () => window.clearTimeout(id);
	});
	onCleanup(() => {
		entry.rendered = false;
		props.onHeight(undefined);
		if (entry.closing()) props.store.remove(entry.id);
	});

	const style = (): JSX.CSSProperties => ({
		"--cui-toast-index": String(place().index),
		"--cui-toast-offset": `${place().offset}px`,
		"--cui-toast-height": `${place().height}px`,
		"--cui-toast-z": String(props.count() - place().index),
		...options().style,
	});

	return (
		<div
			ref={setElement}
			role="status"
			aria-live={options().tone === "danger" ? "assertive" : "polite"}
			aria-atomic="true"
			aria-labelledby={title() != null ? titleId : undefined}
			aria-describedby={descriptionId}
			tabindex={0}
			data-cui={toastParts.root}
			data-tone={options().tone ?? "neutral"}
			data-cui-theme={theme()}
			data-mounted={mounted() ? "" : undefined}
			data-closed={entry.closing() ? "" : undefined}
			data-front={place().index === 0 ? "" : undefined}
			data-hidden={place().index >= props.limit() ? "" : undefined}
			data-expanded={props.expanded() ? "" : undefined}
			data-swiping={swipe.swiping() ? "" : undefined}
			data-swipe-out={swipe.swipedOut()}
			class={mergeClasses(toastStyles.root(), classes()?.root, options().class)}
			style={style()}
			onKeyDown={event => {
				if (event.key === "Escape") entry.context.dismiss();
			}}
			{...swipe.handlers}
		>
			<Show when={hasIcon()}>
				<span
					aria-hidden="true"
					data-cui={toastParts.icon}
					class={mergeClasses(toastStyles.icon(), classes()?.icon)}
				>
					{render(icon())}
				</span>
			</Show>
			<Show when={title() != null}>
				<div
					id={titleId}
					data-cui={toastParts.title}
					class={mergeClasses(toastStyles.title(), classes()?.title)}
				>
					{render(title())}
				</div>
			</Show>
			<div
				id={descriptionId}
				data-cui={toastParts.description}
				class={mergeClasses(toastStyles.description(), classes()?.description)}
			>
				{render(options().description)}
			</div>
			<Show when={options().action}>
				{action => (
					<button
						type="button"
						data-cui={toastParts.action}
						class={mergeClasses(toastStyles.action(), classes()?.action)}
						onClick={() => action().onClick(entry.context)}
					>
						{action().label}
					</button>
				)}
			</Show>
			<Show when={options().closeable ?? true}>
				<button
					type="button"
					aria-label={props.closeLabel()}
					data-cui={toastParts.closeButton}
					class={mergeClasses(toastStyles.closeButton(), classes()?.closeButton)}
					onClick={entry.context.dismiss}
				>
					<CloseIcon aria-hidden="true" />
				</button>
			</Show>
		</div>
	);
}
