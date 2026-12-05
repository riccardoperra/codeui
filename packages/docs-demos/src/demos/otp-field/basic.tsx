import { OTPField } from "@codeui/solid/otp-field";

export default function Demo() {
	return <OTPField label="Verification code" name="code" maxLength={6} groupSize={3} />;
}
