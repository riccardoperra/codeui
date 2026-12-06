import { TimeField } from "@codeui/solid/time-field";

export default function Demo() {
	return (
		<TimeField
			label="Start time"
			defaultValue={{ hour: 9, minute: 30 }}
			hourCycle={24}
			granularity="second"
			name="startTime"
		/>
	);
}
