import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "@codeui/styles/theme.css";
import "@codeui/styles/collapsible.css";
import * as styles from "@codeui/styles/collapsible";
import * as K from "@kobalte/core/collapsible";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
import { createTransitionMotion, motionRef, PopMotionContext } from "../../utils/pop-motion";
function Content<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.CollapsibleContentProps<T>>,
) {
	const local = props as PolymorphicProps<"div", K.CollapsibleContentProps>;
	const collapsible = K.useCollapsibleContext();
	return (
		<K.Content
			{...omit(local, "ref")}
			ref={[motionRef(), local.ref]}
			inert={!collapsible.isOpen() || undefined}
			data-cui="collapsible-content"
			class={mergeClasses(styles.content, local.class)}
		/>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.CollapsibleRootProps<T>>,
) {
	const motion = createTransitionMotion(props);
	return (
		<PopMotionContext value={motion.setTarget}>
			<K.Root<T>
				{...props}
				forceMount={motion.forceMount()}
				onOpenChange={motion.onOpenChange}
				data-cui="collapsible"
				class={mergeClasses(styles.root, props.class)}
			/>
		</PopMotionContext>
	);
}
function Trigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.CollapsibleTriggerProps<T>>,
) {
	return (
		<K.Trigger<T>
			{...props}
			as={(props.as ?? "button") as T}
			data-cui="collapsible-trigger"
			class={mergeClasses(styles.trigger, props.class)}
		/>
	);
}

export type CollapsibleProps = Omit<
	PolymorphicProps<"div", K.CollapsibleRootProps<"div">>,
	"as"
> & {
	trigger: JSX.Element;
	classes?: Partial<Record<"root" | "trigger" | "content", string>>;
};

function ReadyCollapsible(props: CollapsibleProps) {
	const root = omit(props, "trigger", "classes", "class", "children");
	return (
		<Root {...root} class={mergeClasses(props.classes?.root, props.class)}>
			<Trigger class={props.classes?.trigger}>{props.trigger}</Trigger>
			<Content class={props.classes?.content}>{props.children}</Content>
		</Root>
	);
}

export const Collapsible = Object.assign(ReadyCollapsible, { Root, Content, Trigger });
