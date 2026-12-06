import { FileField } from "@codeui/solid/file-field";

export default function Demo() {
	return (
		<FileField
			label="Reference images"
			accept="image/*"
			maxFiles={2}
			multiple
			description="Choose up to two images."
		/>
	);
}
