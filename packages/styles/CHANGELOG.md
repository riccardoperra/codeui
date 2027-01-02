# @codeui/styles

## 0.14.0

### Minor Changes

- b7d66c0: Use Obsidian in light and dark mode with the existing `obsidian.css` import and `data-cui-palette="obsidian"`. Light mode now raises islands above a pale grey page. Dark mode keeps the black page and softens floating surfaces, fields and neutral controls.

  In two-pane Obsidian settings dialogs, the sidebar now wraps around a lighter main pane. The pane loses its inset when navigation stacks above it on narrow screens.

  Supporting descriptions and Select placeholders now use `--cui-text-hint` across palettes. Obsidian separates them from secondary labels and metadata. If you customise these tones, check both `--cui-text-hint` and `--cui-text-muted`.

### Patch Changes

- 06d2499: Make fields, neutral buttons, segmented tracks and option cards visible in Opal dark dialogs and popovers. The field and the floating surface shared `#28292e`. The page is now `#1d1e24`, islands are `#141519` and floating surfaces are `#222328`. Fields keep `#28292e`.
- Updated dependencies [06d2499]
- Updated dependencies [b7d66c0]
  - @codeui/inkstone@0.8.0

## 0.13.0

### Minor Changes

- 4736668: Add components for figures and small data displays.

  - `StatisticGroup` lays statistics out as tiles or as one plain row, and a tile can be a choice.
  - `SegmentBar` shows the parts of a whole or of a capacity, `BarList` a ranking, `Tracker` one mark per check, and `DataList` name and value pairs.
  - `Statistic` takes any content as its value and gains `unit`, `icon`, `action`, `visual`, `size`, `selected` and `onSelect`. Its trend now draws an arrow and the change, shows "No change" when it rounds to zero, and accepts `null`, `comparison` and `tone`. The value is 20px by default.
  - `Meter` gains `valueText`, `description`, `target` and `warnAt`. The label and the reading share one row and the track is 6px.

## 0.12.0

### Minor Changes

- db0884d: Add `DropdownPicker` for choosing a value from a searchable popover. Compose the trigger, search field, listbox, empty state, and optional footer.

## 0.11.0

### Minor Changes

- ba0dd8f: Add the optional Opal palette for light and dark mode. Import `opal.css` from your CodeUI package and set `data-cui-palette="opal"` on the document or a subtree.

### Patch Changes

- Updated dependencies [ba0dd8f]
  - @codeui/inkstone@0.7.0

## 0.10.0

### Minor Changes

- 3f09d51: Restyle `Table` as a carved well. The table now has the island fill, a 12px radius and 4px padding. Body rows form one card with the group fill, a hairline edge and a line between rows. Header cells lose their field fill and keep muted text. Footer rows are semibold. The caption moves below the rows, inside the well.

### Patch Changes

- c906e58: Keep the NumberField step buttons at their control size when `button.css` loads after `numberfield.css`. They had grown to a full 36px Button and overflowed the input.

## 0.9.2

### Patch Changes

- 04cf8e6: Keep the Checkbox control square when its description wraps.

## 0.9.1

### Patch Changes

- d519c42: Iris now uses deeper violet backgrounds in dark mode and softer lavender in light mode. Neutral controls have clearer hover and pressed states. The radius scale is now 0.875 in both modes, which tightens corners while keeping pills round.
- Updated dependencies [d519c42]
  - @codeui/inkstone@0.6.1

## 0.9.0

### Minor Changes

- a2e094d: Solid islands now follow their parent automatically. A root uses `main`, nested groups use `default`, and deeper groups use `raised`. Use `inset` for recessed content. Obsidian keeps black on the page and uses a darker main canvas with separate group and inset tokens.

  If an outer panel explicitly uses `default`, change it to `main` or omit the variant. Plain CSS and style helpers use explicit levels for nested groups.

### Patch Changes

- Updated dependencies [a2e094d]
  - @codeui/inkstone@0.6.0

## 0.8.0

### Minor Changes

- 3560bc3: Obsidian now separates raised islands and fields more clearly on a black page. Import `iris.css` and set `data-cui-palette="iris"` for a lavender palette in light and dark modes. Use `Island` and the optional `IslandContent` for panels with automatic styles. Plain HTML consumers can import `@codeui/styles/island.css` and use the helpers in `@codeui/styles/island`.
- 86fbe93: Add a headless command palette with reactive action sources, nested pages, and custom results. Register pages with `registerPage` and read the shared query or navigate from a component with `useCommandPalette()`. CommandPalette shares CommandMenu's keyboard and focus behavior and adds a keycap footer.

### Patch Changes

