---
"@codeui/inkstone": minor
"@codeui/styles": minor
"@codeui/solid": minor
---

Use Obsidian in light and dark mode with the existing `obsidian.css` import and `data-cui-palette="obsidian"`. Light mode now raises islands above a pale grey page. Dark mode keeps the black page and softens floating surfaces, fields and neutral controls.

In two-pane Obsidian settings dialogs, the sidebar now wraps around a lighter main pane. The pane loses its inset when navigation stacks above it on narrow screens.

Supporting descriptions and Select placeholders now use `--cui-text-hint` across palettes. Obsidian separates them from secondary labels and metadata. If you customise these tones, check both `--cui-text-hint` and `--cui-text-muted`.
