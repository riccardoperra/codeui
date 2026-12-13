import "@codeui/styles/theme.css";
import "@codeui/styles/island.css";
import {
	islandParts,
	islandStyles,
	type IslandStyleOptions,
	type IslandContentStyleOptions,
} from "@codeui/styles/island";
import { dynamic, type ComponentProps, type ValidComponent } from "@solidjs/web";
import { omit } from "solid-js";
import { mergeClasses } from "../utils/css";

export { islandParts, islandStyles, type IslandPart } from "@codeui/styles/island";

type PartProps<T extends ValidComponent, Options> = Options & {
	as?: T;
} & Omit<ComponentProps<T>, keyof Options | "as">;

export type RootProps<T extends ValidComponent = "div"> = PartProps<T, IslandStyleOptions>;
export type ContentProps<T extends ValidComponent = "div"> = PartProps<T, IslandContentStyleOptions>;

export function Root<T extends ValidComponent = "div">(props: RootProps<T>) {
	const others = omit(props, "as", "class", "variant");
	const Element = dynamic(() => props.as ?? "div");
	return (
		<Element
			{...others}
			data-cui={islandParts.root}
			class={mergeClasses(islandStyles.root(), props.class)}
			data-variant={props.variant ?? "default"}
		/>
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
