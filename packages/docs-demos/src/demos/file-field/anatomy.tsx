import { FileField } from "@codeui/solid/file-field";

export default function Demo() {
	return (
		<FileField.Root disabled>
			<FileField.Label>Reference images</FileField.Label>
			<FileField.Dropzone />
			<FileField.ItemList>{() => null}</FileField.ItemList>
			<FileField.Description>Choose up to two images.</FileField.Description>
		</FileField.Root>
	);
}
