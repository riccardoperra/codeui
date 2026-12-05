import { CheckboxGroup } from "@codeui/solid/checkbox-group";

export default function Demo() {
	return (
		<CheckboxGroup
			label="Email updates"
			name="updates"
			options={[
				{ value: "exports", label: "Export completed" },
				{ value: "invite", label: "Workspace invitations" },
			]}
			defaultValue={["invite"]}
			orientation="horizontal"
		/>
	);
}
