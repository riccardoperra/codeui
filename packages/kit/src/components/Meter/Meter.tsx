import { kobalteStyle } from "../../utils/kobalte-style";
import "@codeui/styles/theme.css";
import "@codeui/styles/meter.css";
import * as styles from "@codeui/styles/meter";
import * as K from "@kobalte/core/meter";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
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
	return (
		<K.Root<T>
			{...props}
			data-cui="meter"
			class={mergeClasses(styles.root, props.class)}
		/>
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

export type MeterProps = Omit<
	PolymorphicProps<"div", K.MeterRootProps<"div">>,
	"as" | "children"
> & {
	label?: JSX.Element;
	showValue?: boolean;
	classes?: Partial<Record<"fill" | "label" | "root" | "track" | "valueLabel", string>>;
};

function ReadyMeter(props: MeterProps) {
	const root = omit(props, "label", "classes", "class", "showValue");
	return (
		<Root {...root} class={mergeClasses(props.class, props.classes?.root)}>
			<Show when={props.label}>
				<Label class={props.classes?.label}>{props.label}</Label>
			</Show>
			<Show when={props.showValue}>
				<ValueLabel class={props.classes?.valueLabel} />
			</Show>
			<Track class={props.classes?.track}>
				<Fill class={props.classes?.fill} />
			</Track>
		</Root>
	);
}

export const Meter = Object.assign(ReadyMeter, { Root, Fill, Label, Track, ValueLabel });
