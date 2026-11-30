import { type Accessor, createSignal, getOwner, onCleanup, type Setter } from "solid-js";
import { type JSX, isServer } from "@solidjs/web";
import type * as T from "../../parts/toast";
import { Spinner } from "../Spinner/Spinner";

/** Scoped to the controller that returned it. Two controllers can return the same id. */
export type ToastId = number;
export type ToastContext = { id: ToastId; dismiss: () => void };
export type ToastContent = JSX.Element | ((context: ToastContext) => JSX.Element);
export type ToastAction = {
	label: JSX.Element;
	/** The toast stays open. Call `context.dismiss()` to close it. */
	onClick: (context: ToastContext) => void;
};

/**
 * `page` follows the theme around the toaster. `inverted` uses its opposite,
 * as CodeImage does: a light card on a dark page. `light` and `dark` force one.
 */
export type ToastTheme = "light" | "dark" | "inverted" | "page";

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
	/** Overrides the `Toaster` theme for this toast. */
	theme?: ToastTheme;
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

export type ToastEntry = {
	id: ToastId;
	context: ToastContext;
	options: Accessor<ToastOptions>;
	setOptions: Setter<ToastOptions>;
	duration: Accessor<number>;
	/** Changes when the close timer must restart. */
	timer: Accessor<number>;
	setTimer: Setter<number>;
	closing: Accessor<boolean>;
	setClosing: Setter<boolean>;
	/** Set while a `<Toaster />` renders the toast, so dismiss can wait for its exit. */
	rendered: boolean;
};

export type ToastStore = {
	toasts: Accessor<ToastEntry[]>;
	remove(id: ToastId): void;
};

const stores = new WeakMap<ToastController, ToastStore>();

export function toastStore(controller: ToastController): ToastStore {
	const store = stores.get(controller);
	if (!store) throw new Error("Toaster needs a controller from createToaster().");
	return store;
}

let regionCount = 0;

/**
 * Creates a toast controller for one `<Toaster />`. Each controller has its own
 * toasts, so create one per app or per region. On the server it shows nothing.
 * Created inside a component, it clears its toasts when that owner is disposed.
 */
export function createToaster(options: CreateToasterOptions = {}): ToastController {
	const regionId = `cui-toaster-${++regionCount}`;
	const open = new Map<ToastId, ToastEntry>();
	const [toasts, setToasts] = createSignal<ToastEntry[]>([]);
	let lastId = 0;

	const durationOf = (toast: ToastOptions) => toast.duration ?? options.duration ?? 5000;
	const remove = (id: ToastId) => setToasts(list => list.filter(toast => toast.id !== id));

	const dismiss = (id: ToastId) => {
		const entry = open.get(id);
		if (!entry) return;
		open.delete(id);
		if (entry.rendered) entry.setClosing(true);
		else remove(id);
	};

	const show = (toast: ToastOptions): ToastId => {
		const id = ++lastId;
		if (isServer) return id;
		const [current, setOptions] = createSignal(toast);
		const [timer, setTimer] = createSignal(0);
		const [closing, setClosing] = createSignal(false);
		const entry: ToastEntry = {
			id,
			context: { id, dismiss: () => dismiss(id) },
			options: current,
			setOptions,
			duration: () => durationOf(current()),
			timer,
			setTimer,
			closing,
			setClosing,
			rendered: false,
		};
		open.set(id, entry);
		setToasts(list => [entry, ...list]);
		return id;
	};

	const replace = (id: ToastId, next: ToastOptions) => {
		const entry = open.get(id);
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
			const entry = open.get(id);
			if (entry) replace(id, { ...entry.options(), ...patch });
		},
		clear: () => [...open.keys()].forEach(dismiss),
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

	stores.set(controller, { toasts, remove });
	if (getOwner()) onCleanup(controller.clear);
	return controller;
}
