# Feedback

Tooltip shows a short label next to its trigger on hover and should also show on keyboard focus. Toast and Alert arrive in later PRs; add them here when their stories land.

## Sub-features

- `tooltip-hover` shows `role=tooltip` content while the pointer is over the trigger.
- `tooltip-focus` shows the tooltip when the trigger receives keyboard focus.
- `tooltip-dismiss` hides it on Escape and when focus or the pointer leaves.
- `tooltip-variants` renders primary, secondary, disabled and custom JSX content.
- `tooltip-motion` pops on hover; keyboard focus opens it with `data-motion="none"`, and the focused child (not the wrapper) carries `aria-describedby`.
- `tooltip-empty` never opens when `content` is `undefined`, `null` or `""`, on hover or focus, and the focused trigger gets no `aria-describedby`.
- `toast-rise` (Toaster) follows the page theme (no `data-cui-theme` of its own) and sits 80px above the bottom of its region's container. `designsystem-toaster--inverted` shows `theme="inverted"`.

## How to get to it (user POV)

- Hover or Tab to `Hover me` in `designsystem-tooltip--tooltip-story`; also `--tooltip-secondary`, `--tooltip-disabled`, `--custom-jsx-component`.
- Hover or Tab through `Undefined`, `Null`, `Empty string` and `With content` in `designsystem-tooltip--empty-content`.

## Driving it with drive.mjs

Preconditions:

- Doctor exits 0.

- **Hover.** `page.getByRole('button', { name: 'Hover me' }).hover()`, wait ~1 s for the open delay, then `getByRole('tooltip')` count is 1. Observed in a probe on this base.
- **Focus and Escape.** Run `node .claude/skills/verify-codeui/scripts/drive.mjs designsystem-tooltip--tooltip-story --journey .claude/skills/verify-codeui/journeys/tooltip-keyboard.mjs`. Tab opens the tooltip. Escape closes it and focus stays on `Hover me`.
- **Motion and description.** `drive.mjs designsystem-tooltip--tooltip-story --journey .claude/skills/verify-codeui/journeys/tooltip-motion.mjs`.
- **Empty content.** `drive.mjs designsystem-tooltip--empty-content --journey .claude/skills/verify-codeui/journeys/tooltip-empty.mjs`.
- **Toast.** `drive.mjs designsystem-toaster--with-action --journey .claude/skills/verify-codeui/journeys/toast-rise.mjs`.
- **Toast stack.** `drive.mjs designsystem-toaster--stacked --journey .claude/skills/verify-codeui/journeys/toast-stack.mjs`. Collapsed: the front toast (`data-front`) is lowest and two peek above with hidden content. Hover and Tab both fan the stack out with no overlap, and Escape closes the focused toast. The story's Add notification button adds live toasts. The harness turns transitions off, so record a video with `reducedMotion: "no-preference"` to judge motion. Stories that need every toast in full pass `expand` (Tones).
- **Dismiss.** After hover, press Escape; expect count 0.
- **Theme.** Screenshot the open tooltip in both themes (`step('hovered')`).

## Gotchas

- The tooltip has an open delay; assert after a wait or with `getByRole('tooltip').waitFor()`, not immediately.
- Tooltip content is portaled to `body`.
- `--tooltip-disabled` must not open on hover; assert count 0 there.
- drive.mjs turns animations off, so a journey proves `data-motion` and computed style, not the motion itself. Measure motion with `document.getAnimations()` in a context with animations on.
