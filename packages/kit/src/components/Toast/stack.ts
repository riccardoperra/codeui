const toastSelector = '[data-cui="toast"]';

function layout(list: HTMLElement) {
	const gap = Number.parseFloat(getComputedStyle(list).rowGap) || 0;
	const open = [...list.children].filter(
		(child): child is HTMLElement =>
			child instanceof HTMLElement &&
			child.matches(toastSelector) &&
			!child.hasAttribute("data-closed"),
	);
	// Kobalte renders the oldest toast first; the newest sits at the front.
	open.reverse();
	let offset = 0;
	open.forEach((toast, index) => {
		toast.setAttribute("data-cui-stack-index", String(index));
		toast.style.setProperty("--cui-toast-index", String(index));
		toast.style.setProperty("--cui-toast-offset", `${offset}px`);
		toast.style.setProperty("--cui-toast-height", `${toast.offsetHeight}px`);
		offset += toast.offsetHeight + gap;
	});
	list.style.setProperty("--cui-toast-front-height", `${open[0]?.offsetHeight ?? 0}px`);
	list.style.setProperty("--cui-toast-stack-height", `${Math.max(0, offset - gap)}px`);
}

/**
 * Stacks the toasts of a list like a deck: the newest in front, older ones
 * peeking behind it. Hovering or focusing the list fans them out. Heights
 * are measured here; the movement is CSS on `[data-cui-stack]`.
 */
export function stackToasts(list: HTMLElement): () => void {
	const resize = new ResizeObserver(() => layout(list));
	const observeToasts = () => {
		resize.disconnect();
		for (const child of list.children) {
			if (child.matches(toastSelector)) resize.observe(child);
		}
	};
	const mutations = new MutationObserver(records => {
		if (records.some(record => record.type === "childList" && record.target === list))
			observeToasts();
		layout(list);
	});
	mutations.observe(list, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: ["data-closed"],
	});
	observeToasts();
	layout(list);
	return () => {
		mutations.disconnect();
		resize.disconnect();
	};
}
