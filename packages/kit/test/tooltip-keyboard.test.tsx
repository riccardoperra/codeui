import { cleanup, render, screen, waitFor } from "@solidjs/testing-library";
import { userEvent } from "vitest/browser";
import { Tooltip } from "../src/components/Tooltip/Tooltip";
import * as TooltipParts from "../src/parts/tooltip";
import { expectDismissed, press, tick } from "./helpers";

afterEach(cleanup);

it("opens on child keyboard focus and closes on Escape without moving focus", async () => {
	render(() => (
		<Tooltip content="Copy to clipboard">
			<button>Copy</button>
		</Tooltip>
	));
	const button = screen.getByRole("button", { name: "Copy" });
	button.focus();
	await tick();
	const tooltip = screen.getByRole("tooltip");
	expect(tooltip).toHaveTextContent("Copy to clipboard");
	expect(document.activeElement).toBe(button);
	press("Escape");
	await tick();
	await expectDismissed(tooltip);
	expect(document.activeElement).toBe(button);
});

it("stays dismissed when layout exposes its trigger under a stationary pointer", async () => {
	const entered = vi.fn();
	render(() => (
		<div style={{ position: "relative", display: "inline-block" }}>
			<TooltipParts.Root openDelay={0}>
				<TooltipParts.Trigger onPointerEnter={entered}>
					<button>Copy</button>
				</TooltipParts.Trigger>
				<TooltipParts.Portal>
					<TooltipParts.Content>Copy to clipboard</TooltipParts.Content>
				</TooltipParts.Portal>
			</TooltipParts.Root>
			<button style={{ position: "absolute", inset: 0 }}>Cover</button>
		</div>
	));
	const cover = screen.getByRole("button", { name: "Cover" });
	const button = screen.getByRole("button", { name: "Copy" });
	await userEvent.hover(cover);
	press("Tab");
	button.focus();
	const tooltip = await screen.findByRole("tooltip");
	press("Escape");
	await expectDismissed(tooltip);

	cover.style.pointerEvents = "none";
	await waitFor(() => expect(entered).toHaveBeenCalledOnce());
	expect(entered).toHaveBeenCalledWith(expect.objectContaining({ type: "pointerenter" }));
	expect(screen.queryByRole("tooltip")).toBeNull();
	expect(button).not.toHaveAttribute("aria-describedby");
	expect(button).toHaveFocus();
});

it.each([
	["undefined", undefined],
	["null", null],
	["an empty string", ""],
])("never opens and adds no description when content is %s", async (_, content) => {
	render(() => (
		<Tooltip content={content} slotClasses={{ trigger: "my-trigger" }}>
			<button>Copy</button>
		</Tooltip>
	));
	const button = screen.getByRole("button", { name: "Copy" });
	expect(button.parentElement).toHaveClass("my-trigger");
	button.focus();
	await tick();
	await new Promise(resolve => setTimeout(resolve, 300));
	expect(screen.queryByRole("tooltip")).toBeNull();
	expect(document.querySelector("[data-cui=tooltip-content]")).toBeNull();
	expect(button).not.toHaveAttribute("aria-describedby");
});