- Updated dependencies [3560bc3]
  - @codeui/inkstone@0.5.0

## 0.7.1

### Patch Changes

- 902e127: Keep the top and bottom insets visible as menus scroll. Twelve compact actions now fit without scrolling when the trigger has enough room. Keyboard navigation keeps the focused row fully visible, and dark menus have a clearer inner ring.

## 0.7.0

### Minor Changes

- Solid Dialog and Dialog.Content now default to an inline header with an optional decorative icon, density-aware spacing and a scrolling body. Set `chrome="bar"` to keep the previous header and footer layout. Explicit `chrome="inset"` still works. Plain CSS users can opt in with `data-chrome="inline"`.

### Patch Changes

- 5584cf0: Improve contrast for switches, sliders and validation errors, distinguish neutral button states, and align field spacing, typography and corner radii. Select now displays a numeric zero, and switch thumbs follow the reading direction.

  Keep anchored menus and popovers within the available space, align dialog and sheet headings, and apply density to command search. Built-in icons now default to 16px and preserve custom styles with or without an explicit size.

- Updated dependencies [5584cf0]
  - @codeui/inkstone@0.4.1

## 0.6.0

### Minor Changes

- 451a89c: Obsidian: a second dark palette next to Inkstone, with a black page, islands one step above it and a ringed floating layer. Load `@codeui/solid/obsidian.css` (also `@codeui/styles/obsidian.css` and `@codeui/inkstone/obsidian.css`) and pick it with `data-cui-palette="obsidian"`; without the attribute nothing changes. It changes only dark mode. New token `--cui-border-island`, transparent in Inkstone, draws the edge of an island in Obsidian; the settings group draws it.

### Patch Changes

- Updated dependencies [451a89c]
  - @codeui/inkstone@0.4.0

## 0.5.1

### Patch Changes

- 1eddf9c: Match the motion of `AlertDialog`, `ContextMenu`, `Menubar`, `NavigationMenu`, `Drawer`, and `Collapsible` to Inkstone's existing components.

  Menus scale and fade from their anchor, while `NavigationMenu` animates its shared viewport and swaps menus in place. `AlertDialog` fades its scrim with the panel, `Drawer` uses Sheet timing, and `Collapsible` expands where the browser supports height interpolation. Keyboard actions stay instant, and reduced motion keeps fades.

## 0.5.0

### Minor Changes

- de8c4fd: Add 34 Inkstone-styled components and upgrade `@kobalte/core` to 2.1.0.

  - **Date and time.** Use `Calendar` for inline selection, `DatePicker` for a calendar in a popover, and `DateField` and `TimeField` for segmented entry. Calendar and DatePicker support single dates, multiple dates, and date ranges.
  - **Color.** Use `ColorPicker` for a visual editor with text entry and `ColorSwatchPicker` for a predefined palette. Build custom editors with `ColorArea`, `ColorWheel`, `ColorSlider`, `ColorField`, `ColorChannelField`, and `ColorSwatch`.
  - **Forms.** Add `CheckboxGroup` for multiple selections, `PasswordInput` with a visibility toggle, `OTPField` for fixed-length codes, `FileField` with a chooser and dropzone, `Rating` with optional half steps, and `Search` for query-driven suggestions.
  - **Overlays and menus.** Add `AlertDialog` for blocking decisions, `Drawer` for draggable edge panels with snap points, `ContextMenu` for actions on a target, `Menubar` for command groups, and `NavigationMenu` for links in flyout panels.
  - **Navigation, layout, and display.** Add `Breadcrumbs`, `Steps`, `Collapsible`, `Card`, `Divider`, `Separator`, `Image` with a fallback, `Meter` for a bounded reading, and `Statistic` for a formatted metric and optional trend.
  - **Toggle controls.** Use `ToggleButton` for a single pressed state and `ToggleGroup` for related controls with single or multiple selection.

  Import components from their `@codeui/solid` subpaths, such as `@codeui/solid/date-picker`. The Solid imports load Inkstone styles. For custom markup, use the attached styled parts where available or import the component stylesheet from `@codeui/styles`, such as `@codeui/styles/date-picker.css`. Each component has a reference page with live examples and guidance on accessibility and server rendering.

## 0.4.1

### Patch Changes

- 0ba83ba: Reset native button appearance on tab headers so both variants use a transparent background, no border, and the surrounding font family without a page reset.

## 0.4.0

### Minor Changes

