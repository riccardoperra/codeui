import { toaster as engine, useToastContext } from "@kobalte/core/toast";
import {
	type Accessor,
	createContext,
	createEffect,
	createMemo,
	createSignal,
	getOwner,
	onCleanup,
	onSettled,
	type Setter,
	Show,
	useContext,
	omit,
} from "solid-js";
import { type JSX, isServer } from "@solidjs/web";

import { ToneIcon } from "../../icons/ToneIcon";
import * as T from "../../parts/toast";
import { mergeClasses } from "../../utils/css";
import { Spinner } from "../Spinner/Spinner";
import { stackToasts } from "./stack";

/** Scoped to the controller that returned it. Two controllers can return the same id. */
export type ToastId = number;
export type ToastContext = { id: ToastId; dismiss: () => void };
export type ToastContent = JSX.Element | ((context: ToastContext) => JSX.Element);
export type ToastAction = {
	label: JSX.Element;
	/** The toast stays open. Call `context.dismiss()` to close it. */
	onClick: (context: ToastContext) => void;
};

export type ToastOptions = {
	title?: ToastContent;
	description: ToastContent;
	tone?: T.ToastTone;
	/** Replaces the tone icon. `null` hides it. Neutral has no tone icon. */
	icon?: ToastContent;
	action?: ToastAction;
	/** Shows the close button. Defaults to true. */
	closeable?: boolean;
	/** Milliseconds before the toast closes. `Infinity` keeps it open. */
	duration?: number;
	/**
	 * The toast's theme. `inverted` (the default) uses the opposite of the
	 * theme around the toaster, as CodeImage does: a light card on a dark
	 * page. `page` follows the page. `light` and `dark` force one.
	 */
	theme?: "light" | "dark" | "inverted" | "page";
	class?: string;
	classes?: T.ToastClasses;
	style?: JSX.CSSProperties;
};

export type ToastPromiseOptions<D> = {
	loading: ToastOptions;
	success: ToastOptions | ((data: D) => ToastOptions);
	error: ToastOptions | ((error: unknown) => ToastOptions);
};

export interface ToastController {
	/** Ties the controller to its `<Toaster />`. */
	readonly regionId: string;
	show(options: ToastOptions): ToastId;
	/** Merges into the open toast. A new duration restarts its timer. */
	update(id: ToastId, options: Partial<ToastOptions>): void;
	/** Closes with the exit animation. */
	dismiss(id: ToastId): void;
	/** Dismisses every toast of this controller. */
	clear(): void;
	/**
	 * Shows `loading` until the promise settles, then `success` or `error` in
	 * the same toast. Loading stays open and shows a spinner unless its options
	 * say otherwise.
	 */
	promise<D>(
		promise: Promise<D> | (() => Promise<D>),
		options: ToastPromiseOptions<D>,
	): ToastId;
}

export type CreateToasterOptions = {
	/** Default milliseconds before a toast closes. Defaults to 5000. */
	duration?: number;
};

type Entry = {
	options: Accessor<ToastOptions>;
	setOptions: Setter<ToastOptions>;
	/** Changes when the close timer must restart. Remounts the toast. */
	timer: Accessor<number>;
	setTimer: Setter<number>;
	engineId: number;
	close?: () => void;
};

let regionCount = 0;

/**
 * Creates a toast controller for one `<Toaster />`. Each controller has its own
 * toasts, so create one per app or per region. On the server it shows nothing.
 * Created inside a component, it clears its toasts when that owner is disposed.
 */
export function createToaster(options: CreateToasterOptions = {}): ToastController {
	const regionId = `cui-toaster-${++regionCount}`;
	const entries = new Map<ToastId, Entry>();
	let lastId = 0;

	const durationOf = (toast: ToastOptions) => toast.duration ?? options.duration ?? 5000;

	const dismiss = (id: ToastId) => {
		const entry = entries.get(id);
		if (!entry) return;
		if (entry.close) return entry.close();
		entries.delete(id);
		engine.dismiss(entry.engineId);
	};

	const show = (toast: ToastOptions): ToastId => {
		const id = ++lastId;
		if (isServer) return id;
		const [options, setOptions] = createSignal(toast);
		const [timer, setTimer] = createSignal(0);
		const entry: Entry = { options, setOptions, timer, setTimer, engineId: 0 };
		const context: ToastContext = { id, dismiss: () => dismiss(id) };
		entries.set(id, entry);
		entry.engineId = engine.show(
			props => (
				<Show when={timer() + 1} keyed>
					{key => (
						<ReadyToast
							toastId={props.toastId}
							entry={entry}
							context={context}
							duration={durationOf(options())}
							replaced={key > 1}
							onClosed={() => entries.delete(id)}
						/>
					)}
				</Show>
			),
			{ region: regionId },
		);
		return id;
	};

	const replace = (id: ToastId, next: ToastOptions) => {
		const entry = entries.get(id);
		if (!entry) return;
		const restart = durationOf(next) !== durationOf(entry.options());
		entry.setOptions(next);
		if (restart) entry.setTimer(timer => timer + 1);
	};

	const controller: ToastController = {
		regionId,
		show,
		dismiss,
		update: (id, patch) => {
			const entry = entries.get(id);
			if (entry) replace(id, { ...entry.options(), ...patch });
		},
		clear: () => [...entries.keys()].forEach(dismiss),
		promise<D>(
			input: Promise<D> | (() => Promise<D>),
			{ loading, success, error }: ToastPromiseOptions<D>,
		) {
			const id = show({ duration: Infinity, icon: () => <Spinner />, ...loading });
			new Promise<D>(resolve =>
				resolve(typeof input === "function" ? input() : input),
			).then(
				data =>
					replace(id, {
						tone: "success",
						...(typeof success === "function" ? success(data) : success),
					}),
				reason =>
					replace(id, {
						tone: "danger",
						...(typeof error === "function" ? error(reason) : error),
					}),
			);
			return id;
		},
	};

	if (getOwner()) onCleanup(controller.clear);
	return controller;
}

