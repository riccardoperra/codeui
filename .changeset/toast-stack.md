---
"@codeui/solid": minor
"@codeui/styles": minor
---

Toaster: a new engine with Sonner's motion replaces Kobalte's toast region behind `createToaster` and `Toaster`. Toasts stack like a deck: the newest in front, two older ones peeking behind it, smaller and without content. Hovering or focusing the stack fans the toasts out, and every timer pauses until the pointer and focus leave, or while the page is hidden. Toasts enter and leave with transitions, so a new toast pushes the stack back smoothly instead of crossing over it. `limit` now hides older toasts instead of queueing newer ones. Swipe a toast toward the region's edge to dismiss it. `expand` keeps the toasts fanned out. The toasts render newest first.

Breaking: toasts follow the page theme by default; pass `theme="inverted"` to `Toaster`, or to one toast, for the old light-on-dark card. `Toaster` no longer takes Kobalte's `swipeDirection`, `pauseOnInteraction`, `pauseOnPageIdle` or `translations`. The styled parts in `@codeui/solid/toast/parts` still wrap Kobalte and are unchanged.

Toast: the description takes the muted text colour under a title, with 2px between them, so the two read apart. The tone icon grows to 20px and lines up with the title instead of centring on the whole card. The toast gains 4px of padding on its leading side. Toasts take the floating-surface shadow, `--cui-shadow-dialog`, and the cards behind the front one fade a step toward the page, so the stack reads as separate cards on any page. Toasts are 360px wide, down from 480px, and the stack keeps that width even when an app stretches the region.
