import "@codeui/styles/theme.css";
import "@codeui/styles/icon.css";
import { FlowProps, omit } from "solid-js";
import { JSX } from "@solidjs/web";
import { mergeClasses } from "../utils/css";
import * as styles from "./icon.css";

export type SvgIconProps = JSX.IntrinsicElements["svg"] & {
	size?: string;
};

export function SvgIcon(props: FlowProps<SvgIconProps>) {
	const others = omit(props, "class", "size", "children", "style");
	const mergedStyles = () => {
		const { size, style } = props;
		if (!size) return style;
		if (typeof style === "string") return `${style};--cui-icon-size:${size}`;
		return { ...style, "--cui-icon-size": size };
	};

	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			style={mergedStyles()}
			class={mergeClasses(styles.icon, props.class)}
			{...others}
		>
			{props.children}
		</svg>
	);
}