- d231ffe: Toaster: a new engine with Sonner's motion replaces Kobalte's toast region behind `createToaster` and `Toaster`. Toasts stack like a deck: the newest in front, two older ones peeking behind it, smaller and without content. Hovering or focusing the stack fans the toasts out, and every timer pauses until the pointer and focus leave, or while the page is hidden. Toasts enter and leave with transitions, so a new toast pushes the stack back smoothly instead of crossing over it. `limit` now hides older toasts instead of queueing newer ones. Swipe a toast toward the region's edge to dismiss it. `expand` keeps the toasts fanned out. The toasts render newest first.

  Breaking: toasts follow the page theme by default; pass `theme="inverted"` to `Toaster`, or to one toast, for the old light-on-dark card. `Toaster` no longer takes Kobalte's `swipeDirection`, `pauseOnInteraction`, `pauseOnPageIdle` or `translations`. The styled parts in `@codeui/solid/toast/parts` still wrap Kobalte and are unchanged.

  Toast: the description takes the muted text colour under a title, with 2px between them, so the two read apart. The tone icon grows to 20px and lines up with the title instead of centring on the whole card. The toast gains 4px of padding on its leading side. Toasts take the floating-surface shadow, `--cui-shadow-dialog`, and the cards behind the front one fade a step toward the page, so the stack reads as separate cards on any page. Toasts are 360px wide, down from 480px, and the stack keeps that width even when an app stretches the region.

## 0.3.0

### Minor Changes

- 7100f31: Sheet: left and right sheets float 8px in from the edges and become a bottom sheet at 768px and below, where `draggable` shows the grip. A `mount` other than `document.body` makes the sheet and its scrim cover that element. The sheet slides with transitions (in 260ms on the new `--cui-motion-ease-drawer`, out 200ms), stays mounted through its exit, reverses when reopened mid-exit, and no longer leaves the page unclickable while it closes. A modal sheet without an overlay no longer blocks clicks on the page.

### Patch Changes

- Updated dependencies [7100f31]
  - @codeui/inkstone@0.3.0

## 0.2.0

### Minor Changes

- 84f2526: Align controls at 28px, 36px, 44px and 52px at comfortable density. Controls default to `sm` (36px). Coarse pointers use touch density. Set `data-cui-density` to `compact`, `comfortable`, or `touch` to select a density for a subtree.

  Migrate control `xl` to `lg` (52px). Medium controls grow from 40px to 44px, and medium fields grow from 36px to 44px on desktop. Extra-small controls shrink from 30px to 28px. Buttons without a size shrink from 40px to 36px.

- addbdbf: Add HoverCard (`@codeui/solid/hover-card`) and Resizable (`@codeui/solid/resizable`), with their styles in `@codeui/styles/hovercard` and `@codeui/styles/resizable`.

  - `HoverCard`, `HoverCardTrigger` and `HoverCardContent` show supplementary details on hover or keyboard focus. The card opens after 500ms, closes 150ms after the pointer leaves, closes on Escape, uses the Popover surface with a 320px max width, and does not animate when opened from the keyboard.
  - `Resizable`, `ResizablePanel` and `ResizableHandle` split a row or a column into panels sized by fractions or `"240px"` strings, with `minSize`, `maxSize` and `collapsible`. The handle is an 8px hit area with a 1px line that changes colour on hover, drag and focus, and it moves with the arrow keys, Home and End.

- 61317d0: Hover cards share one card and move it between triggers.

  - All the hover cards of a page share one card. Moving the pointer or keyboard focus to another trigger while a card is open moves that card at once: it slides to the new trigger, resizes to the new content, and fades the new content in. For 400ms after a card closes, the next one opens at once and without the pop. The move lasts 200ms (`--cui-motion-duration-panel`) with the kit's ease-out. While the pointer is on its way to the open card, another trigger it crosses takes the card only after 150ms of rest. A move from the keyboard swaps the content in place with no motion; with reduced motion only the new content fades in.
  - `HoverCardGroup` gives the cards inside it a card of their own, with `skipDelayDuration` for the skip window. `shared={false}` gives one `HoverCard` its own surface; `forceMount` implies it.
  - `HoverCardContent` is no longer polymorphic. Its props (`class`, `classes`, `style`, `ref`, `mount`, dismiss handlers, and any other attribute or event handler) go on the shared card while that card shows it, and come off when another card takes it over.
  - `HoverCard` drops the Kobalte root options it never used (`id`). The trigger renders without a Kobalte popover anchor and still sets `data-expanded` and `data-closed`.
  - Overlays opened by hover tell pointer from keyboard more reliably: the input tracker also records `pointerover`, which the browser fires before the `pointermove` that crosses into an element.
  - A hover card opened from inside another card's content gets a surface of its own. The outer card stays open while the pointer is on the inner card and until it closes, and a press on the inner card does not close it.
  - An `a` trigger (alone or `as={Link}`) has a dotted underline in the hint tone (`--cui-hovercard-trigger-decoration-color`) that takes the text colour on hover and while the card is open.

