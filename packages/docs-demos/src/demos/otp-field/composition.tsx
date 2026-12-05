import { OTPField } from "@codeui/solid/otp-field";

export default function Demo() {
	return (
		<OTPField
			label="Verification code"
			name="code"
			maxLength={8}
			groupSize={4}
			description="Enter the eight digits from your email."
		/>
	);
}
