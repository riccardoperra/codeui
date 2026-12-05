import { cleanup, render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { userEvent } from "vitest/browser";
import {
	CheckboxGroup,
	DateField,
	DatePicker,
	FileField,
	OTPField,
	PasswordInput,
	TimeField,
} from "../src";

afterEach(cleanup);

it("submits a segmented date and time through native FormData", () => {
	render(() => (
		<form aria-label="Schedule">
			<DateField label="Due date" name="date" defaultValue={new Date(2026, 11, 5)} />
			<TimeField
				label="Start time"
				name="time"
				hourCycle={24}
				forceLeadingZeros
				defaultValue={{ hour: 9, minute: 30 }}
			/>
		</form>
	));
	const form = screen.getByRole<HTMLFormElement>("form", { name: "Schedule" });
	const values = new FormData(form);
	expect(values.get("date")).toBe("2026-12-05");
	expect(values.get("time")).toBe("09:30");
});

it("opens a named date picker and restores focus on Escape", async () => {
	render(() => (
		<DatePicker
			label="Due date"
			selectionMode="single"
			defaultValue={new Date(2026, 11, 5)}
		/>
	));
	const trigger = screen.getByRole("button", { name: /Due date/ });
	trigger.focus();
	await userEvent.keyboard("{Enter}");
	expect(await screen.findByRole("grid")).toBeVisible();
	await userEvent.keyboard("{Escape}");
	await waitFor(() => expect(screen.queryByRole("grid")).not.toBeInTheDocument());
	expect(trigger).toHaveFocus();
});

it("enters an OTP through one controlled input and submits the completed code", async () => {
	let completed: string | undefined;
	render(() => {
		const [value, setValue] = createSignal("");
		return (
			<form aria-label="Verification">
				<OTPField
					label="Verification code"
					name="code"
					maxLength={4}
					value={value()}
					onChange={setValue}
					onComplete={code => (completed = code)}
				/>
			</form>
		);
	});
	const input = screen.getByRole("textbox", { name: "Verification code" });
	input.focus();
	await userEvent.keyboard("1234");
	const form = screen.getByRole<HTMLFormElement>("form", { name: "Verification" });
	expect(new FormData(form).get("code")).toBe("1234");
	expect(completed).toBe("1234");
});

it("reveals a password without replacing the input or losing the submitted value", async () => {
	render(() => (
		<form aria-label="Sign in">
			<PasswordInput label="Password" name="password" defaultValue="test-password" />
		</form>
	));
	const input = screen.getByLabelText("Password");
	expect(input).toHaveAttribute("type", "password");
	await userEvent.click(screen.getByRole("button", { name: "Show password" }));
	expect(screen.getByLabelText("Password")).toBe(input);
	expect(input).toHaveAttribute("type", "text");
	const form = screen.getByRole<HTMLFormElement>("form", { name: "Sign in" });
	expect(new FormData(form).get("password")).toBe("test-password");
	const toggle = screen.getByRole("button", { name: "Show password" });
	expect(toggle).toHaveAttribute("aria-pressed", "true");
	await userEvent.click(toggle);
	expect(input).toHaveAttribute("type", "password");
});

it("submits selected checkbox group values under the shared name", async () => {
	render(() => (
		<form aria-label="Preferences">
			<CheckboxGroup
				label="Notifications"
				name="notifications"
				defaultValue={["invites"]}
				options={[
					{ value: "exports", label: "Exports" },
					{ value: "invites", label: "Invites" },
				]}
			/>
		</form>
	));
	screen.getByRole("checkbox", { name: "Exports" }).focus();
	await userEvent.keyboard(" ");
	const form = screen.getByRole<HTMLFormElement>("form", { name: "Preferences" });
	expect(new FormData(form).getAll("notifications")).toEqual(["exports", "invites"]);
});

it("submits the accepted files and removes them from the native input", async () => {
	render(() => (
		<form aria-label="Upload">
			<FileField
				label="Attachments"
				description="Text files only"
				name="attachments"
				accept="text/plain"
			/>
		</form>
	));
	const group = screen.getByRole("group", { name: "Attachments" });
	const input = screen.getByLabelText<HTMLInputElement>("Attachments", {
		selector: "input",
	});
	expect(group).toContainElement(input);
	expect(
		screen.getByRole("button", { name: "Drop files or click to choose" }),
	).toHaveAccessibleDescription("Text files only");
	const file = new File(["Example"], "notes.txt", { type: "text/plain" });
	await userEvent.upload(input, file);
	expect(await screen.findByText("notes.txt")).toBeVisible();
	const form = screen.getByRole<HTMLFormElement>("form", { name: "Upload" });
	expect((new FormData(form).get("attachments") as File).name).toBe("notes.txt");

	await userEvent.click(screen.getByRole("button", { name: "Remove notes.txt" }));
	await waitFor(() => expect(input.files).toHaveLength(0));
});
