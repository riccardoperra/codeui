import { cleanup, render, screen, waitFor } from "@solidjs/testing-library";
import { userEvent } from "vitest/browser";
import { createSignal, createStore, type DiagnosticEvent, OBSERVE } from "solid-js";
import { attribution } from "solid-js/attribution";
import { Checkbox } from "../src/components/CheckBox/CheckBox";
import { CommandMenu } from "../src/components/CommandMenu/CommandMenu";
import { ContextMenu } from "../src/components/ContextMenu/ContextMenu";
import { NumberField } from "../src/components/NumberField/NumberField";
import { Sheet } from "../src/components/Sheet/Sheet";
import { TextArea } from "../src/components/TextArea/TextArea";
import { TextField } from "../src/components/TextField/TextField";
import { createToaster, Toaster } from "../src/components/Toast/Toaster";
import { press } from "./helpers";

let events: () => DiagnosticEvent[] = () => [];
let stop = () => {};

beforeEach(() => {
	stop = attribution.enable();
	const capture = OBSERVE?.diagnostics.capture();
	events = () => [...(capture?.events ?? [])];
});

afterEach(() => {
	cleanup();
	stop();
});

const report = (list: DiagnosticEvent[]) =>
	list.map(event => `${event.code} in ${event.ownerPath?.join(" > ") ?? "?"}`);

describe("Solid dev diagnostics", () => {
	it("captures diagnostics in this build", () => {
		expect(OBSERVE?.diagnostics).toBeDefined();
	});

	it("fields without a ref write nothing into their props", () => {
		const [args] = createStore({ label: "Field" });
		render(() => (
			<>
				<TextField {...args} />
				<TextArea {...args} />
				<NumberField {...args} />
				<Checkbox {...args} />
			</>
		));
		expect(report(events())).toEqual([]);
	});

	it("a toast reads its duration in a tracking scope", async () => {
		const toaster = createToaster();
		render(() => (
			<Toaster toaster={toaster} closeLabel="Close" aria-label="Notifications" />
		));
		toaster.show({
			title: "Saved",
			description: "Your changes are stored.",
			duration: 1000,
		});
		await screen.findByRole("status", { name: "Saved" });
		expect(report(events())).toEqual([]);
	});

	it("a sheet reads a reactive mount node in a tracking scope", () => {
		const host = document.createElement("section");
		document.body.append(host);
		const [mount] = createSignal(host);
		render(() => <Sheet open title="Layers" mount={mount()} modal={false} />);
		expect(host.querySelector("[data-contained]")).not.toBeNull();
		expect(report(events())).toEqual([]);
		host.remove();
	});

	it("a command menu reads its section label in a tracking scope", async () => {
		render(() => (
			<CommandMenu
				open
				onOpenChange={() => {}}
				title="Commands"
				onSelect={() => {}}
				items={[
					{
						id: "dark",
						textValue: "Dark",
						label: "Dark",
						group: "Themes",
						section: "Appearance",
					},
				]}
			/>
		));
		await screen.findByText("Appearance / Themes");
		const own = events().filter(event => event.ownerPath?.includes("<P.GroupLabel>"));
		expect(report(own)).toEqual([]);
	});

	it("a context menu closed from the keyboard does not rerun its motion effect", async () => {
		render(() => (
			<ContextMenu>
				<ContextMenu.Trigger>Preview</ContextMenu.Trigger>
				<ContextMenu.Portal>
					<ContextMenu.Content>
						<ContextMenu.Item>Copy name</ContextMenu.Item>
					</ContextMenu.Content>
				</ContextMenu.Portal>
			</ContextMenu>
		));
		await userEvent.click(screen.getByText("Preview"), { button: "right" });
		const menu = await screen.findByRole("menu");
		press("Escape");
		await waitFor(() => expect(menu).not.toBeInTheDocument());
		const own = events().filter(
			event =>
				event.code === "EFFECT_WRITES_OWN_SOURCE" &&
				event.ownerPath?.at(-2) === "<ContextMenu>",
		);
		expect(report(own)).toEqual([]);
	});
});
