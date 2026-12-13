import "@codeui/styles/theme.css";
import "@codeui/styles/island.css";
import {
	islandParts,
	islandStyles,
	type IslandStyleOptions,
	type IslandContentStyleOptions,
} from "@codeui/styles/island";
import { dynamic, type ComponentProps, type ValidComponent } from "@solidjs/web";
import { createContext, createMemo, omit, useContext, type Accessor } from "solid-js";
import { mergeClasses } from "../utils/css";

export { islandParts, islandStyles, type IslandPart } from "@codeui/styles/island";

type PartProps<T extends ValidComponent, Options> = Options & {
	as?: T;
} & Omit<ComponentProps<T>, keyof Options | "as">;

type Level = NonNullable<IslandStyleOptions["variant"]>;
const next = {
	inset: "main",
	main: "default",
	default: "raised",
	raised: "raised",
} as const satisfies Record<Level, Level>;
const ParentLevel = createContext<Accessor<Level> | null>(null);

export type RootProps<T extends ValidComponent = "div"> = PartProps<
	T,
	Omit<IslandStyleOptions, "variant"> & {
		variant?: Level | "auto";
	}
>;
export type ContentProps<T extends ValidComponent = "div"> = PartProps<
	T,
	IslandContentStyleOptions
>;

export function Root<T extends ValidComponent = "div">(props: RootProps<T>) {
	const parent = useContext(ParentLevel);
	const level = createMemo(() => {
		const variant = props.variant;
		if (variant && variant !== "auto") return variant;
		return parent ? next[parent()] : "main";
	});
	const others = omit(props, "as", "class", "variant");
	const Element = dynamic(() => props.as ?? "div");
	return (
		<ParentLevel value={level}>
			<Element
				{...others}
				data-cui={islandParts.root}
				class={mergeClasses(islandStyles.root(), props.class)}
				data-variant={level()}
				data-island-edge={parent?.() === level() ? "" : undefined}
			/>
		</ParentLevel>
	);
}

export function Content<T extends ValidComponent = "div">(props: ContentProps<T>) {
	const others = omit(props, "as", "class", "padding");
	const Element = dynamic(() => props.as ?? "div");
	return (
		<Element
			{...others}
			data-cui={islandParts.content}
			class={mergeClasses(islandStyles.content(), props.class)}
			data-padding={props.padding ?? "4"}
		/>
	);
}
