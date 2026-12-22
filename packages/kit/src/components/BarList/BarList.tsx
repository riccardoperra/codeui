import "@codeui/styles/theme.css";
import "@codeui/styles/bar-list.css";
import * as styles from "@codeui/styles/bar-list";
import { createNumberFormatter } from "@kobalte/core/i18n";
import type { ComponentProps, JSX } from "@solidjs/web";
import { createMemo, For, omit, Show } from "solid-js";
import { mergeClasses } from "../../utils/css";

export type BarListItem = {
	label: string;
	value: number;
	/** Makes the row a link. */
	href?: string;
	/** Icon or avatar before the label. */
	leading?: JSX.Element;
};
export type BarListPart = "root" | "item" | "bar" | "leading" | "label" | "value";
export type BarListProps = Omit<ComponentProps<"ol">, "children"> & {
	/** Names the list for assistive technology. */
	label: string;
	/** Rows in the order they show. The list does not sort them. */
	items: readonly BarListItem[];
	/** Formats every value. Defaults to a number in the current locale. */
	format?: (value: number) => string;
	classes?: Partial<Record<BarListPart, string>>;
};

/** A ranking. Each bar is relative to the largest item. */
export function BarList(props: BarListProps) {
	const others = omit(props, "label", "items", "format", "class", "classes");
	const formatter = createNumberFormatter(() => ({}));
	const format = (value: number) => props.format?.(value) ?? formatter().format(value);
	const largest = createMemo(() => Math.max(0, ...props.items.map(item => item.value)));
	const width = (value: number) => (largest() ? Math.max(0, value / largest()) * 100 : 0);
	return (
		<ol
			role="list"
			aria-label={props.label}
			{...others}
			data-cui="bar-list"
			class={mergeClasses(styles.root, props.classes?.root, props.class)}
		>
			<For each={props.items} keyed={false}>
				{item => (
					<li
						data-cui="bar-list-item"
						class={mergeClasses(styles.item, props.classes?.item)}
					>
						<span
							aria-hidden="true"
							data-cui="bar-list-bar"
							class={mergeClasses(styles.bar, props.classes?.bar)}
							style={{ "inline-size": `${width(item().value)}%` }}
						/>
						<Show when={item().leading}>
							{leading => (
								<span
									data-cui="bar-list-leading"
									class={mergeClasses(styles.leading, props.classes?.leading)}
								>
									{leading()}
								</span>
							)}
						</Show>
						<Show
							when={item().href}
							fallback={
								<span
									data-cui="bar-list-label"
									class={mergeClasses(styles.label, props.classes?.label)}
								>
									{item().label}
								</span>
							}
						>
							{href => (
								<a
									href={href()}
									data-cui="bar-list-label"
									class={mergeClasses(styles.label, props.classes?.label)}
								>
									{item().label}
								</a>
							)}
						</Show>
						<span
							data-cui="bar-list-value"
							class={mergeClasses(styles.value, props.classes?.value)}
						>
							{format(item().value)}
						</span>
					</li>
				)}
			</For>
		</ol>
	);
}
