import { Calendar } from "@codeui/solid/calendar";

export default function ShowcaseCalendar() {
	return (
		<Calendar
			aria-label="Calendar"
			selectionMode="single"
			defaultValue={new Date(2026, 11, 8)}
		/>
	);
}
