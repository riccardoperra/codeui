import { DateField } from "@codeui/solid/date-field";

export default function Demo() {
	return (
		<DateField
			label="Due date"
			name="dueDate"
			variant="inline"
			defaultValue={new Date(2026, 5, 10)}
		/>
	);
}
