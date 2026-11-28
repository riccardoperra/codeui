import { cleanup, fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { userEvent } from "vitest/browser";
import {
	HoverCard,
	HoverCardContent,
	HoverCardGroup,
	HoverCardItem,
	HoverCardList,
	HoverCardTrigger,
} from "../src/components/HoverCard/HoverCard";
import { expectDismissed, press, tick } from "./helpers";

afterEach(cleanup);

const card = () => document.querySelector<HTMLElement>("[data-cui=hovercard-content]");

function renderCard(props: { openDelay?: number; closeDelay?: number } = {}) {
	render(() => (
		<HoverCardGroup>
			<HoverCard {...props}>
				<HoverCardTrigger href="#thread">Fix flaky test</HoverCardTrigger>
				<HoverCardContent>Opened 2 hours ago by Codex</HoverCardContent>
			</HoverCard>
		</HoverCardGroup>
	));
	return screen.getByRole("link", { name: "Fix flaky test" });
}

it("opens on keyboard focus without motion and closes on Escape, keeping focus", async () => {
	const trigger = renderCard({ openDelay: 0 });
	trigger.focus();
	await waitFor(() => expect(card()).toHaveTextContent("Opened 2 hours ago by Codex"));
	const content = card()!;
	expect(content).toHaveAttribute("data-motion", "none");
	expect(document.activeElement).toBe(trigger);
	press("Escape");
	await tick();
	await expectDismissed(content);
	expect(document.activeElement).toBe(trigger);
});

it("stays dismissed when layout exposes the trigger under a stationary pointer", async () => {
	render(() => (
		<div style={{ position: "relative", width: "160px" }}>
			<HoverCardGroup>
				<HoverCard openDelay={0}>
					<HoverCardTrigger href="#thread" style={{ display: "block" }}>
						Thread
					</HoverCardTrigger>
					<HoverCardContent>Thread details</HoverCardContent>
				</HoverCard>
			</HoverCardGroup>
			<button style={{ position: "absolute", inset: 0 }}>Cover</button>
		</div>
	));
	const cover = screen.getByRole("button", { name: "Cover" });
	const trigger = screen.getByRole("link", { name: "Thread" });
	await userEvent.hover(cover);
	press("Tab");
	trigger.focus();
	await waitFor(() => expect(card()).toHaveTextContent("Thread details"));
	const content = card()!;
	press("Escape");
	await expectDismissed(content);

	const entered = vi.fn();
	trigger.addEventListener("pointerenter", entered, { once: true });
	cover.style.pointerEvents = "none";
	await waitFor(() => expect(entered).toHaveBeenCalledOnce());
	expect(card()).toBeNull();
	expect(trigger).toHaveFocus();
});

it("opens when the pointer rests on the trigger", async () => {
	const trigger = renderCard({ openDelay: 0 });
	await userEvent.hover(trigger);
	await waitFor(() => expect(card()).toBeInTheDocument());
	expect(card()).not.toHaveAttribute("data-motion");
});

it("waits 500ms before opening by default", async () => {
	const trigger = renderCard();
	trigger.focus();
	await new Promise(resolve => setTimeout(resolve, 300));
	expect(card()).toBeNull();
	await waitFor(() => expect(card()).toBeInTheDocument(), { timeout: 1000 });
});

it("opens on click without waiting for the delay", async () => {
	const trigger = renderCard();
	fireEvent.click(trigger);
	await waitFor(() => expect(card()).toBeInTheDocument(), { timeout: 200 });
});

it("opens on the first tap and follows the link on the next one", async () => {
	const trigger = renderCard();
	fireEvent.pointerDown(trigger, { pointerType: "touch" });
	const first = new MouseEvent("click", { bubbles: true, cancelable: true });
	trigger.dispatchEvent(first);
	expect(first.defaultPrevented).toBe(true);
	await waitFor(() => expect(card()).toBeInTheDocument());
	fireEvent.pointerDown(trigger, { pointerType: "touch" });
	const second = new MouseEvent("click", { bubbles: true, cancelable: true });
	trigger.dispatchEvent(second);
	expect(second.defaultPrevented).toBe(false);
	expect(card()).toBeInTheDocument();
});

it("sits on the right of the trigger by default", async () => {
	const trigger = renderCard({ openDelay: 0 });
	trigger.focus();
	await waitFor(() => {
		const content = card()!.getBoundingClientRect();
		const anchor = trigger.getBoundingClientRect();
		expect(content.left).toBeGreaterThanOrEqual(anchor.right);
	});
});

it("lists entries one per line with indent for nesting", async () => {
	render(() => (
		<HoverCard defaultOpen>
			<HoverCardTrigger href="#tasks">3 tasks</HoverCardTrigger>
			<HoverCardContent>
				<HoverCardList aria-label="Tasks">
					<HoverCardItem identifier="T-1">Parent</HoverCardItem>
					<HoverCardItem identifier="T-2" depth={1}>
						Child
					</HoverCardItem>
				</HoverCardList>
			</HoverCardContent>
		</HoverCard>
	));
	const list = await screen.findByRole("list", { name: "Tasks" });
	const items = screen.getAllByRole("listitem");
	expect(list).toHaveAttribute("data-cui", "hovercard-list");
	expect(items).toHaveLength(2);
	expect(items[1].style.getPropertyValue("--cui-hovercard-item-depth")).toBe("1");
	expect(items[0].style.getPropertyValue("--cui-hovercard-item-depth")).toBe("");
	expect(items[1].querySelector("[data-cui=hovercard-item-id]")).toHaveTextContent("T-2");
	expect(items[1].querySelector("[data-cui=hovercard-item-title]")).toHaveTextContent(
		"Child",
	);
});

it("stays closed on hover, focus and click while open is false", async () => {
	render(() => (
		<HoverCardGroup>
			<HoverCard open={false} openDelay={0}>
				<HoverCardTrigger href="#thread">Fix flaky test</HoverCardTrigger>
				<HoverCardContent>Opened 2 hours ago by Codex</HoverCardContent>
			</HoverCard>
		</HoverCardGroup>
	));
	const trigger = screen.getByRole("link", { name: "Fix flaky test" });
	for (let round = 0; round < 2; round++) {
		fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
		fireEvent.pointerMove(trigger, { pointerType: "mouse" });
		trigger.focus();
		fireEvent.click(trigger);
		await tick();
		expect(card()).toBeNull();
		fireEvent.pointerLeave(trigger, { pointerType: "mouse" });
		trigger.blur();
		await tick();
	}
});

it("does not open an empty card when the card has no content", async () => {
	render(() => (
		<HoverCardGroup>
			<HoverCard openDelay={0}>
				<HoverCardTrigger href="#thread">Fix flaky test</HoverCardTrigger>
			</HoverCard>
		</HoverCardGroup>
	));
	const trigger = screen.getByRole("link", { name: "Fix flaky test" });
	fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
	fireEvent.pointerMove(trigger, { pointerType: "mouse" });
	trigger.focus();
	fireEvent.click(trigger);
	await tick();
	expect(card()).toBeNull();
	expect(trigger).toHaveAttribute("data-closed");
});
