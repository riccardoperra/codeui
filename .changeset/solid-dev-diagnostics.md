---
"@codeui/solid": patch
---

Remove the Solid 2 dev diagnostics that come from kit code. `TextField`, `TextArea`, `NumberField` and `Checkbox` no longer write `ref` into props they don't own. A toast reads its duration, and a `Sheet` portal its `mount` node, inside a tracking scope. `CommandMenu` reads its section label in JSX. Pop and transition motion no longer reruns its effect when a menu closes without an exit. The warnings that remain on Tabs, SegmentedControl, Switch, menus and Combobox come from `@kobalte/core` 2.1.0.
