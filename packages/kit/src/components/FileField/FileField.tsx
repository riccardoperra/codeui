import { Tooltip } from "../Tooltip/Tooltip";
import "@codeui/styles/theme.css";
import "@codeui/styles/file-field.css";
import * as styles from "@codeui/styles/file-field";
import * as K from "@kobalte/core/file-field";
import type { PolymorphicProps } from "@kobalte/core/polymorphic";
import { createEffect, createUniqueId, Show, omit } from "solid-js";
import type { ComponentProps, JSX, ValidComponent } from "@solidjs/web";
import type { FieldContent } from "../../components/Field/createBaseFieldProps";
import { errorMessage } from "../../components/Field/FieldError/FieldError.css";
import { label as labelClass } from "../../components/Field/FieldLabel/FieldLabel.css";
import { description as descriptionClass } from "../../components/Field/FieldMessage/FieldMessage.css";
import { Button, type ButtonProps } from "../../components/Button/Button";
import { IconButton, type IconButtonProps } from "../../components/IconButton/IconButton";
import { CloseIcon } from "../../icons";
import { SvgIcon, type SvgIconProps } from "../../icons/SvgIcon";
import { mergeClasses } from "../../utils/css";

export type FileFieldDetails = K.Details;
export type FileFieldRejection = K.FileRejection;
export type FileFieldError = K.FileError;
export type FileFieldPart =
	| "root"
	| "label"
	| "dropzone"
	| "itemList"
	| "item"
	| "itemPreview"
	| "itemName"
	| "itemSize"
	| "itemDeleteTrigger"
	| "description"
	| "errorMessage";
export type FileFieldClasses = Partial<Record<FileFieldPart, string>>;

export type FileFieldRootProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.FileFieldRootProps<T>
>;
function Root<T extends ValidComponent = "div">(props: FileFieldRootProps<T>) {
	return (
		<K.Root<T>
			{...props}
			data-cui="file-field"
			class={mergeClasses(styles.root, props.class)}
		/>
	);
}

export type FileFieldLabelProps<T extends ValidComponent = "label"> = PolymorphicProps<
	T,
	K.FileFieldLabelProps<T>
>;
function Label<T extends ValidComponent = "label">(props: FileFieldLabelProps<T>) {
	const context = K.useFileFieldContext();
	return (
		<K.Label<T>
			for={`${context.inputId()}-input`}
			{...props}
			data-cui="file-field-label"
			class={mergeClasses(labelClass, props.class)}
		/>
	);
}

function UploadIcon(props: SvgIconProps) {
	return (
		<SvgIcon
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
			{...props}
		>
			<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
			<path d="m17 8-5-5-5 5M12 3v12" />
		</SvgIcon>
	);
}

function FileIcon(props: SvgIconProps) {
	return (
		<SvgIcon
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
			{...props}
		>
			<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
			<path d="M14 2v4a2 2 0 0 0 2 2h4" />
		</SvgIcon>
	);
}

export type FileFieldDropzoneProps<T extends ValidComponent = "div"> = PolymorphicProps<
	T,
	K.FileFieldDropzoneProps<T>
> & { children?: JSX.Element };
/** Opens the file picker on click, Enter or Space, and takes dropped files. Without children it shows an icon and a prompt. */
function Dropzone<T extends ValidComponent = "div">(props: FileFieldDropzoneProps<T>) {
	const local = props as FileFieldDropzoneProps<"div">;
	const others = omit(local, "class", "children");
	return (
		<K.Dropzone
			aria-label={undefined}
			{...others}
			data-cui="file-field-dropzone"
			class={mergeClasses(styles.dropzone, local.class)}
		>
			{local.children ?? (
				<>
					<UploadIcon class={styles.dropzoneIcon} />
					<span class={styles.dropzoneText}>Drop files or click to choose</span>
				</>
			)}
		</K.Dropzone>
	);
}

export type FileFieldTriggerProps = ButtonProps & K.FileFieldTriggerOptions;
/** A button that opens the file picker. */
function Trigger(props: FileFieldTriggerProps) {
	const others = omit(props, "class");
	return (
		<K.Trigger
			as={Button}
			size="sm"
			variant="secondary"
			{...(others as object)}
			data-cui="file-field-trigger"
			class={mergeClasses(styles.trigger, props.class)}
		/>
	);
}

