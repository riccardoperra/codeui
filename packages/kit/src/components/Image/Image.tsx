import "@codeui/styles/theme.css";
import "@codeui/styles/image.css";
import * as styles from "@codeui/styles/image";
import * as K from "@kobalte/core/image";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import type { ValidComponent } from "@solidjs/web";
import { mergeClasses } from "../../utils/css";
function Fallback<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.ImageFallbackProps<T>>,
) {
	return (
		<K.Fallback<T>
			{...props}
			data-cui="image-fallback"
			class={mergeClasses(styles.fallback, props.class)}
		/>
	);
}
function Img<T extends ValidComponent = "img">(
	props: PolymorphicProps<T, K.ImageImgProps<T>>,
) {
	return (
		<K.Img<T>
			{...props}
			data-cui="image-img"
			class={mergeClasses(styles.img, props.class)}
		/>
	);
}
function Root<T extends ValidComponent = "span">(
	props: PolymorphicProps<T, K.ImageRootProps<T>>,
) {
	return (
		<K.Root<T>
			{...props}
			data-cui="image"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}

export const Image = Object.assign(Root, { Root, Fallback, Img });
export type ImageProps<T extends ValidComponent = "span"> = PolymorphicProps<
	T,
	K.ImageRootProps<T>
>;
