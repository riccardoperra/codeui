import { DatePicker } from "@codeui/solid/date-picker";

export default function Demo() {
	return (
		<DatePicker
			label="Due date"
			selectionMode="single"
			placeholder="Choose a date"
			minValue={new Date(2026, 5, 1)}
			defaultValue={new Date(2026, 5, 10)}
		/>
	);
}