export type FileFieldHiddenInputProps = K.FileFieldHiddenInputProps;
/** The native file input. Render it once; the dropzone and trigger open it. */
function HiddenInput(props: FileFieldHiddenInputProps) {
	const context = K.useFileFieldContext();
	createEffect(
		() =>
			[context.fileInputRef(), context.acceptedFiles.map(entry => entry.file)] as const,
		([input, files]) => {
			if (!input) return;
			const transfer = new DataTransfer();
			for (const file of files) transfer.items.add(file);
			input.files = transfer.files;
		},
	);
	return (
		<K.HiddenInput
			tabindex={-1}
			id={`${context.inputId()}-input`}
			{...props}
			data-cui="file-field-input"
		/>
	);
}

export type FileFieldItemListProps<T extends ValidComponent = "ul"> = PolymorphicProps<
	T,
	K.FileFieldItemListProps<T>
>;
/** One child per accepted file. */
function ItemList<T extends ValidComponent = "ul">(props: FileFieldItemListProps<T>) {
	return (
		<K.ItemList<T>
			{...props}
			data-cui="file-field-item-list"
			class={mergeClasses(styles.itemList, props.class)}
		/>
	);
}

export type FileFieldItemProps<T extends ValidComponent = "li"> = PolymorphicProps<
	T,
	K.FileFieldItemRootProps<T>
>;
function Item<T extends ValidComponent = "li">(props: FileFieldItemProps<T>) {
	return (
		<K.Item<T>
			{...props}
			data-cui="file-field-item"
			class={mergeClasses(styles.item, props.class)}
		/>
	);
}

export type FileFieldItemPreviewProps = ComponentProps<"div">;
/** The leading tile of an item. Put `ItemPreviewImage` or an icon inside it. */
function ItemPreview(props: FileFieldItemPreviewProps) {
	return (
		<div
			{...props}
			data-cui="file-field-item-preview"
			class={mergeClasses(styles.itemPreview, props.class)}
		/>
	);
}

export type FileFieldItemPreviewImageProps<T extends ValidComponent = "img"> =
	PolymorphicProps<T, K.FileFieldItemPreviewImageProps<T>>;
/** A thumbnail of an image file. Renders nothing for other types. */
function ItemPreviewImage<T extends ValidComponent = "img">(
	props: FileFieldItemPreviewImageProps<T>,
) {
	return (
		<K.ItemPreviewImage<T>
			alt=""
			{...props}
			data-cui="file-field-item-preview-image"
			class={mergeClasses(styles.itemPreviewImage, props.class)}
		/>
	);
}

export type FileFieldItemNameProps<T extends ValidComponent = "span"> = PolymorphicProps<
	T,
	K.FileFieldItemNameProps<T>
>;
function ItemName<T extends ValidComponent = "span">(props: FileFieldItemNameProps<T>) {
	return (
		<K.ItemName<T>
			{...props}
			data-cui="file-field-item-name"
			class={mergeClasses(styles.itemName, props.class)}
		/>
	);
}

export type FileFieldItemSizeProps<T extends ValidComponent = "span"> = PolymorphicProps<
	T,
	K.FileFieldItemSizeProps<T>
>;
function ItemSize<T extends ValidComponent = "span">(props: FileFieldItemSizeProps<T>) {
	return (
		<K.ItemSize<T>
			precision={1}
			{...props}
			data-cui="file-field-item-size"
			class={mergeClasses(styles.itemSize, props.class)}
		/>
	);
}

export type FileFieldItemDeleteTriggerProps = Omit<IconButtonProps, "aria-label"> &
	K.FileFieldItemDeleteTriggerOptions & {
		/** Accessible name. Defaults to "Remove file". */
		"aria-label"?: string;
		children?: JSX.Element;
	};
