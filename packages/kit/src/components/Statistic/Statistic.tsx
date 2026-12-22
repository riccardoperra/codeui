import "@codeui/styles/theme.css";
import "@codeui/styles/statistic.css";
import * as styles from "@codeui/styles/statistic";
import { createNumberFormatter } from "@kobalte/core/i18n";
import { Polymorphic, type PolymorphicProps } from "@kobalte/core/polymorphic";
import * as K from "@kobalte/core/statistic";
import { visuallyHiddenStyles } from "@kobalte/utils";
import type { ComponentProps, JSX, ValidComponent } from "@solidjs/web";
import { createContext, createMemo, omit, Show, useContext } from "solid-js";
import { SvgIcon } from "../../icons/SvgIcon";
import { ToneIcon } from "../../icons/ToneIcon";
import { mergeClasses, toPx } from "../../utils/css";

export type StatisticSize = "sm" | "md" | "lg";
export type StatisticTrendTone = "neutral" | "danger";
export type StatisticPart =
	| "root"
	| "icon"
	| "label"
	| "action"
	| "value"
	| "unit"
	| "trend"
	| "description"
	| "visual";
export type StatisticClasses = Partial<Record<StatisticPart, string>>;

/** True inside a selectable statistic, where every part must be phrasing content. */
const ButtonContext = createContext(false);
const partElement = () => (useContext(ButtonContext) ? "span" : "div");

export type StatisticRootProps<T extends ValidComponent = "div"> = Omit<
	PolymorphicProps<T, K.StatisticRootProps<T>>,
	"onSelect"
> & {
	/** Size of the value. */
	size?: StatisticSize;
	/** Whether a selectable statistic is the current choice. */
	selected?: boolean;
	/** Turns the statistic into a button and receives its activation. */
	onSelect?: () => void;
};
function Root<T extends ValidComponent = "div">(props: StatisticRootProps<T>) {
	const local = props as StatisticRootProps;
	const others = omit(local, "size", "selected", "onSelect", "class");
	const shared = () => ({
		"data-cui": "statistic",
		"data-size": local.size ?? "md",
		class: mergeClasses(styles.root, local.class),
	});
	const selectable = createMemo(() => local.onSelect !== undefined);
	return (
		<Show
			when={selectable()}
			fallback={<K.Root role="group" {...others} {...shared()} />}
		>
			<ButtonContext value={true}>
				{/* A button takes its name from its content, so it reads the value as well as the label. */}
				<K.Root<"button">
					as="button"
					type="button"
					aria-labelledby={undefined}
					aria-describedby={undefined}
					{...(others as PolymorphicProps<"button", K.StatisticRootProps<"button">>)}
					{...shared()}
					aria-pressed={local.selected ? "true" : "false"}
					onClick={() => local.onSelect?.()}
				/>
			</ButtonContext>
		</Show>
	);
}

