import { For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "@codeui/styles/theme.css";
import "@codeui/styles/steps.css";
import * as styles from "@codeui/styles/steps";
import * as K from "@kobalte/core/steps";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
function CompletedContent<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StepsCompletedContentProps<T>>,
) {
	return (
		<K.CompletedContent<T>
			{...props}
			data-cui="steps-completed-content"
			class={mergeClasses(styles.completedContent, props.class)}
		/>
	);
}
function Content<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StepsContentProps<T>>,
) {
	return (
		<K.Content<T>
			{...props}
			data-cui="steps-content"
			class={mergeClasses(styles.content, props.class)}
		/>
	);
}
function Indicator<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StepsIndicatorProps<T>>,
) {
	return (
		<K.Indicator<T>
			{...props}
			data-cui="steps-indicator"
			class={mergeClasses(styles.indicator, props.class)}
		/>
	);
}
function Item<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StepsItemProps<T>>,
) {
	return (
		<K.Item<T>
			{...props}
			data-cui="steps-item"
			class={mergeClasses(styles.item, props.class)}
		/>
	);
}
function List<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StepsListProps<T>>,
) {
	return (
		<K.List<T>
			{...props}
			data-cui="steps-list"
			class={mergeClasses(styles.list, props.class)}
		/>
	);
}
function NextTrigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.StepsNextTriggerProps<T>>,
) {
	return (
		<K.NextTrigger<T>
			{...props}
			data-cui="steps-next-trigger"
			class={mergeClasses(styles.nextTrigger, props.class)}
		/>
	);
}
function PrevTrigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.StepsPrevTriggerProps<T>>,
) {
	return (
		<K.PrevTrigger<T>
			{...props}
			data-cui="steps-prev-trigger"
			class={mergeClasses(styles.prevTrigger, props.class)}
		/>
	);
}
function Progress<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StepsProgressProps<T>>,
) {
	return (
		<K.Progress<T>
			{...props}
			data-cui="steps-progress"
			class={mergeClasses(styles.progress, props.class)}
		/>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StepsRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="steps"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}
function Separator<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.StepsSeparatorProps<T>>,
) {
	return (
		<K.Separator<T>
			{...props}
			data-cui="steps-separator"
			class={mergeClasses(styles.separator, props.class)}
		/>
	);
}
function Trigger<T extends ValidComponent = "button">(
	props: PolymorphicProps<T, K.StepsTriggerProps<T>>,
) {
	return (
		<K.Trigger<T>
			{...props}
			data-cui="steps-trigger"
			class={mergeClasses(styles.trigger, props.class)}
		/>
	);
}

export type StepsEntry = { title: JSX.Element; content: JSX.Element };
export type StepsProps = Omit<
	PolymorphicProps<"div", K.StepsRootProps<"div">>,
	"count" | "children"
> & {
	items: readonly StepsEntry[];
	completedContent?: JSX.Element;
	previousLabel?: JSX.Element;
	nextLabel?: JSX.Element;
};

function ReadySteps(props: StepsProps) {
	const root = omit(props, "items", "completedContent", "previousLabel", "nextLabel");
	return (
		<Root {...root} count={props.items.length}>
			<List>
				<For each={props.items}>
					{(item, index) => (
						<Item index={index()}>
							<Trigger>
								<Indicator>{index() + 1}</Indicator>
								{item.title}
							</Trigger>
						</Item>
					)}
				</For>
			</List>
			<For each={props.items}>
				{(item, index) => <Content index={index()}>{item.content}</Content>}
			</For>
			<Show when={props.completedContent}>
				<CompletedContent>{props.completedContent}</CompletedContent>
			</Show>
			<div class={styles.actions} data-cui="steps-actions">
				<Show when={props.previousLabel}>
					<PrevTrigger>{props.previousLabel}</PrevTrigger>
				</Show>
				<Show when={props.nextLabel}>
					<NextTrigger>{props.nextLabel}</NextTrigger>
				</Show>
			</div>
		</Root>
	);
}

export const Steps = Object.assign(ReadySteps, {
	Root,
	CompletedContent,
	Content,
	Indicator,
	Item,
	List,
	NextTrigger,
	PrevTrigger,
	Progress,
	Separator,
	Trigger,
});
