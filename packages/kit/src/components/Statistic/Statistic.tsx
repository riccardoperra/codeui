import "@codeui/styles/theme.css";
import "@codeui/styles/statistic.css";
import * as styles from "@codeui/styles/statistic";
import * as K from "@kobalte/core/statistic";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
function Description<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.StatisticDescriptionProps<T>>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="statistic-description"
			class={mergeClasses(styles.description, props.class)}
		/>
	);
}
function Label<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.StatisticLabelProps<T>>,
) {
	return (
		<K.Label<T>
			{...props}
			data-cui="statistic-label"
			class={mergeClasses(styles.label, props.class)}
		/>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StatisticRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="statistic"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}
function Trend<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StatisticTrendProps<T>>,
) {
	return (
		<K.Trend<T>
			{...props}
			data-cui="statistic-trend"
			class={mergeClasses(styles.trend, props.class)}
		/>
	);
}
function Value<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StatisticValueProps<T>>,
) {
	return (
		<K.Value<T>
			{...props}
			data-cui="statistic-value"
			class={mergeClasses(styles.value, props.class)}
		/>
	);
}

export type StatisticProps = Omit<
	PolymorphicProps<"div", K.StatisticRootProps<"div">>,
	"as" | "children"
> & {
	label?: JSX.Element;
	value: number;
	formatOptions?: Intl.NumberFormatOptions;
	description?: JSX.Element;
	trend?: PolymorphicProps<"div", K.StatisticTrendProps<"div">>;
	classes?: Partial<Record<"description" | "label" | "root" | "trend" | "value", string>>;
};

function ReadyStatistic(props: StatisticProps) {
	const root = omit(
		props,
		"label",
		"classes",
		"class",
		"description",
		"trend",
		"value",
		"formatOptions",
	);
	return (
		<Root {...root} class={mergeClasses(props.class, props.classes?.root)}>
			<Show when={props.label}>
				<Label class={props.classes?.label}>{props.label}</Label>
			</Show>
			<Value
				value={props.value}
				formatOptions={props.formatOptions}
				class={props.classes?.value}
			/>
			<Show when={props.description}>
				<Description class={props.classes?.description}>{props.description}</Description>
			</Show>
			<Show when={props.trend}>
				{trend => (
					<Trend {...trend()} class={mergeClasses(trend().class, props.classes?.trend)} />
				)}
			</Show>
		</Root>
	);
}

export const Statistic = Object.assign(ReadyStatistic, {
	Root,
	Description,
	Label,
	Trend,
	Value,
});