type PartProps = ComponentProps<"span">;
/** A decorative icon before the label. */
function Icon(props: PartProps) {
	return (
		<span
			aria-hidden="true"
			{...props}
			data-cui="statistic-icon"
			class={mergeClasses(styles.icon, props.class)}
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
/** A control or badge at the end of the label row. */
function Action(props: PartProps) {
	return (
		<span
			{...props}
			data-cui="statistic-action"
			class={mergeClasses(styles.action, props.class)}
		/>
	);
}
/** The unit after a value, smaller and in secondary text. */
function Unit(props: PartProps) {
	return (
		<span
			{...props}
			data-cui="statistic-unit"
			class={mergeClasses(styles.unit, props.class)}
		/>
	);
}

export type StatisticValueProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.StatisticValueProps<T>
> & {
	/** Unit shown after the value. */
	unit?: JSX.Element;
};
/** The figure. `children` take any content and win over `value`. */
function Value<T extends ValidComponent = "div">(props: StatisticValueProps<T>) {
	const local = props as StatisticValueProps;
	const as = partElement();
	const others = omit(local, "value", "formatOptions", "unit", "children", "class");
	const format = createNumberFormatter(() => local.formatOptions ?? {});
	return (
		<K.Value
			as={as as "div"}
			{...others}
			data-cui="statistic-value"
			class={mergeClasses(styles.value, local.class)}
		>
			{local.children ?? (local.value == null ? undefined : format().format(local.value))}
			<Show when={local.unit}>{unit => <Unit>{unit()}</Unit>}</Show>
		</K.Value>
	);
}

export type StatisticTrendTranslations = K.StatisticIntlTranslations & {
	/** Shown when `value` is `null`. */
	noComparison: string;
};
const translations: StatisticTrendTranslations = {
	increase: "increased by",
	decrease: "decreased by",
	noChange: "No change",
	noComparison: "Nothing to compare",
};
const percent: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 1 };

export type StatisticTrendProps<T extends ValidComponent = "div"> = Omit<
	PolymorphicProps<T, K.StatisticTrendProps<T>>,
	"value" | "translations"
> & {
	/** Change since the comparison, as a fraction by default. `null` means there is nothing to compare. */
	value: number | null;
	/** Text after the number, such as "since last week". */
	comparison?: JSX.Element;
	/** `danger` marks a change the user must notice. */
	tone?: StatisticTrendTone;
	translations?: Partial<StatisticTrendTranslations>;
};
/** The change since a comparison. `children` replace the arrow and the number. */
function Trend<T extends ValidComponent = "div">(props: StatisticTrendProps<T>) {
	const local = props as StatisticTrendProps;
	const as = partElement();
	const others = omit(
		local,
		"value",
		"formatOptions",
		"translations",
		"comparison",
		"tone",
		"children",
		"class",
	);
	const format = createNumberFormatter(() => local.formatOptions ?? percent);
	const text = (key: keyof StatisticTrendTranslations) =>
		local.translations?.[key] ?? translations[key];
	const amount = () => format().format(Math.abs(local.value ?? 0));
	// A change that rounds to zero is no change: never an arrow beside 0%.
	const direction = createMemo(() => {
		if (local.value === null) return undefined;
		if (amount() === format().format(0)) return "noChange";
		return local.value > 0 ? "increase" : "decrease";
	});
	const moved = createMemo(
		() => direction() === "increase" || direction() === "decrease",
	);
	return (
		<Polymorphic
			as={as}
			data-direction={direction()}
			{...others}
			data-cui="statistic-trend"
			data-tone={local.tone ?? "neutral"}
			class={mergeClasses(styles.trend, local.class)}
		>
			<Show
				when={moved()}
				fallback={<span>{text(local.value === null ? "noComparison" : "noChange")}</span>}
			>
				<span aria-hidden="true" class={styles.trendChange}>
					<Show when={local.children === undefined} fallback={local.children}>
						<Show when={local.tone === "danger"}>
							<ToneIcon tone="danger" />
						</Show>
						<SvgIcon
							viewBox="0 0 10 10"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path
								d={
									direction() === "decrease"
										? "M5 1.5v7M2 5.5l3 3 3-3"
										: "M5 8.5v-7M2 4.5l3-3 3 3"
								}
							/>
						</SvgIcon>
						{amount()}
					</Show>
				</span>
				<span style={visuallyHiddenStyles}>{`${text(direction()!)} ${amount()}`}</span>
			</Show>
			<Show when={local.value !== null && local.comparison}>
				{comparison => <span>{comparison()}</span>}
			</Show>
		</Polymorphic>
	);
}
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
/** An empty slot for the app's own chart. The kit draws none. */
function Visual(props: PartProps) {
	return (
		<span
			{...props}
			data-cui="statistic-visual"
			class={mergeClasses(styles.visual, props.class)}
		/>
	);
}

export type StatisticProps = Omit<StatisticRootProps, "as" | "children"> & {
	icon?: JSX.Element;
	label?: JSX.Element;
	/** A control or badge at the end of the label row. */
	action?: JSX.Element;
	/** A number is formatted for the locale. Any other content renders as is. */
	value?: JSX.Element;
	unit?: JSX.Element;
	formatOptions?: Intl.NumberFormatOptions;
	trend?: StatisticTrendProps;
	description?: JSX.Element;
	/** Slot under the text, for a chart the app draws. */
	visual?: JSX.Element;
	/** `Statistic` parts, after the ones built from the props above. */
	children?: JSX.Element;
	classes?: StatisticClasses;
};

function ReadyStatistic(props: StatisticProps) {
	const root = omit(
		props,
		"icon",
		"label",
		"action",
		"value",
		"unit",
		"formatOptions",
		"trend",
		"description",
		"visual",
		"children",
		"classes",
		"class",
	);
	const value = createMemo(() => props.value);
	const hasValue = createMemo(() => value() !== undefined && value() !== null);
	return (
		<Root {...root} class={mergeClasses(props.class, props.classes?.root)}>
			<Show when={props.icon}>
				{icon => <Icon class={props.classes?.icon}>{icon()}</Icon>}
			</Show>
			<Show when={props.label}>
				{label => <Label class={props.classes?.label}>{label()}</Label>}
			</Show>
			<Show when={props.action}>
				{action => <Action class={props.classes?.action}>{action()}</Action>}
			</Show>
			<Show when={hasValue()}>
				<Value
					value={typeof value() === "number" ? (value() as number) : undefined}
					formatOptions={props.formatOptions}
					unit={props.unit}
					class={props.classes?.value}
				>
					{typeof value() === "number" ? undefined : value()}
				</Value>
			</Show>
			<Show when={props.trend}>
				{trend => (
					<Trend {...trend()} class={mergeClasses(trend().class, props.classes?.trend)} />
				)}
			</Show>
			<Show when={props.description}>
				{description => (
					<Description class={props.classes?.description}>{description()}</Description>
				)}
			</Show>
			<Show when={props.visual}>
				{visual => <Visual class={props.classes?.visual}>{visual()}</Visual>}
			</Show>
			{props.children}
		</Root>
	);
}

/** One figure with its label, unit, trend and context. */
export const Statistic = Object.assign(ReadyStatistic, {
	Root,
	Icon,
	Label,
	Action,
	Value,
	Unit,
	Trend,
	Description,
	Visual,
});

export type StatisticGroupProps = Omit<ComponentProps<"div">, "style"> & {
	style?: JSX.CSSProperties;
	/** Names the group for assistive technology. */
	label?: string;
	/** `tiles` gives each statistic its own fill. `plain` lays them out on the surface. */
	variant?: "tiles" | "plain";
	/** Narrowest a statistic gets before the row wraps. A number is in pixels. */
	minItemWidth?: number | string;
};
/** Lays statistics out in equal columns and wraps them by width. */
export function StatisticGroup(props: StatisticGroupProps) {
	const others = omit(props, "label", "variant", "minItemWidth", "class", "style");
	return (
		<div
			role="group"
			aria-label={props.label}
			{...others}
			data-cui="statistic-group"
			data-variant={props.variant ?? "tiles"}
			class={mergeClasses(styles.group, props.class)}
			style={{
				...(props.minItemWidth === undefined
					? undefined
					: {
							"--cui-statistic-group-min":
								typeof props.minItemWidth === "number"
									? toPx(props.minItemWidth)
									: props.minItemWidth,
						}),
				...props.style,
			}}
		/>
	);
}
