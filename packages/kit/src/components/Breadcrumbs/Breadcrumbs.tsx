import { For, Show, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import "@codeui/styles/theme.css";
import "@codeui/styles/breadcrumbs.css";
import * as styles from "@codeui/styles/breadcrumbs";
import * as K from "@kobalte/core/breadcrumbs";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
function Link<T extends ValidComponent = "a">(
	props: PolymorphicProps<T, K.BreadcrumbsLinkProps<T>>,
) {
	return (
		<K.Link<T>
			{...props}
			data-cui="breadcrumbs-link"
			class={mergeClasses(styles.link, props.class)}
		/>
	);
}
function Root<T extends ValidComponent = "nav">(
	props: PolymorphicProps<T, K.BreadcrumbsRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="breadcrumbs"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}
function Separator<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.BreadcrumbsSeparatorProps<T>>,
) {
	return (
		<K.Separator<T>
			{...props}
			data-cui="breadcrumbs-separator"
			class={mergeClasses(styles.separator, props.class)}
		/>
	);
}

type BreadcrumbsRootProps = PolymorphicProps<"nav", K.BreadcrumbsRootProps<"nav">>;

export type BreadcrumbsItem = { label: JSX.Element; href?: string };
export type BreadcrumbsProps = Omit<BreadcrumbsRootProps, "children"> & {
	items: readonly BreadcrumbsItem[];
};

function ReadyBreadcrumbs(props: BreadcrumbsProps) {
	const root = omit(props, "items");
	return (
		<Root {...root}>
			<ol>
				<For each={props.items}>
					{(item, index) => {
						const current = () => index() === props.items.length - 1;
						return (
							<li>
								<Link href={current() ? undefined : item.href} current={current()}>
									{item.label}
								</Link>
								<Show when={!current()}>
									<Separator />
								</Show>
							</li>
						);
					}}
				</For>
			</ol>
		</Root>
	);
}

export const Breadcrumbs = Object.assign(ReadyBreadcrumbs, { Root, Link, Separator });
