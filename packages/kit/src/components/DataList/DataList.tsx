import "@codeui/styles/theme.css";
import "@codeui/styles/data-list.css";
import * as styles from "@codeui/styles/data-list";
import type { ComponentProps, JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { mergeClasses } from "../../utils/css";

export type DataListProps = ComponentProps<"dl"> & {
	/** `rows` puts each value at the end of its row. `columns` puts it under its label. */
	layout?: "rows" | "columns";
};
function Root(props: DataListProps) {
	const others = omit(props, "layout", "class");
	return (
		<dl
			{...others}
			data-cui="data-list"
			data-layout={props.layout ?? "rows"}
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}

export type DataListPart = "root" | "label" | "value";
export type DataListItemProps = Omit<ComponentProps<"div">, "children"> & {
	label: JSX.Element;
	/** The value. */
	children?: JSX.Element;
	classes?: Partial<Record<DataListPart, string>>;
};
/** One label and its value. */
function Item(props: DataListItemProps) {
	const others = omit(props, "label", "children", "class", "classes");
	return (
		<div
			{...others}
			data-cui="data-list-item"
			class={mergeClasses(styles.item, props.classes?.root, props.class)}
		>
			<dt
				data-cui="data-list-label"
				class={mergeClasses(styles.label, props.classes?.label)}
			>
				{props.label}
			</dt>
			<dd
				data-cui="data-list-value"
				class={mergeClasses(styles.value, props.classes?.value)}
			>
				{props.children}
			</dd>
		</div>
	);
}

/** Name and value pairs. */
export const DataList = Object.assign(Root, { Item });
