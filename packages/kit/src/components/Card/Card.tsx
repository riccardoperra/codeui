import { Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "@codeui/styles/theme.css";
import "@codeui/styles/card.css";
import * as styles from "@codeui/styles/card";
import * as K from "@kobalte/core/card";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
function Content<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.CardContentProps<T>>,
) {
	return (
		<K.Content<T>
			{...props}
			data-cui="card-content"
			class={mergeClasses(styles.content, props.class)}
		/>
	);
}
function Description<T extends ValidComponent = "p">(
	props: PolymorphicProps<T, K.CardDescriptionProps<T>>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="card-description"
			class={mergeClasses(styles.description, props.class)}
		/>
	);
}
function Footer<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.CardFooterProps<T>>,
) {
	return (
		<K.Footer<T>
			{...props}
			data-cui="card-footer"
			class={mergeClasses(styles.footer, props.class)}
		/>
	);
}
function Header<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.CardHeaderProps<T>>,
) {
	return (
		<K.Header<T>
			{...props}
			data-cui="card-header"
			class={mergeClasses(styles.header, props.class)}
		/>
	);
}
function HeaderAction<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.CardHeaderActionProps<T>>,
) {
	return (
		<K.HeaderAction<T>
			{...props}
			data-cui="card-header-action"
			class={mergeClasses(styles.headerAction, props.class)}
		/>
	);
}
function Root<T extends ValidComponent = "div">(
	props: PolymorphicProps<T, K.CardRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="card"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}
function Title<T extends ValidComponent = "h3">(
	props: PolymorphicProps<T, K.CardTitleProps<T>>,
) {
	return (
		<K.Title<T>
			{...props}
			data-cui="card-title"
			class={mergeClasses(styles.title, props.class)}
		/>
	);
}

export type CardProps = Omit<PolymorphicProps<"div", K.CardRootProps<"div">>, "title"> & {
	title?: JSX.Element;
	description?: JSX.Element;
	headerAction?: JSX.Element;
	footer?: JSX.Element;
};

function ReadyCard(props: CardProps) {
	const root = omit(props, "title", "description", "headerAction", "footer", "children");
	return (
		<Root {...root}>
			<Show when={props.title || props.description || props.headerAction}>
				<Header>
					<Show when={props.title}>
						<Title>{props.title}</Title>
					</Show>
					<Show when={props.description}>
						<Description>{props.description}</Description>
					</Show>
					<Show when={props.headerAction}>
						<HeaderAction>{props.headerAction}</HeaderAction>
					</Show>
				</Header>
			</Show>
			<Show when={props.children}>
				<Content>{props.children}</Content>
			</Show>
			<Show when={props.footer}>
				<Footer>{props.footer}</Footer>
			</Show>
		</Root>
	);
}

export const Card = Object.assign(ReadyCard, {
	Root,
	Content,
	Description,
	Footer,
	Header,
	HeaderAction,
	Title,
});