function ItemDeleteTrigger(props: FileFieldItemDeleteTriggerProps) {
	const others = omit(props, "class", "children", "aria-label");
	return (
		<Tooltip content={props["aria-label"] ?? "Remove file"}>
			<K.ItemDeleteTrigger
				as={IconButton}
				size="xs"
				variant="secondary"
				ghost
				{...(others as object)}
				aria-label={props["aria-label"] ?? "Remove file"}
				data-cui="file-field-item-delete-trigger"
				class={mergeClasses(styles.itemDeleteTrigger, props.class)}
			>
				{props.children ?? <CloseIcon />}
			</K.ItemDeleteTrigger>
		</Tooltip>
	);
}

export type FileFieldDescriptionProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.FileFieldDescriptionProps>;
function Description<T extends ValidComponent = "div">(
	props: FileFieldDescriptionProps<T>,
) {
	return (
		<K.Description<T>
			{...props}
			data-cui="file-field-description"
			class={mergeClasses(descriptionClass, props.class)}
		/>
	);
}

export type FileFieldErrorMessageProps<T extends ValidComponent = "div"> =
	PolymorphicProps<T, K.FileFieldErrorMessageProps>;
function ErrorMessage<T extends ValidComponent = "div">(
	props: FileFieldErrorMessageProps<T>,
) {
	return (
		<K.ErrorMessage<T>
			{...props}
			data-cui="file-field-error-message"
			class={mergeClasses(errorMessage, props.class)}
		/>
	);
}

export type FileFieldProps = K.FileFieldRootOptions &
	FieldContent & {
		/** Content of the dropzone. Defaults to an upload icon and a prompt. */
		prompt?: JSX.Element;
		class?: string;
		classes?: FileFieldClasses;
	};

function FileFieldComposite(props: FileFieldProps) {
	const generatedId = createUniqueId();
	const rootId = () => props.id ?? generatedId;
	const labelId = () => (props.label ? `${rootId()}-label` : undefined);
	const descriptionId = () => (props.description ? `${rootId()}-description` : undefined);
	const errorId = () =>
		props.validationState === "invalid" && props.errorMessage
			? `${rootId()}-error`
			: undefined;
	const describedBy = () =>
		[descriptionId(), errorId()].filter(Boolean).join(" ") || undefined;
	const others = omit(
		props,
		"id",
		"label",
		"description",
		"errorMessage",
		"prompt",
		"class",
		"classes",
	);
	return (
		<Root
			{...(others as FileFieldRootProps)}
			id={rootId()}
			aria-labelledby={labelId()}
			class={mergeClasses(props.classes?.root, props.class)}
		>
			<Show when={props.label}>
				{label => (
					<Label id={labelId()} class={props.classes?.label}>
						{label()}
					</Label>
				)}
			</Show>
			<Dropzone
				aria-describedby={describedBy()}
				aria-invalid={errorId() ? "true" : undefined}
				class={props.classes?.dropzone}
			>
				{props.prompt}
			</Dropzone>
			<HiddenInput
				name={props.name}
				aria-describedby={describedBy()}
				aria-invalid={errorId() ? "true" : undefined}
			/>
			<ItemList class={props.classes?.itemList}>
				{file => (
					<Item class={props.classes?.item}>
						<ItemPreview class={props.classes?.itemPreview}>
							<Show when={file.file.type.startsWith("image/")} fallback={<FileIcon />}>
								<ItemPreviewImage />
							</Show>
						</ItemPreview>
						<ItemName class={props.classes?.itemName} />
						<ItemSize class={props.classes?.itemSize} />
						<ItemDeleteTrigger
							aria-label={`Remove ${file.name}`}
							class={props.classes?.itemDeleteTrigger}
						/>
					</Item>
				)}
			</ItemList>
			<Show when={props.description}>
				{description => (
					<Description id={descriptionId()} class={props.classes?.description}>
						{description()}
					</Description>
				)}
			</Show>
			<Show when={props.errorMessage}>
				{message => (
					<ErrorMessage id={errorId()} class={props.classes?.errorMessage}>
						{message() as JSX.Element}
					</ErrorMessage>
				)}
			</Show>
		</Root>
	);
}

export const FileField = Object.assign(FileFieldComposite, {
	Root,
	Label,
	Dropzone,
	Trigger,
	HiddenInput,
	ItemList,
	Item,
	ItemPreview,
	ItemPreviewImage,
	ItemName,
	ItemSize,
	ItemDeleteTrigger,
	Description,
	ErrorMessage,
});
