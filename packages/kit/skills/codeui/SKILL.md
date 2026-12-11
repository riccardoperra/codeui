---
name: codeui
description: Build UI with @codeui/solid (CodeUI kit, Inkstone design) in a Solid app. Use when writing or reviewing code that imports @codeui/solid, styles with --cui-* tokens, or picks a CodeUI component. Gives the import rules, component props, and design rules on demand, without reading whole doc pages.
---

# codeui

`@codeui/solid` ships its docs as Markdown. They are large: one component page is 3k–10k tokens, and `llms-full.txt` and `DESIGN.md` are much bigger. **Do not open them whole.** Ask the script for the slice you need:

```sh
D="node node_modules/@codeui/solid/skills/codeui/scripts/docs.mjs"
```

## Workflow

1. **Once per task:** `$D rules` prints the import map, the rules for generated code, controlled state, fields, toasts and what does not exist. Follow every rule. Run `$D example` only if you need a complete screen to copy the shape from.
2. **To choose components:** `$D list` prints every component with its parts entry and main props. The main props are often enough for simple components such as `Button`, `Text`, `Stack` and `Switch`.
3. **Before you use a prop you are unsure of:** `$D api <component>` prints only the Ready API props tables, for example `$D api select`.
4. **Only when needed:**
   - `$D sections <component>`: list the headings, with their line counts.
   - `$D section <component> anatomy`: part names for `classes` or `[data-cui="…"]`. Never guess them.
   - `$D section <component> composition-examples`, or `styled-parts-api`, when you compose parts.
   - Tokens: grep, do not print the page. `grep -n "surface" node_modules/@codeui/solid/docs/foundations/tokens.md`.
   - `$D page ready-or-parts`: when to use parts. `$D page <path>` prints any page in `docs/`.
5. **Design rules:** `$D design` prints the Inkstone review checklist. Check new screens against it. `$D design <n>` prints one section, such as `$D design 2` (colour) or `$D design 9.4` (option card).

## Never

- Read `docs/llms-full.txt`, `DESIGN.md` whole, or the `.d.ts` files in `dist/`.
- Fetch the same slice twice in one task. Keep what you already printed.
- Write hex colours or pixel radii and gaps for UI chrome. Use `var(--cui-…)`.

If the script cannot find the package, run it from the project root, or set `CODEUI_ROOT` to the `@codeui/solid` folder.
