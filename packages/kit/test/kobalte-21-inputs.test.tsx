import { cleanup, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { userEvent } from "vitest/browser";
import { Calendar } from "../src/ready/calendar";
import { DatePicker } from "../src/ready/date-picker";
import { OTPField } from "../src/ready/otp-field";
import { Rating } from "../src/ready/rating";
import { Search } from "../src/ready/search";
import { TimeField } from "../src/ready/time-field";

afterEach(cleanup);

const sameDay = (a: Date | undefined, b: Date) =>
	!!a &&
	a.getFullYear() === b.getFullYear() &&
	a.getMonth() === b.getMonth() &&
	a.getDate() === b.getDate();

describe("Calendar", () => {
	it("selects a day by click and moves between months", async () => {
		const onChange = vi.fn();
		render(() => (
			<Calendar
				aria-label="Due date"
				selectionMode="single"
				defaultFocusedValue={new Date(2026, 0, 15)}
				onChange={onChange}
			/>
		));
		expect(screen.getByRole("heading", { name: "January 2026" })).toBeVisible();
		// Kobalte hides the weekday row from assistive tech; each day cell carries its full date.
		expect(screen.getAllByRole("columnheader", { hidden: true })).toHaveLength(7);

		const day = document.querySelector<HTMLElement>(
			'[data-cui="calendar-cell-trigger"][data-value="2026-01-20"]',
		)!;
		await userEvent.click(day);
		expect(sameDay(onChange.mock.calls.at(-1)?.[0], new Date(2026, 0, 20))).toBe(true);
		expect(day).toHaveAttribute("data-selected");

		await userEvent.click(screen.getByRole("button", { name: "Next" }));
		expect(screen.getByRole("heading", { name: "February 2026" })).toBeVisible();
	});

	it("moves the focused day with the arrow keys", async () => {
		render(() => (
			<Calendar
				aria-label="Due date"
				selectionMode="single"
				defaultValue={new Date(2026, 0, 15)}
			/>
		));
		const day = document.querySelector<HTMLElement>(
			'[data-value="2026-01-15"][data-cui="calendar-cell-trigger"]',
		)!;
		day.focus();
		await userEvent.keyboard("{ArrowRight}");
		await waitFor(() =>
			expect(document.activeElement).toHaveAttribute("data-value", "2026-01-16"),
		);
	});

	it("washes the days between a range's ends and fills its ends", async () => {
		render(() => (
			<Calendar
				aria-label="Trip"
				selectionMode="range"
				defaultValue={{ start: new Date(2026, 0, 10), end: new Date(2026, 0, 13) }}
			/>
		));
		const root = document.querySelector('[data-cui="calendar"]');
		expect(root).toHaveAttribute("data-selection-mode", "range");
		const cell = (value: string) =>
			document.querySelector(`[data-cui="calendar-cell-trigger"][data-value="${value}"]`);
		expect(cell("2026-01-10")).toHaveAttribute("data-selection-start");
		expect(cell("2026-01-11")).toHaveAttribute("data-selected");
		expect(cell("2026-01-13")).toHaveAttribute("data-selection-end");
	});
});

describe("DatePicker", () => {
	it("shows the placeholder, picks a day and shows the formatted value", async () => {
		const onChange = vi.fn();
		render(() => (
			<DatePicker
				label="Due date"
				placeholder="Pick a date"
				selectionMode="single"
				placeholderValue={new Date(2026, 0, 1)}
				onChange={onChange}
			/>
		));
		const trigger = screen.getByRole("button", { name: /Due date/ });
		expect(trigger).toHaveTextContent("Pick a date");
		await userEvent.click(trigger);
		// A pointer open plays Pop, which starts transparent.
		const grid = await screen.findByRole("grid");
		await waitFor(() => expect(grid).toBeVisible());
		await waitFor(() =>
			expect(document.activeElement).toHaveAttribute("data-value", "2026-01-01"),
		);
		expect(
			document.querySelector('[data-cui="date-picker-content"]'),
		).toBeInTheDocument();
		await userEvent.click(
			document.querySelector<HTMLElement>(
				'[data-cui="calendar-cell-trigger"][data-value="2026-01-08"]',
			)!,
		);
		expect(sameDay(onChange.mock.calls.at(-1)?.[0], new Date(2026, 0, 8))).toBe(true);
		await waitFor(() => expect(screen.queryByRole("grid")).not.toBeInTheDocument());
		expect(trigger).not.toHaveTextContent("Pick a date");
	});
});

describe("TimeField", () => {
	it("steps the hour with the arrow keys", async () => {
		const onChange = vi.fn();
		render(() => (
			<TimeField
				label="Start"
				hourCycle={24}
				defaultValue={{ hour: 9, minute: 30 }}
				onChange={onChange}
			/>
		));
		const [hour] = screen.getAllByRole("spinbutton");
		hour.focus();
		await userEvent.keyboard("{ArrowUp}");
		expect(onChange).toHaveBeenLastCalledWith(
			expect.objectContaining({ hour: 10, minute: 30 }),
		);
	});
});

describe("OTPField", () => {
	it("draws each typed character in its slot and puts separators between groups", async () => {
		render(() => {
			const [value, setValue] = createSignal("");
			return (
				<OTPField
					label="Code"
					maxLength={6}
					groupSize={3}
					value={value()}
					onChange={setValue}
				/>
			);
		});
		const slots = () => [...document.querySelectorAll('[data-cui="otp-field-slot"]')];
		expect(slots()).toHaveLength(6);
		expect(document.querySelectorAll('[data-cui="otp-field-separator"]')).toHaveLength(1);
		screen.getByRole("textbox", { name: "Code" }).focus();
		await userEvent.keyboard("482");
		expect(slots().map(slot => slot.textContent)).toEqual(["4", "8", "2", "", "", ""]);
		expect(slots()[2]).toHaveAttribute("data-filled");
	});
});

describe("Search", () => {
	it("asks for suggestions as the user types and selects one", async () => {
		const onChange = vi.fn();
		const all = ["Apple", "Apricot", "Banana"];
		render(() => {
			const [options, setOptions] = createSignal<string[]>([]);
			return (
				<Search
					label="Fruit"
					placeholder="Search fruit"
					options={options()}
					onInputChange={text =>
						setOptions(
							all.filter(fruit => fruit.toLowerCase().startsWith(text.toLowerCase())),
						)
					}
					onChange={onChange}
					noResult="No fruit"
				/>
			);
		});
		const input = screen.getByRole("combobox", { name: "Fruit" });
		await userEvent.type(input, "ap");
		const options = await screen.findAllByRole("option");
		expect(options.map(option => option.textContent)).toEqual(["Apple", "Apricot"]);
		await userEvent.click(options[1]);
		expect(onChange).toHaveBeenLastCalledWith("Apricot");
	});
});

describe("Rating", () => {
	it("sets a value by click and by arrow key", async () => {
		const onChange = vi.fn();
		render(() => <Rating label="Quality" onChange={onChange} />);
		const stars = screen.getAllByRole("radio");
		expect(stars).toHaveLength(5);
		expect(screen.getByRole("radio", { name: "4 stars" })).toBe(stars[3]);
		await userEvent.click(stars[3]);
		expect(onChange).toHaveBeenLastCalledWith(4);
		expect(stars[0]).toHaveAttribute("data-highlighted");
		expect(stars[4]).not.toHaveAttribute("data-highlighted");
		stars[3].focus();
		await userEvent.keyboard("{ArrowRight}");
		expect(onChange).toHaveBeenLastCalledWith(5);
	});
});
