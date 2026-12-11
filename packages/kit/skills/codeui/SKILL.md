---
name: codeui
description: Build or review Solid UI with @codeui/solid. Use for CodeUI component selection, imports, composition, or styling with Inkstone --cui-* tokens.
---

# codeui

## Find the reference you need

In the project that depends on `@codeui/solid`, open
`node_modules/@codeui/solid/skills/codeui/references/<component>.md`. Use the
kebab-case component name, such as `select.md` or `text-field.md`.

- Open `index.md` in that folder when you need to choose a component or find its filename.
- Each component reference has a basic example and links to its API, anatomy, and other relevant sections in the full docs. Follow a link when the example leaves a question unanswered.
- When building or reviewing a screen, read `design-checklist.md` in the same folder. For specific Inkstone patterns and token names, consult `node_modules/@codeui/solid/docs/design/patterns.md` and `node_modules/@codeui/solid/docs/foundations/tokens.md` as needed.

## Build with CodeUI

- Start with ready components from `@codeui/solid` or `@codeui/solid/<component>`. For a custom structure, check the styled parts API and import the parts as a namespace from `@codeui/solid/<component>/parts`.
- Use `Stack` for layout and `Text` for typography. Choose semantic HTML through `as`.
- Use `var(--cui-…)` for colours, sizes, spacing, radii, and motion. Solid imports the kit styles automatically. Keep app overrides unlayered and use the anatomy table to find supported class keys and `data-cui` markers.
- Set `data-cui-theme="dark"` or `"light"` on `<html>` for an explicit theme. Remove the attribute to follow the system.
- Give controls accessible names. Keep native button and link behaviour, including keyboard activation and Escape dismissal in overlays.
- Use the component's default prop for uncontrolled state or pair the controlled prop with its handler. For example, pair `value` with `onChange` or `open` with `onOpenChange`.
