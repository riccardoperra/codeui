import { createBaseFieldProps, fieldStyles, textFieldStyles } from "@codeui/solid";

export default function BaseStyle() {
	const field = createBaseFieldProps({ size: "sm", variant: "filled" });
	return (
		<div class={fieldStyles.baseFieldTheme} style={{ width: "240px" }}>
			<input
				type="search"
				aria-label="Search snippets"
				placeholder="Search snippets"
				{...field.attributes}
				class={`${field.baseStyle()} ${textFieldStyles.textField}`}
			/>
		</div>
	);
}
