import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { Island, IslandContent } from "../src/ready/island";
import * as Parts from "../src/parts/island";

afterEach(cleanup);

it("renders an unpadded semantic element without adding a content wrapper", () => {
	let panel: HTMLElement | undefined;
	render(() => (
		<Island as="aside" aria-label="Files" class="sidebar" ref={panel} style={{ overflow: "auto" }}>
			<nav>Projects</nav>
		</Island>
	));
	const root = screen.getByRole("complementary", { name: "Files" });
	expect(root).toBe(panel);
	expect(root).toHaveClass("cui-island", "sidebar");
	expect(root).toHaveAttribute("data-cui", "island");
	expect(root.firstElementChild).toBe(screen.getByRole("navigation"));
	expect(getComputedStyle(root).padding).toBe("0px");
	expect(getComputedStyle(root).borderRadius).toBe("22px");
	expect(getComputedStyle(root).overflow).toBe("auto");
});

it("pads only the content and updates the variant and spacing in place", () => {
	const [compact, setCompact] = createSignal(false);
	render(() => (
		<Island data-cui-theme="dark" variant={compact() ? "raised" : "default"}>
			<header>Files</header>
			<IslandContent as="section" class="body" padding={compact() ? "3" : undefined}>
				<button onClick={() => setCompact(true)}>Compact</button>
			</IslandContent>
		</Island>
	));
	const button = screen.getByRole("button");
	const body = button.parentElement!;
	const panel = body.parentElement!;
	expect(body.tagName).toBe("SECTION");
	expect(body).toHaveClass("cui-island-content", "body");
	expect(body).toHaveAttribute("data-cui", "island-content");
	expect(getComputedStyle(body).padding).toBe("16px");
	expect(getComputedStyle(panel).backgroundColor).toBe("rgb(17, 17, 17)");
	fireEvent.click(button);
	expect(getComputedStyle(body).padding).toBe("12px");
	expect(getComputedStyle(panel).backgroundColor).toBe("rgb(37, 37, 37)");
	expect(panel).not.toHaveAttribute("variant");
	expect(body).not.toHaveAttribute("padding");
});

it("supports the parts entry and keeps an inset on the page fill", () => {
	render(() => (
		<Parts.Root data-cui-theme="dark" variant="inset">
			<Parts.Content>Tasks</Parts.Content>
		</Parts.Root>
	));
	const root = screen.getByText("Tasks").parentElement!;
	expect(getComputedStyle(root).borderRadius).toBe("16px");
	expect(getComputedStyle(root).boxShadow).toBe("none");
	expect(getComputedStyle(root).backgroundColor).toBe("rgb(28, 28, 28)");
	root.setAttribute("data-cui-theme", "light");
	expect(getComputedStyle(root).backgroundColor).toBe("rgb(250, 250, 250)");
});
