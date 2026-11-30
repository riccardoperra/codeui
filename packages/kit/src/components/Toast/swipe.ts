import { type Accessor, createSignal } from "solid-js";

export type SwipeSide = "top" | "bottom" | "left" | "right";

const SWIPE_THRESHOLD = 45;
const SWIPE_VELOCITY = 0.11;

/** Follows Sonner's swipe: lock an axis, damp the wrong way, dismiss past 45px or a flick. */
const dampen = (delta: number) => delta * (1 / (1.5 + Math.abs(delta) / 20));

export function createSwipe(options: {
	sides: Accessor<SwipeSide[]>;
	onDismiss: (side: SwipeSide) => void;
	onInteract: (interacting: boolean) => void;
}) {
	const [swiping, setSwiping] = createSignal(false);
	const [swipedOut, setSwipedOut] = createSignal<SwipeSide>();
	let start: { x: number; y: number; time: number } | undefined;
	let axis: "x" | "y" | undefined;
	let amount = { x: 0, y: 0 };

	const apply = (element: HTMLElement) => {
		element.style.setProperty("--cui-toast-swipe-x", `${amount.x}px`);
		element.style.setProperty("--cui-toast-swipe-y", `${amount.y}px`);
	};

	const follow = (delta: number, forward: SwipeSide, backward: SwipeSide) => {
		const sides = options.sides();
		if (sides.includes(delta > 0 ? forward : backward)) return delta;
		return sides.includes(forward) || sides.includes(backward) ? dampen(delta) : 0;
	};

	const onPointerDown = (event: PointerEvent) => {
		if (event.button !== 0 || swipedOut()) return;
		if ((event.target as Element).closest("button, a, input, textarea, select")) return;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		start = { x: event.clientX, y: event.clientY, time: Date.now() };
		axis = undefined;
		options.onInteract(true);
	};

	const onPointerMove = (event: PointerEvent) => {
		if (!start) return;
		const x = event.clientX - start.x;
		const y = event.clientY - start.y;
		if (!axis && (Math.abs(x) > 1 || Math.abs(y) > 1)) axis = Math.abs(x) > Math.abs(y) ? "x" : "y";
		if (!axis) return;
		amount =
			axis === "x"
				? { x: follow(x, "right", "left"), y: 0 }
				: { x: 0, y: follow(y, "bottom", "top") };
		if (amount.x !== 0 || amount.y !== 0) setSwiping(true);
		apply(event.currentTarget as HTMLElement);
	};

	const onPointerUp = (event: PointerEvent) => {
		if (!start) return;
		const element = event.currentTarget as HTMLElement;
		const distance = axis === "x" ? amount.x : amount.y;
		const velocity = Math.abs(distance) / Math.max(1, Date.now() - start.time);
		const side: SwipeSide | undefined = axis
			? axis === "x"
				? distance > 0
					? "right"
					: "left"
				: distance > 0
					? "bottom"
					: "top"
			: undefined;
		start = undefined;
		options.onInteract(false);
		setSwiping(false);
		if (
			side &&
			options.sides().includes(side) &&
			(Math.abs(distance) >= SWIPE_THRESHOLD || velocity > SWIPE_VELOCITY)
		) {
			setSwipedOut(side);
			options.onDismiss(side);
			return;
		}
		amount = { x: 0, y: 0 };
		apply(element);
	};

	return {
		swiping,
		swipedOut,
		handlers: {
			onPointerDown,
			onPointerMove,
			onPointerUp,
			onPointerCancel: onPointerUp,
		},
	};
}