- 69c8b82: Add Avatar (`@codeui/solid/avatar`, styles in `@codeui/styles/avatar`) and bring HoverCard in line with the Inkstone guide.

  - `Avatar` shows a person's picture, or one or two initials on a fill whose hue comes from a stable `identifier` (never the name). It has a full radius with a neutral 20% ring, sizes `xs` to `lg` from the shared control scale and density, the name as its accessible name and in the kit Tooltip, and a dashed `unassigned` state. `avatarHue` and `avatarInitials` are exported.
  - `HoverCard` opens at once on click as well as on hover and focus. On a touch screen the first tap on a link opens the card instead of following it. The default placement is `right-start` (it was `bottom`), and the card wraps long words.
  - `HoverCardList` and `HoverCardItem` render a list inside a hover card: one line per entry with a state icon, an identifier and a truncated title, nesting by `depth`, capped at 24rem with its own scroll.

- 120be70: Add `Table` and `TableScrollArea`, a native table styled with Inkstone, with `size` (`sm` or `md`) and `striped` variants. The same styles ship framework-neutral as `@codeui/styles/table` (`tableStyles.root()`, `tableStyles.scrollArea()`) and `@codeui/styles/table.css`.
- 81cb8e9: Use the shared `sm` height for menu, listbox, select, combobox, command menu and navigation rows. Select and Listbox rows drop from 40px to 36px at comfortable density. These rows measure 32px at compact density and 40px at touch density.

  Use 16px text for medium fields to match medium buttons. Fields use at least 16px text at touch density and on touch devices at any density, to avoid focus zoom on iOS.

- 4e11450: Publish the shared Inkstone tokens, light and dark values, and standalone theme CSS in `@codeui/inkstone`. Build component styles from plain CSS and Toghen-resolved aliases in `@codeui/styles`. Solid components automatically import their component CSS and theme without a vanilla-extract plugin. CSS-only applications can load all.css or the theme and individual component files. Kit style helpers return base classes. Custom markup should set variant attributes such as `data-size` and `data-variant` on the element. The styles package also supports HTML consumers without Solid.

  Render open and force-mounted Dialog, Popover, Sheet and CommandMenu content on the server. Hydration adopts the existing nodes before moving them through Solid Portal, preserving event bubbling, custom autofocus, target changes and cleanup.

  Use the Gosfuig grey, blue, red, orange, and green ramps in the default Inkstone theme. The primary action uses `#0076cf` in both modes and reaches 4.7:1 contrast with white text.

- b4ff0ce: Generate framework-neutral appearance props for Inkstone components and parts from the published styles contract. Add DOM application support and check CSS selectors against the contract at build time. Refresh the Kit API snapshot for the expanded styles declarations.

  Unsized fields, Checkbox, and Listbox now use their default size's typography instead of inheriting the page font.

### Patch Changes

- 1d40f9d: Keep the Command Menu centered and inside the viewport when composed with Dialog. Restore the 14px radius of the inset Settings dialog.
- 6408a9f: Center the Checkbox label on the box. The label kept a fixed height equal to the box and placed its shorter text at the top, 1.5px to 6px too high from `sm` to `xl`. It now uses a minimum height and centers its text, so a wrapping label still grows.
- 740c137: Draw dropdown separators as a single line aligned with the item labels. Reduce row padding and the gaps between items and before shortcuts.
- a5c8d4d: Set menu rows and checkbox labels to the 14px Label style from DESIGN.md. `sm` Listbox options go from 16px to 14px. Select options set 14px instead of inheriting the page size. `sm` and `md` Checkbox labels go from 12px to 14px with the snug line height.
- f1b3f8e: Reset the browser list padding on the Select and Listbox `ul`, removing the extra space on the left of dropdown options.
- 9945fd9: Publish the component library as `@codeui/solid` for Solid 2. Upgrade the application to Solid 2, switch to `@solidjs/vite-plugin`, and update imports to the new package name. The component library requires `@solidjs/web` and uses Kobalte 2.0.0.

  Keep the background from receiving pointer input while a hydrated modal is open.

- 5fe6072: Size kit elements with `box-sizing: border-box` from `theme.css`. Without a page reset, a TextField was 2px taller and a SegmentedControl 8px taller than a Button of the same size. The rule is in `@layer cui.base` at zero specificity.
- Updated dependencies [84f2526]
- Updated dependencies [4e11450]
  - @codeui/inkstone@0.2.0
