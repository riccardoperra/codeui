import type { Component } from "solid-js";
import { getDelegatedRoot, hydrate, render } from "@solidjs/web";
import "./theme-preview.css";

const demos = import.meta.glob<{ default: Component }>([
	"./demos/*.tsx",
	"./demos/*/*.tsx",
]);

export async function mount(name: string, el: HTMLElement, renderId = name) {
	const { default: Demo } = await demos[`./demos/${name}.tsx`]();
	const dispose = el.firstElementChild
		? hydrate(() => <Demo />, el, { renderId })
		: render(() => <Demo />, el);

	const density = el.dataset.cuiDensity;
	if (!density) return dispose;

	// Solid keeps the originating root for delegated events even when a popup
	// mounts under body. Leave other demos and explicitly scoped portals alone.
	const scope = (child: Node) => {
		if (child instanceof HTMLElement && !child.hasAttribute("data-cui-density") && getDelegatedRoot(child) === el) {
			child.dataset.cuiDensity = density;
		}
	};
	const observer = new MutationObserver(records => {
		for (const record of records) record.addedNodes.forEach(scope);
	});
	observer.observe(document.body, { childList: true });
	for (const child of document.body.children) scope(child);
	return () => {
		observer.disconnect();
		dispose();
	};
}