const ToasterContext = createContext<{ closeLabel: () => string }>();

function ReadyToast(props: {
	toastId: number;
	entry: Entry;
	context: ToastContext;
	duration: number;
	replaced: boolean;
	onClosed: () => void;
}) {
	const toaster = useContext(ToasterContext);
	const options = props.entry.options;
	const classes = () => options().classes;
	const title = createMemo(() => options().title);
	const description = createMemo(() => options().description);
	const icon = createMemo(() => {
		const { icon, tone } = options();
		return icon === undefined ? () => <ToneIcon tone={tone} /> : icon;
	});
	const hasIcon = () =>
		options().icon === undefined
			? (options().tone ?? "neutral") !== "neutral"
			: icon() != null && icon() !== false;
	const render = (content: ToastContent) =>
		typeof content === "function" ? content(props.context) : content;

	let element: HTMLElement | undefined;
	const [pageScheme, setPageScheme] = createSignal<"light" | "dark">();
	onSettled(() => {
		const read = () => {
			const parent = element?.parentElement;
			if (!parent) return;
			const scheme = [
				getComputedStyle(parent).colorScheme,
				parent.closest("[data-cui-theme]")?.getAttribute("data-cui-theme"),
			].find(value => value === "light" || value === "dark");
			setPageScheme(scheme as "light" | "dark" | undefined);
		};
		read();
		// Follow a theme switch while the toast is open: the app flips
		// `data-cui-theme`, a class or the system preference.
		const observer = new MutationObserver(read);
		const scopes = new Set([
			document.documentElement,
			document.body,
			element?.parentElement?.closest("[data-cui-theme]"),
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
	const theme = () => {
		const theme = options().theme ?? "inverted";
		if (theme === "page") return undefined;
		if (theme !== "inverted") return theme;
		const page = pageScheme();
		return page && (page === "dark" ? "light" : "dark");
	};
	onCleanup(() => {
		if (element?.hasAttribute("data-closed")) props.onClosed();
	});

	return (
		<T.Root
			ref={element}
			toastId={props.toastId}
			tone={options().tone}
			persistent={!Number.isFinite(props.duration)}
			duration={Number.isFinite(props.duration) ? props.duration : undefined}
			data-cui-theme={theme()}
			data-cui-replaced={props.replaced ? "" : undefined}
			class={mergeClasses(classes()?.root, options().class)}
			style={options().style}
		>
			<CloseHandle entry={props.entry} />
			<Show when={hasIcon()}>
				<T.Icon class={classes()?.icon}>{render(icon())}</T.Icon>
			</Show>
			<Show when={title() != null}>
				<T.Title class={classes()?.title}>{render(title())}</T.Title>
			</Show>
			<T.Description class={classes()?.description}>
				{render(description())}
			</T.Description>
			<Show when={options().action}>
				{action => (
					<T.Action
						class={classes()?.action}
						onClick={() => action().onClick(props.context)}
					>
						{action().label}
					</T.Action>
				)}
			</Show>
			<Show when={options().closeable ?? true}>
				<T.CloseButton
					class={classes()?.closeButton}
					aria-label={toaster?.closeLabel()}
				/>
			</Show>
		</T.Root>
	);
}

/** Lets `dismiss` close the mounted toast through the engine, so it plays its exit. */
function CloseHandle(props: { entry: Entry }) {
	const close = useToastContext().close;
	props.entry.close = close;
	onCleanup(() => {
		if (props.entry.close === close) props.entry.close = undefined;
	});
	return null;
}

export type ToasterProps = Omit<
	T.RegionProps,
	"regionId" | "duration" | "children" | "position"
> & {
	toaster: ToastController;
	/** Defaults to bottom center. */
	position?: T.ToastPosition;
	/** The close button's accessible name, in the app's language. */
	closeLabel: string;
	/**
	 * Lists every toast in full. By default the toasts stack like a deck,
	 * newest in front, and fan out while the pointer or focus is on them.
	 */
	expand?: boolean;
	/** Classes for the region and list. Per-toast classes go in the toast options. */
	classes?: Pick<T.ToastClasses, "region" | "list">;
};

/**
 * The region that shows one controller's toasts. Place it inside the app's
 * providers: toast content renders here and can read their context.
 */
export function Toaster(props: ToasterProps) {
	const others = omit(props, "toaster", "closeLabel", "classes", "class", "expand");
	let list: HTMLElement | undefined;
	createEffect(
		() => props.expand,
		expand => (expand || !list ? undefined : stackToasts(list)),
	);
	return (
		<ToasterContext value={{ closeLabel: () => props.closeLabel }}>
			<T.Region
				{...others}
				regionId={props.toaster.regionId}
				class={mergeClasses(props.classes?.region, props.class)}
			>
				<T.List
					ref={list}
					class={props.classes?.list}
					data-cui-stack={props.expand ? undefined : ""}
				/>
			</T.Region>
		</ToasterContext>
	);
}
