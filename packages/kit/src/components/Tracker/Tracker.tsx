import "@codeui/styles/theme.css";
import "@codeui/styles/tracker.css";
import * as styles from "@codeui/styles/tracker";
import type { ComponentProps } from "@solidjs/web";
import { createMemo, createSignal, For, omit, Show } from "solid-js";
import { mergeClasses } from "../../utils/css";

export type TrackerState = "ok" | "warning" | "failed" | "none";
export type TrackerItem = {
	state: TrackerState;
	/** Read out for this mark. Name the time and the state, such as "3 days ago: outage". */
	label: string;
};
export type TrackerPart = "root" | "label" | "readout" | "marks" | "mark";
export type TrackerProps = Omit<ComponentProps<"div">, "children"> & {
	label: string;
	/** Shown until the user points at a mark, such as "99.2% uptime". */
	summary: string;
	/** Oldest first. */
	items: readonly TrackerItem[];
	classes?: Partial<Record<TrackerPart, string>>;
};

/** One mark per check, day or run. Point at a mark, or use the arrow keys, to read it. */
export function Tracker(props: TrackerProps) {
	const others = omit(props, "label", "summary", "items", "class", "classes");
	const [picked, setPicked] = createSignal<number>();
	const last = () => props.items.length - 1;
	// The list can shrink while a mark is picked.
	const active = createMemo(() => {
		const index = picked();
		return index === undefined || index > last() ? undefined : index;
	});
	const readout = () => {
		const index = active();
		return index === undefined ? props.summary : props.items[index]!.label;
	};
	const pick = (index: number) => setPicked(Math.min(last(), Math.max(0, index)));

	const onKeyDown = (event: KeyboardEvent) => {
		const from = active();
		const target = {
			ArrowLeft: (from ?? last() + 1) - 1,
			ArrowDown: (from ?? last() + 1) - 1,
			ArrowRight: (from ?? last()) + 1,
			ArrowUp: (from ?? last()) + 1,
			Home: 0,
			End: last(),
		}[event.key];
		if (event.key === "Escape" && from !== undefined) {
			// Closes the readout only, not the dialog around it.
			event.stopPropagation();
			setPicked(undefined);
		}
		if (target === undefined) return;
		event.preventDefault();
		pick(target);
	};
	const onPointer = (event: PointerEvent & { currentTarget: HTMLElement }) => {
		const box = event.currentTarget.getBoundingClientRect();
		pick(Math.floor(((event.clientX - box.left) / box.width) * props.items.length));
	};
	return (
		<div
			{...others}
			data-cui="tracker"
			class={mergeClasses(styles.root, props.classes?.root, props.class)}
		>
			<span
				data-cui="tracker-label"
				class={mergeClasses(styles.label, props.classes?.label)}
			>
				{props.label}
			</span>
			<span
				data-cui="tracker-readout"
				class={mergeClasses(styles.readout, props.classes?.readout)}
			>
				{readout()}
			</span>
			<Show when={props.items.length > 0}>
				<div
					role="slider"
					tabindex={0}
					aria-readonly="true"
					aria-label={props.label}
					aria-valuemin={1}
					aria-valuemax={props.items.length}
					aria-valuenow={(active() ?? last()) + 1}
					aria-valuetext={readout()}
					data-cui="tracker-marks"
					class={mergeClasses(styles.marks, props.classes?.marks)}
					onKeyDown={onKeyDown}
					onPointerDown={onPointer}
					onPointerMove={onPointer}
					onPointerLeave={event => {
						// A finger leaves as soon as it lifts. Keep what it picked until the focus moves on.
						if (event.pointerType !== "touch") setPicked(undefined);
					}}
					onBlur={() => setPicked(undefined)}
				>
					<For each={props.items} keyed={false}>
						{(item, index) => (
							<span
								data-cui="tracker-mark"
								data-state={item().state}
								data-active={active() === index ? "" : undefined}
								class={mergeClasses(styles.mark, props.classes?.mark)}
							/>
						)}
					</For>
				</div>
			</Show>
		</div>
	);
}
