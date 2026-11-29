import { OptionCardGroup } from "@codeui/solid";
export default function Invalid() {
	return <OptionCardGroup label="Colour mode" required validationState="invalid" errorMessage="Choose a colour mode." items={[
		{ value: "dark", label: "Dark" }, { value: "light", label: "Light" },
	]} />;
}
