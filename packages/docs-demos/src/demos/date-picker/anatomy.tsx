import { Calendar } from "@codeui/solid/calendar";
import { DatePicker } from "@codeui/solid/date-picker";

export default function Demo() {
	return (
		<DatePicker.Root open selectionMode="single" defaultValue={new Date(2026, 5, 10)}>
			<DatePicker.Label>Due date</DatePicker.Label>
			<DatePicker.Trigger />
			<DatePicker.Content onOpenAutoFocus={event => event.preventDefault()}>
				<DatePicker.Calendar>
					<Calendar.Header>
						<Calendar.PrevTrigger />
						<Calendar.Heading />
						<Calendar.NextTrigger />
					</Calendar.Header>
					<Calendar.Body>
						<Calendar.Month />
					</Calendar.Body>
				</DatePicker.Calendar>
			</DatePicker.Content>
		</DatePicker.Root>
	);
}
