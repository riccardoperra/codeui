import "@codeui/styles/theme.css";
import "@codeui/styles/segment-bar.css";
import * as styles from "@codeui/styles/segment-bar";
import { createNumberFormatter } from "@kobalte/core/i18n";
import type { ComponentProps } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";
import { mergeClasses } from "../../utils/css";

export type SegmentBarItem = {
	label: string;
	value: number;
	/** Colour of the segment and its legend mark. Defaults to a step of the text colour. */
	color?: string;
};
export type SegmentBarPart = "root" | "bar" | "segment" | "legend" | "legendItem";
export type SegmentBarProps = Omit<ComponentProps<"div">, "children"> & {
	/** Names the bar for assistive technology. */
	label: string;
	items: readonly SegmentBarItem[];
	/** The whole. Without it, the items add up to the whole. */
	total?: number;
	/** Formats every value. Defaults to a number in the current locale. */
	format?: (value: number) => string;
	/** What the legend lists under the bar. */
	legend?: "values" | "names" | "none";
	classes?: Partial<Record<SegmentBarPart, string>>;
};

const steps = 4;
const colorOf = (item: SegmentBarItem, index: number) =>
	item.color ?? `var(--cui-segment-bar-color-${Math.min(index, steps - 1) + 1})`;

/** The parts of one whole, or how much of a capacity each part takes. */
export function SegmentBar(props: SegmentBarProps) {
	const others = omit(
		props,
		"label",
		"items",
		"total",
		"format",
		"legend",
		"class",
		"classes",
	);
	const formatter = createNumberFormatter(() => ({}));
	const format = (value: number) => props.format?.(value) ?? formatter().format(value);
	const size = (item: SegmentBarItem) => Math.max(0, item.value);
	const whole = createMemo(() =>
		Math.max(
			props.total ?? 0,
			props.items.reduce((sum, item) => sum + size(item), 0),
		),
	);
	const legend = () => props.legend ?? "values";
	const description = () =>
		`${props.label}: ${props.items.map(item => `${item.label} ${format(item.value)}`).join(", ")}`;
	return (
		<div
			{...others}
			data-cui="segment-bar"
			class={mergeClasses(styles.root, props.classes?.root, props.class)}
		>
			{/* A legend with the values already says everything the bar shows. */}
			<div
				role={legend() === "values" ? undefined : "img"}
				aria-hidden={legend() === "values" ? "true" : undefined}
				aria-label={legend() === "values" ? undefined : description()}
				data-cui="segment-bar-bar"
				class={mergeClasses(styles.bar, props.classes?.bar)}
			>
				<For each={props.items} keyed={false}>
					{(item, index) => (
						<Show when={size(item()) > 0}>
							<span
								data-cui="segment-bar-segment"
								class={mergeClasses(styles.segment, props.classes?.segment)}
								style={{
									"inline-size": `${(size(item()) / whole()) * 100}%`,
									background: colorOf(item(), index),
								}}
							/>
						</Show>
					)}
				</For>
			</div>
			<Show when={legend() !== "none"}>
				<ul
					role="list"
					aria-label={props.label}
					aria-hidden={legend() === "names" ? "true" : undefined}
					data-cui="segment-bar-legend"
					data-legend={legend()}
					class={mergeClasses(styles.legend, props.classes?.legend)}
				>
					<For each={props.items} keyed={false}>
						{(item, index) => (
							<li
								data-cui="segment-bar-legend-item"
								class={mergeClasses(styles.legendItem, props.classes?.legendItem)}
							>
								<span
									aria-hidden="true"
									class={styles.legendMark}
									style={{ background: colorOf(item(), index) }}
								/>
								{item().label}
								<Show when={legend() === "values"}>
									<span class={styles.legendValue}>{format(item().value)}</span>
								</Show>
							</li>
						)}
					</For>
				</ul>
			</Show>
		</div>
	);
}
