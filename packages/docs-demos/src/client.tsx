import type { Component } from "solid-js";
import { getDelegatedRoot, hydrate, render } from "@solidjs/web";
import "./theme-preview.css";

const demos = import.meta.glob<{ default: Component }>([
	"./demos/*.tsx",
	"./demos/*/*.tsx",
]);

export async function mount(name: string, el: HTMLElement) {
	const { default: Demo } = await demos[`./demos/${name}.tsx`]();
	const dispose = el.firstElementChild
		? hydrate(() => <Demo />, el, { renderId: name })
		: render(() => <Demo />, el);

	if (!el.hasAttribute("data-density-demo")) return dispose;

	// Solid keeps the originating root for delegated events even when a popup
	// mounts under body. Leave other demos and explicitly scoped portals alone.
	const scoped = new WeakSet<Element>();
	const sync = () => {
		const density = el.dataset.cuiDensity;
		if (!density) return;
		for (const child of document.body.children) {
			if (child.hasAttribute("data-cui-density") && !scoped.has(child)) continue;
			if (getDelegatedRoot(child) !== el) continue;
			child.setAttribute("data-cui-density", density);
			scoped.add(child);
		}
	};
	const observer = new MutationObserver(sync);
	observer.observe(el, { attributeFilter: ["data-cui-density"] });
	observer.observe(document.body, { childList: true });
	sync();
	return () => {
		observer.disconnect();
		dispose();
	};
}
