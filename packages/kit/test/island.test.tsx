import { page } from "vitest/browser";
import "@codeui/styles/obsidian.css";
import "@codeui/styles/iris.css";
import "@codeui/styles/blume.css";
import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { Island, IslandContent } from "../src/ready/island";
import * as Parts from "../src/parts/island";

afterEach(cleanup);

it("renders an unpadded semantic element without adding a content wrapper", () => {
	let panel: HTMLElement | undefined;
	render(() => (
		<Island
			as="aside"
			aria-label="Files"
			class="sidebar"
			ref={panel}
			style={{ overflow: "auto" }}
		>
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
		<Island data-cui-theme="dark" variant={compact() ? "raised" : "main"}>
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

it("follows the nearest resolved level across content wrappers and updates in place", () => {
	const [recessed, setRecessed] = createSignal(false);
	render(() => (
		<Island
			data-cui-theme="dark"
			data-cui-palette="obsidian"
			variant={recessed() ? "inset" : "auto"}
		>
			<IslandContent>
				<Parts.Root>
					<Island>
						<Island>
							<button onClick={() => setRecessed(true)}>Change depth</button>
						</Island>
					</Island>
				</Parts.Root>
				<Island>Sibling</Island>
			</IslandContent>
		</Island>
	));
	const button = screen.getByRole("button");
	const leaf = button.parentElement!;
	const levels = () =>
		Array.from(document.querySelectorAll(".cui-island"), el =>
			el.getAttribute("data-variant"),
		);
	const colors = () =>
		Array.from(
			document.querySelectorAll(".cui-island"),
			el => getComputedStyle(el).backgroundColor,
		);
	expect(levels()).toEqual(["main", "default", "raised", "raised", "default"]);
	expect(colors()).toEqual([20, 28, 37, 37, 28].map(n => `rgb(${n}, ${n}, ${n})`));
	expect(getComputedStyle(leaf).boxShadow).toContain("inset");
	fireEvent.click(button);
	expect(screen.getByRole("button")).toBe(button);
	expect(levels()).toEqual(["inset", "main", "default", "raised", "main"]);
	expect(colors()[0]).toBe("rgb(12, 12, 12)");
	expect(getComputedStyle(leaf).boxShadow).toBe("none");
});

it.each(["light", "dark"])(
	"keeps nested islands distinct and within the %s viewport",
	async mode => {
		render(() => (
			<Island data-cui-theme={mode}>
				<Island variant="default">
					<Island>Files</Island>
				</Island>
			</Island>
		));
		const leaf = screen.getByText("Files");
		const group = leaf.parentElement!;
		const main = group.parentElement!;
		for (const palette of ["inkstone", "iris", "blume", "obsidian"]) {
			main.setAttribute("data-cui-palette", palette);
			const fills = [main, group, leaf].map(el => getComputedStyle(el).backgroundColor);
			expect(new Set(fills).size).toBe(3);
			for (const [width, height] of [
				[1440, 900],
				[390, 844],
				[1024, 768],
			] as const) {
				await page.viewport(width, height);
				expect(main.getBoundingClientRect().right).toBeLessThanOrEqual(width);
				expect(leaf.clientWidth).toBeGreaterThan(0);
				expect(leaf.scrollWidth).toBeLessThanOrEqual(leaf.clientWidth);
			}
		}
	},
);
