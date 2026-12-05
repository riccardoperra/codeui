import { hydrate } from "@solidjs/web";
import { screen, waitFor } from "@solidjs/testing-library";
import { userEvent } from "vitest/browser";
import { DefaultOpenDrawer } from "./hydration/default-open-drawer";
import html from "../.hydration/default-open-drawer.html?raw";

it("hydrates an open drawer, then dismisses it and restores focus", async () => {
	Object.assign(globalThis, { _$HY: { events: [], completed: new WeakSet(), r: {} } });
	const container = document.createElement("main");
	container.innerHTML = html;
	document.body.append(container);
	const trigger = container.querySelector("button");
	const dispose = hydrate(DefaultOpenDrawer, container);
	try {
		const dialog = await screen.findByRole("dialog", { name: "Record details" });
		await userEvent.click(screen.getByRole("button", { name: "Close details" }));
		await waitFor(() => expect(dialog).not.toBeInTheDocument());
		expect(container.querySelector("button")).toBe(trigger);
		await waitFor(() => expect(trigger).toHaveFocus());
	} finally {
		dispose();
		container.remove();
	}
});
