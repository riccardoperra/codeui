import { kobalteStyle } from "../../utils/kobalte-style";
import "@codeui/styles/theme.css";
import "@codeui/styles/meter.css";
import * as styles from "@codeui/styles/meter";
import * as K from "@kobalte/core/meter";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { createNumberFormatter } from "@kobalte/core/i18n";
import {
	createContext,
	createMemo,
	createUniqueId,
	omit,
	Show,
	useContext,
	type Accessor,
} from "solid-js";
import { ToneIcon } from "../../icons/ToneIcon";
import { mergeClasses } from "../../utils/css";
import type { ComponentProps, JSX, ValidComponent } from "@solidjs/web";
/** Turns a value into its place on the track, from 0 to 1. */
type Scale = (value: number) => number;
const ScaleContext = createContext<Accessor<Scale>>();

function Fill<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.MeterFillProps<T>>,
) {
	return (
		<K.Fill<T>
			{...props}
			style={kobalteStyle(props.style)}
			data-cui="meter-fill"
			class={mergeClasses(styles.fill, props.class)}
		/>
	);
}
function Label<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.MeterLabelProps<T>>,
) {
	return (
		<K.Label<T>
			{...props}
			data-cui="meter-label"
			class={mergeClasses(styles.label, props.class)}
		/>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.MeterRootProps<T>>,
) {
	const range = props as K.MeterRootOptions;
	const scale = (): Scale => value => {
		const min = range.minValue ?? 0;
		const max = range.maxValue ?? 100;
		return max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
	};
	return (
		<ScaleContext value={scale}>
			<K.Root<T>
				{...props}
				data-cui="meter"
				class={mergeClasses(styles.root, props.class)}
			/>
		</ScaleContext>
	);
}
function Track<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.MeterTrackProps<T>>,
) {
	return (
		<K.Track<T>
			{...props}
			data-cui="meter-track"
			class={mergeClasses(styles.track, props.class)}
		/>
	);
}
function ValueLabel<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.MeterValueLabelProps<T>>,
) {
	return (
		<K.ValueLabel<T>
			{...props}
			data-cui="meter-value-label"
			class={mergeClasses(styles.valueLabel, props.class)}
		/>
	);
}

export type MeterTargetProps = Omit<ComponentProps<"div">, "style"> & {
	/** Place of the mark, on the scale of the meter. */
	value: number;
	style?: JSX.CSSProperties;
};
/** A mark on the track. Name the target in the description or the value text. */
function Target(props: MeterTargetProps) {
	const scale = useContext(ScaleContext);
	const others = omit(props, "value", "class", "style");
	return (
		<div
			aria-hidden="true"
			{...others}
			data-cui="meter-target"
			class={mergeClasses(styles.target, props.class)}
			style={{
				"inset-inline-start": `${(scale?.()(props.value) ?? 0) * 100}%`,
				...props.style,
			}}
		/>
	);
}

export type MeterPart =
	"description" | "fill" | "label" | "root" | "target" | "track" | "valueLabel";
export type MeterProps = Omit<
	PolymorphicProps<"div", K.MeterRootProps<"div">>,
	"as" | "children"
> & {
	label?: JSX.Element;
	/** Shows the reading. On by default when `valueText` is set. */
	showValue?: boolean;
	/** The reading in its own words, such as "47 of 50". Also announced. */
	valueText?: string;
	/** Text under the track. */
	description?: JSX.Element;
	/** Draws a mark on the track at this value. */
	target?: number;
	/** From this value on, the fill turns to the caution tone and an alert icon joins the reading. */
	warnAt?: number;
	/** Announced before the reading once it reaches `warnAt`. */
	warningLabel?: string;
	classes?: Partial<Record<MeterPart, string>>;
};

function ReadyMeter(props: MeterProps) {
	const root = omit(
		props,
		"label",
		"classes",
		"class",
		"showValue",
		"valueText",
		"description",
		"target",
		"warnAt",
		"warningLabel",
		"getValueLabel",
	);
	const descriptionId = createUniqueId();
	const format = createNumberFormatter(() => ({ style: "percent" }));
	const warning = createMemo(
		() => props.warnAt !== undefined && (props.value ?? 0) >= props.warnAt,
	);
	const text = createMemo(() => {
		if (props.valueText !== undefined) return props.valueText;
		const min = props.minValue ?? 0;
		const max = props.maxValue ?? 100;
		const value = Math.min(max, Math.max(min, props.value ?? 0));
		return (
			props.getValueLabel?.({ value, min, max }) ??
			format().format(max > min ? (value - min) / (max - min) : 0)
		);
	});
	const showsValue = () => props.showValue ?? props.valueText !== undefined;
	const hasDescription = createMemo(() => Boolean(props.description));
	return (
		<Root
			aria-describedby={hasDescription() ? descriptionId : undefined}
			{...root}
			// Assistive technology reads a meter as one value, so the warning goes into its text.
			getValueLabel={() =>
				warning() ? `${props.warningLabel ?? "Near the limit"}: ${text()}` : text()
			}
			class={mergeClasses(props.class, props.classes?.root)}
		>
			<Show when={props.label}>
				{label => <Label class={props.classes?.label}>{label()}</Label>}
			</Show>
			<Show when={showsValue() || warning()}>
				<div
					data-cui="meter-value-label"
					class={mergeClasses(styles.valueLabel, props.classes?.valueLabel)}
				>
					<Show when={warning()}>
						<span aria-hidden="true" class={styles.warningIcon}>
							<ToneIcon tone="warning" />
						</span>
					</Show>
					{showsValue() ? text() : undefined}
				</div>
			</Show>
			<Track class={props.classes?.track}>
				<Fill data-warning={warning() ? "" : undefined} class={props.classes?.fill} />
				<Show when={props.target !== undefined}>
					<Target value={props.target!} class={props.classes?.target} />
				</Show>
			</Track>
			<Show when={props.description}>
				{description => (
					<div
						id={descriptionId}
						data-cui="meter-description"
						class={mergeClasses(styles.description, props.classes?.description)}
					>
						{description()}
					</div>
				)}
			</Show>
		</Root>
	);
}

export const Meter = Object.assign(ReadyMeter, {
	Root,
	Fill,
	Label,
	Target,
	Track,
	ValueLabel,
});
