import { PasswordInput } from "@codeui/solid/password-input";

export default function Demo() {
	return (
		<PasswordInput
			label="New password"
			description="Use at least 12 characters."
			name="password"
			autocomplete="new-password"
		/>
	);
}
