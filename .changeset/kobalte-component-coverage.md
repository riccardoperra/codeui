---
"@codeui/solid": minor
"@codeui/styles": minor
---

Add 34 Inkstone-styled components and upgrade `@kobalte/core` to 2.1.0.

- **Date and time.** Use `Calendar` for inline selection, `DatePicker` for a calendar in a popover, and `DateField` and `TimeField` for segmented entry. Calendar and DatePicker support single dates, multiple dates, and date ranges.
- **Color.** Use `ColorPicker` for a visual editor with text entry and `ColorSwatchPicker` for a predefined palette. Build custom editors with `ColorArea`, `ColorWheel`, `ColorSlider`, `ColorField`, `ColorChannelField`, and `ColorSwatch`.
- **Forms.** Add `CheckboxGroup` for multiple selections, `PasswordInput` with a visibility toggle, `OTPField` for fixed-length codes, `FileField` with a chooser and dropzone, `Rating` with optional half steps, and `Search` for query-driven suggestions.
- **Overlays and menus.** Add `AlertDialog` for blocking decisions, `Drawer` for draggable edge panels with snap points, `ContextMenu` for actions on a target, `Menubar` for command groups, and `NavigationMenu` for links in flyout panels.
- **Navigation, layout, and display.** Add `Breadcrumbs`, `Steps`, `Collapsible`, `Card`, `Divider`, `Separator`, `Image` with a fallback, `Meter` for a bounded reading, and `Statistic` for a formatted metric and optional trend.
- **Toggle controls.** Use `ToggleButton` for a single pressed state and `ToggleGroup` for related controls with single or multiple selection.

Import components from their `@codeui/solid` subpaths, such as `@codeui/solid/date-picker`. The Solid imports load Inkstone styles. For custom markup, use the attached styled parts where available or import the component stylesheet from `@codeui/styles`, such as `@codeui/styles/date-picker.css`. Each component has a reference page with live examples and guidance on accessibility and server rendering.
