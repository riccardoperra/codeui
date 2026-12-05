import { Calendar } from "@codeui/solid/calendar";

export default function Demo() {
	return (
		<Calendar
			aria-label="Export dates"
			selectionMode="range"
			defaultValue={{ start: new Date(2026, 5, 10), end: new Date(2026, 5, 13) }}
		/>
	);
}
