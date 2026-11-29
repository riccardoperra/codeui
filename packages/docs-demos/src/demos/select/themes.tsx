import { Select } from "@codeui/solid";

const fonts = ["JetBrains Mono", "Fira Code", "Source Code Pro"];

export default function SelectThemesDemo() {
	return (
		<>
			<Select aria-label="Font" label="Filled" options={fonts} defaultValue="Fira Code" variant="filled" />
			<Select aria-label="Font" label="Inline" options={fonts} defaultValue="Fira Code" variant="inline" />
		</>
	);
}
