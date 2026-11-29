---
"@codeui/solid": minor
---

Add direct imports for every ready component family, including `@codeui/solid/combobox`, `@codeui/solid/select`, and `@codeui/solid/button`.

Existing styled-parts imports must append `/parts`. For example, change `@codeui/solid/combobox` to `@codeui/solid/combobox/parts` when importing `Root`, `Input`, or other parts. The Select parts are available from `@codeui/solid/select/parts`.

Compose custom primitives from the new parts entry points for Tabs, DropdownMenu, TextField, TextArea, NumberField, Checkbox, RadioList, Listbox, Tooltip, Pagination, and SegmentedControl.
