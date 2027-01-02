# @codeui/solid

## 0.14.0

### Minor Changes

- b7d66c0: Use Obsidian in light and dark mode with the existing `obsidian.css` import and `data-cui-palette="obsidian"`. Light mode now raises islands above a pale grey page. Dark mode keeps the black page and softens floating surfaces, fields and neutral controls.

  In two-pane Obsidian settings dialogs, the sidebar now wraps around a lighter main pane. The pane loses its inset when navigation stacks above it on narrow screens.

  Supporting descriptions and Select placeholders now use `--cui-text-hint` across palettes. Obsidian separates them from secondary labels and metadata. If you customise these tones, check both `--cui-text-hint` and `--cui-text-muted`.

### Patch Changes

- 06d2499: Make fields, neutral buttons, segmented tracks and option cards visible in Opal dark dialogs and popovers. The field and the floating surface shared `#28292e`. The page is now `#1d1e24`, islands are `#141519` and floating surfaces are `#222328`. Fields keep `#28292e`.
- Updated dependencies [06d2499]
- Updated dependencies [b7d66c0]
  - @codeui/styles@0.14.0

## 0.13.0

### Minor Changes

- 4736668: Add components for figures and small data displays.

  - `StatisticGroup` lays statistics out as tiles or as one plain row, and a tile can be a choice.
  - `SegmentBar` shows the parts of a whole or of a capacity, `BarList` a ranking, `Tracker` one mark per check, and `DataList` name and value pairs.
  - `Statistic` takes any content as its value and gains `unit`, `icon`, `action`, `visual`, `size`, `selected` and `onSelect`. Its trend now draws an arrow and the change, shows "No change" when it rounds to zero, and accepts `null`, `comparison` and `tone`. The value is 20px by default.
  - `Meter` gains `valueText`, `description`, `target` and `warnAt`. The label and the reading share one row and the track is 6px.

### Patch Changes

- Updated dependencies [4736668]
  - @codeui/styles@0.13.0

## 0.12.0

### Minor Changes

- db0884d: Add `DropdownPicker` for choosing a value from a searchable popover. Compose the trigger, search field, listbox, empty state, and optional footer.

### Patch Changes

- Updated dependencies [db0884d]
  - @codeui/styles@0.12.0

## 0.11.0

### Minor Changes

- ba0dd8f: Add the optional Opal palette for light and dark mode. Import `opal.css` from your CodeUI package and set `data-cui-palette="opal"` on the document or a subtree.

### Patch Changes

- Updated dependencies [ba0dd8f]
  - @codeui/styles@0.11.0

## 0.10.0

### Minor Changes

- 3f09d51: Restyle `Table` as a carved well. The table now has the island fill, a 12px radius and 4px padding. Body rows form one card with the group fill, a hairline edge and a line between rows. Header cells lose their field fill and keep muted text. Footer rows are semibold. The caption moves below the rows, inside the well.

### Patch Changes

- c906e58: Keep the NumberField step buttons at their control size when `button.css` loads after `numberfield.css`. They had grown to a full 36px Button and overflowed the input.
- Updated dependencies [c906e58]
- Updated dependencies [3f09d51]
  - @codeui/styles@0.10.0

## 0.9.2

### Patch Changes

- 04cf8e6: Keep the Checkbox control square when its description wraps.
- Updated dependencies [04cf8e6]
  - @codeui/styles@0.9.2

## 0.9.1

### Patch Changes

- d519c42: Iris now uses deeper violet backgrounds in dark mode and softer lavender in light mode. Neutral controls have clearer hover and pressed states. The radius scale is now 0.875 in both modes, which tightens corners while keeping pills round.
- Updated dependencies [d519c42]
  - @codeui/styles@0.9.1

## 0.9.0

### Minor Changes

- a2e094d: Solid islands now follow their parent automatically. A root uses `main`, nested groups use `default`, and deeper groups use `raised`. Use `inset` for recessed content. Obsidian keeps black on the page and uses a darker main canvas with separate group and inset tokens.

  If an outer panel explicitly uses `default`, change it to `main` or omit the variant. Plain CSS and style helpers use explicit levels for nested groups.

### Patch Changes

- Updated dependencies [a2e094d]
  - @codeui/styles@0.9.0

## 0.8.0

### Minor Changes

- 3560bc3: Obsidian now separates raised islands and fields more clearly on a black page. Import `iris.css` and set `data-cui-palette="iris"` for a lavender palette in light and dark modes. Use `Island` and the optional `IslandContent` for panels with automatic styles. Plain HTML consumers can import `@codeui/styles/island.css` and use the helpers in `@codeui/styles/island`.
- 86fbe93: Add a headless command palette with reactive action sources, nested pages, and custom results. Register pages with `registerPage` and read the shared query or navigate from a component with `useCommandPalette()`. CommandPalette shares CommandMenu's keyboard and focus behavior and adds a keycap footer.

### Patch Changes

- Updated dependencies [3560bc3]
- Updated dependencies [86fbe93]
  - @codeui/styles@0.8.0

## 0.7.1

### Patch Changes

- 902e127: Keep the top and bottom insets visible as menus scroll. Twelve compact actions now fit without scrolling when the trigger has enough room. Keyboard navigation keeps the focused row fully visible, and dark menus have a clearer inner ring.
- Updated dependencies [902e127]
  - @codeui/styles@0.7.1

## 0.7.0

### Minor Changes

- 4907711: Ship a `codeui` agent skill. `npx codeui-skill install` writes `.claude/skills/codeui/SKILL.md`. The skill points to version-matched Markdown references for individual components in the installed package.
- Solid Dialog and Dialog.Content now default to an inline header with an optional decorative icon, density-aware spacing and a scrolling body. Set `chrome="bar"` to keep the previous header and footer layout. Explicit `chrome="inset"` still works. Plain CSS users can opt in with `data-chrome="inline"`.

### Patch Changes

- 5584cf0: Improve contrast for switches, sliders and validation errors, distinguish neutral button states, and align field spacing, typography and corner radii. Select now displays a numeric zero, and switch thumbs follow the reading direction.

  Keep anchored menus and popovers within the available space, align dialog and sheet headings, and apply density to command search. Built-in icons now default to 16px and preserve custom styles with or without an explicit size.

- a4f64b0: Remove the Solid 2 dev diagnostics that come from kit code. `TextField`, `TextArea`, `NumberField` and `Checkbox` no longer write `ref` into props they don't own. A toast reads its duration, and a `Sheet` portal its `mount` node, inside a tracking scope. `CommandMenu` reads its section label in JSX. Pop and transition motion no longer reruns its effect when a menu closes without an exit. The warnings that remain on Tabs, SegmentedControl, Switch, menus and Combobox come from `@kobalte/core` 2.1.0.
- Updated dependencies [5584cf0]
- Updated dependencies
  - @codeui/styles@0.7.0

## 0.6.1

### Patch Changes

- d75948a: Ship the kit docs as Markdown in the package. `docs/llms.txt` indexes one `.md` file per page with relative links, and `docs/llms-full.txt` holds every page in one file. Both are generated from the docs site source on pack, so they match the package version. They are also exported as `@codeui/solid/docs/*`.

## 0.6.0

### Minor Changes

- 451a89c: Obsidian: a second dark palette next to Inkstone, with a black page, islands one step above it and a ringed floating layer. Load `@codeui/solid/obsidian.css` (also `@codeui/styles/obsidian.css` and `@codeui/inkstone/obsidian.css`) and pick it with `data-cui-palette="obsidian"`; without the attribute nothing changes. It changes only dark mode. New token `--cui-border-island`, transparent in Inkstone, draws the edge of an island in Obsidian; the settings group draws it.

### Patch Changes

- Updated dependencies [451a89c]
  - @codeui/styles@0.6.0

## 0.5.1

### Patch Changes

- 1eddf9c: Match the motion of `AlertDialog`, `ContextMenu`, `Menubar`, `NavigationMenu`, `Drawer`, and `Collapsible` to Inkstone's existing components.

  Menus scale and fade from their anchor, while `NavigationMenu` animates its shared viewport and swaps menus in place. `AlertDialog` fades its scrim with the panel, `Drawer` uses Sheet timing, and `Collapsible` expands where the browser supports height interpolation. Keyboard actions stay instant, and reduced motion keeps fades.

- Updated dependencies [1eddf9c]
  - @codeui/styles@0.5.1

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

### Patch Changes

- Updated dependencies [de8c4fd]
  - @codeui/styles@0.5.0

## 0.4.1

### Patch Changes

- Updated dependencies [0ba83ba]
  - @codeui/styles@0.4.1

## 0.4.0

### Minor Changes

- d231ffe: Toaster: a new engine with Sonner's motion replaces Kobalte's toast region behind `createToaster` and `Toaster`. Toasts stack like a deck: the newest in front, two older ones peeking behind it, smaller and without content. Hovering or focusing the stack fans the toasts out, and every timer pauses until the pointer and focus leave, or while the page is hidden. Toasts enter and leave with transitions, so a new toast pushes the stack back smoothly instead of crossing over it. `limit` now hides older toasts instead of queueing newer ones. Swipe a toast toward the region's edge to dismiss it. `expand` keeps the toasts fanned out. The toasts render newest first.

  Breaking: toasts follow the page theme by default; pass `theme="inverted"` to `Toaster`, or to one toast, for the old light-on-dark card. `Toaster` no longer takes Kobalte's `swipeDirection`, `pauseOnInteraction`, `pauseOnPageIdle` or `translations`. The styled parts in `@codeui/solid/toast/parts` still wrap Kobalte and are unchanged.

  Toast: the description takes the muted text colour under a title, with 2px between them, so the two read apart. The tone icon grows to 20px and lines up with the title instead of centring on the whole card. The toast gains 4px of padding on its leading side. Toasts take the floating-surface shadow, `--cui-shadow-dialog`, and the cards behind the front one fade a step toward the page, so the stack reads as separate cards on any page. Toasts are 360px wide, down from 480px, and the stack keeps that width even when an app stretches the region.

### Patch Changes

- Updated dependencies [d231ffe]
  - @codeui/styles@0.4.0

## 0.3.0

### Minor Changes

- 7100f31: Sheet: left and right sheets float 8px in from the edges and become a bottom sheet at 768px and below, where `draggable` shows the grip. A `mount` other than `document.body` makes the sheet and its scrim cover that element. The sheet slides with transitions (in 260ms on the new `--cui-motion-ease-drawer`, out 200ms), stays mounted through its exit, reverses when reopened mid-exit, and no longer leaves the page unclickable while it closes. A modal sheet without an overlay no longer blocks clicks on the page.

### Patch Changes

- Updated dependencies [7100f31]
  - @codeui/styles@0.3.0

## 0.2.0

### Minor Changes

- 1a4397f: Add a component-free `@codeui/solid/tokens` entry for vanilla-extract style files evaluated in Node.
- ed4a051: Add styled Combobox parts at `@codeui/solid/combobox/parts`, `comboboxStyles` and the `createComboboxOptions` helper.
- 98f8d0a: Add the ready `Combobox` with field content, controlled input text, rich option rendering and an empty state.
- 6e75163: Add styled CommandMenu parts at `@codeui/solid/command-menu/parts` and `commandMenuStyles`, with a search field and an inline list that share the combobox highlight.
- 8f0baf7: Add the `CommandMenu` component, a searchable command list in a dialog that previews on highlight and commits on Enter or click.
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

- c8c69fd: Add `Alert` with its parts at `@codeui/solid/alert/parts`, and the styled toast parts at `@codeui/solid/toast/parts`.
- 69c8b82: Add Avatar (`@codeui/solid/avatar`, styles in `@codeui/styles/avatar`) and bring HoverCard in line with the Inkstone guide.

  - `Avatar` shows a person's picture, or one or two initials on a fill whose hue comes from a stable `identifier` (never the name). It has a full radius with a neutral 20% ring, sizes `xs` to `lg` from the shared control scale and density, the name as its accessible name and in the kit Tooltip, and a dashed `unassigned` state. `avatarHue` and `avatarInitials` are exported.
  - `HoverCard` opens at once on click as well as on hover and focus. On a touch screen the first tap on a link opens the card instead of following it. The default placement is `right-start` (it was `bottom`), and the card wraps long words.
  - `HoverCardList` and `HoverCardItem` render a list inside a hover card: one line per entry with a state icon, an identifier and a truncated title, nesting by `depth`, capped at 24rem with its own scroll.

- 618fd9f: Add direct imports for every ready component family, including `@codeui/solid/combobox`, `@codeui/solid/select`, and `@codeui/solid/button`.

  Existing styled-parts imports must append `/parts`. For example, change `@codeui/solid/combobox` to `@codeui/solid/combobox/parts` when importing `Root`, `Input`, or other parts. The Select parts are available from `@codeui/solid/select/parts`.

  Compose custom primitives from the new parts entry points for Tabs, DropdownMenu, TextField, TextArea, NumberField, Checkbox, RadioList, Listbox, Tooltip, Pagination, and SegmentedControl.

- 4738344: Accordion, Switch, OptionCard, SegmentedControl, Slider, Tabs and form fields now match CodeImage's controls: the accordion opens on the first click and transitions its height, keyboard input never animates and pointer clicks show no focus ring, option cards get the inset selection ring and 68px preview well, every control sets its own line height, and part style functions honour their variants.
- bbd3e97: Add dialog layouts for CodeImage's settings and export dialogs: `settings` and `export` sizes, `chrome="inset"`, a split body, the `Sidebar`, `Nav`, `NavItem`, `Main` and `Section` parts, a phone gutter, and Pop motion with a fading scrim that stays still when opened from the keyboard.
- 05ff13a: Add `Kbd`, `Badge`, `Spinner` and `Skeleton`, with styled parts at `@codeui/solid/kbd/parts`, `@codeui/solid/badge/parts`, `@codeui/solid/spinner/parts` and `@codeui/solid/skeleton/parts`.
- be8f154: Add the `@codeui/solid/dialog/parts` and `@codeui/solid/popover/parts` subpaths with styled parts, part tables and part style functions. The ready `Dialog` and `Popover` are built from them and only gain options:

  - `Dialog`: `title` and the new `description` take JSX. New `closeLabel`, `mount`, `classes`, `aria-label` and content focus callbacks. Without a trigger, focus returns to the element that opened the dialog.
  - `PopoverContent`: `title` and the new `description` take JSX. New `mount` and `classes`. Children render in the content without a `<p>` wrapper, so block and grid children lay out as written.
  - `Popover` honors `gutter`. The default stays 6.
  - `Select`: new `classes` prop. `classes.content` styles the portaled list. `slotClasses` is deprecated.

- 51ddc8a: Add drag to dismiss to `Sheet` with the new `draggable` prop and to the `Handle` part of `@codeui/solid/sheet/parts`, for bottom sheets.
- 7b47698: Add the `Sheet` component and the `@codeui/solid/sheet/parts` parts, a dialog attached to the bottom, left or right edge that slides only on pointer opens and closes.
- 65a4260: Add `Toaster` and `createToaster`, a scoped toast controller with tones, actions, promise states and per-app isolation.
- 4b5be61: Adopt one token contract as CSS custom properties, with the CodeImage look as the default theme.

  - New `tokens` export: every value is `var(--cui-…)` with a stable name, for example `--cui-surface-canvas` and `--cui-action-brand-base`. Override them with plain CSS.
  - All kit CSS is in the `cui` cascade layer, so unlayered app CSS always wins. An app CSS reset must be layered below `cui`.
  - Without `data-cui-theme`, the kit follows `prefers-color-scheme`.
  - `themeVars` and `themeTokens` keep working and point at the new variables. Font sizes follow the new scale: `xs` is 12px, `lg` 18px and `xl` 20px.
  - Every component changes appearance. Brand, danger and status colors now meet WCAG AA text contrast. Motion is shorter, with one ease-out curve. The button press takes 120ms.

- c821aea: Upgrade `@kobalte/core` to 0.13.14 and `@kobalte/utils` to 0.9.2, which raises the `solid-js` peer dependency to `^1.9.8`.
- 014542c: Light theme greys come from one 12-step ramp (hue 255), light focus and links reach their contrast targets, and new tokens `surface.fieldHover`, `surface.track`, `text.tertiary` and `text.disabled` are added.
- f368cb0: Rename the appearance `theme` prop to `variant`. This is a breaking change.

  - `theme` is now `variant` on Button, IconButton, Checkbox, RadioList, TextField, TextArea, NumberField, Select, Listbox, Tabs and Tooltip, and the `data-theme` attribute is now `data-variant`. Tabs sets `data-variant` instead of `data-tabs-theme`. "Theme" now means only light and dark: `data-cui-theme` and the Toaster `theme` are unchanged.
  - Button and IconButton `variant="ghost"` is now the boolean `ghost` prop, which sets `data-ghost`.
  - SegmentedControl `theme="primary"` is now the boolean `accent` prop, which sets `data-accent`. `data-autoWidth` is now `data-auto-width`.
  - Compound component names in `data-cui` markers are one lowercase word: `text-field` is `textfield`, `number-field` is `numberfield`, `icon-button` is `iconbutton`, `radio-group-field` is `radiolist`, `dropdown-menu-item` is `dropdownmenu-item`, and `segmentedControlItem` is `segmentedcontrol-item`.
  - Styled classes follow `cui-<component>` and `cui-<component>-<part>`, such as `cui-button` and `cui-textfield-input`, and local variables follow `--cui-<component>-<name>`, such as `--cui-button-background`.

- 120be70: Add `Table` and `TableScrollArea`, a native table styled with Inkstone, with `size` (`sm` or `md`) and `striped` variants. The same styles ship framework-neutral as `@codeui/styles/table` (`tableStyles.root()`, `tableStyles.scrollArea()`) and `@codeui/styles/table.css`.
- a96f06e: Use one brand blue, `#0083e5` in both themes, for filled buttons and every selected or checked control, including the Switch track and the Tabs indicator.
- f69c722: Add accessible OptionCardGroup and OptionCard radio cards with previews, badges, and styled parts.
- 5e48384: Popover, DropdownMenu, Select, Combobox and Tooltip now pop from their trigger and open in place from the keyboard, popovers and menus use CodeImage's floating surface and type, toasts rise in CodeImage's inverted theme 80px above the bottom, Tooltip describes its focusable child, and `TooltipProps`, `--cui-font-line-height-snug` and `--cui-motion-duration-rise` are exported.
- 9ba1566: Add accessible Accordion parts and a ready settings accordion with value summaries and input-aware motion.
- f9a817f: Forward input attributes, link SSR field labels, and accept rich descriptions and part classes. Forward RadioListItem props and preserve RadioList classes. Add Listbox and VirtualizedListbox class hooks. Keep SegmentedControl height intrinsic and release Escape to enclosing layers.
- d8ff784: Add styled Slider and Progress parts and ready components with accessible field content and token-based styles.
- 333f126: Add SettingsRow and SettingsGroup, with styled parts at `@codeui/solid/settings/parts`, that name and describe each row's control from its label and description.
- 9945fd9: Publish the component library as `@codeui/solid` for Solid 2. Upgrade the application to Solid 2, switch to `@solidjs/vite-plugin`, and update imports to the new package name. The component library requires `@solidjs/web` and uses Kobalte 2.0.0.

  Keep the background from receiving pointer input while a hydrated modal is open.

- 4e11450: Publish the shared Inkstone tokens, light and dark values, and standalone theme CSS in `@codeui/inkstone`. Build component styles from plain CSS and Toghen-resolved aliases in `@codeui/styles`. Solid components automatically import their component CSS and theme without a vanilla-extract plugin. CSS-only applications can load all.css or the theme and individual component files. Kit style helpers return base classes. Custom markup should set variant attributes such as `data-size` and `data-variant` on the element. The styles package also supports HTML consumers without Solid.

  Render open and force-mounted Dialog, Popover, Sheet and CommandMenu content on the server. Hydration adopts the existing nodes before moving them through Solid Portal, preserving event bubbling, custom autofocus, target changes and cleanup.

  Use the Gosfuig grey, blue, red, orange, and green ramps in the default Inkstone theme. The primary action uses `#0076cf` in both modes and reaches 4.7:1 contrast with white text.

- 563a3fd: Theme the shape and the brand with two tokens. `--cui-radius-scale` multiplies every radius except `none` and `full`. The brand hover, active, soft, focus and selection colors are now computed from `--cui-action-brand-base` with CSS relative colors, and resolve to the same Inkstone values. Danger, caution and success compute their hover and active from their base the same way. Browsers without relative colors keep the fixed values. The radii and the computed brand colors are now set again on each `[data-cui-theme]` scope, so an override of one of them written only on `:root` stops at the first nested scope. Write `:root, [data-cui-theme]` to reach every scope.
- e253747: Add polymorphic Stack layout and Text typography primitives with token-based styles and public parts.
- aec88c0: Add a Kobalte Switch with styled parts and accessible field content.
- 6da2ca3: Add `TooltipProvider` (`Provider` in `@codeui/solid/tooltip/parts`) to set `openDelay`, `closeDelay`, `skipDelayDuration`, `gutter`, `shift` and `variant` for every tooltip below it. A prop on one tooltip still wins.

  Tooltips are calmer by default: they open 700ms after hover (was 200ms), the next one opens at once for 400ms after one closes (was 300ms), and they use the neutral `secondary` fill (was the brand `primary`). Pass `openDelay`, `skipDelayDuration` or `variant` to keep the old behaviour.

### Patch Changes

- 46cb27d: The published manifest no longer carries a local link and build-only dependencies, and types resolve under all module resolutions.
- 333f126: Forward `aria-describedby` from Switch to its input, and `aria-label`, `aria-labelledby` and `aria-describedby` from SegmentedControl to its tab list.
- e37e878: Extend the Inkstone guide with rules from CodeLoom reviews: a 6px gap between islands, hover cards instead of `title`, rows in a list, background work, technical values, avatars, forms, and loading without an empty flash.
- 4ee63db: Fix NumberField masking without a caller ref, Select option helper types and generated option keys, the PaginationProps export, and custom submenu gutters.
- d543f27: Select submits its value through `name` and no longer requires `aria-label` with a `label`, and `SelectProps` is exported. Token overrides on `:root` reach nested `[data-cui-theme]` scopes for tokens shared by both modes. NumberField is a `spinbutton`, respects `disabled` and `readOnly` in its step buttons and arrow keys, steps up to its bounds, and shows `0`. Clearing a controlled Combobox calls `onChange(null)`. A loading Button sets `aria-busy` and `aria-disabled` and ignores activation while keeping focus.
- 6d52312: HoverCard no longer opens an empty card. With `open={false}` a second hover, focus or click left the shared surface open with nothing in it, and a card without `HoverCardContent` opened an empty surface too. Both now stay closed.
- 5f40c62: Ship the Inkstone design specification as `DESIGN.md` in the package
- 2f5a49b: Build each JSX content prop once, so server-rendered Alert, Badge, Button, Progress, Switch, Slider, OptionCardGroup and the form fields hydrate without a mismatch, and Select no longer writes an `errorMessage` attribute.
- aa9fdfe: The brand action and selection colors use the CodeImage primary (#09f, hover #08f, active #07f).
- 487e7cb: Open Tooltip when keyboard focus reaches its child trigger, and close it on Escape without moving focus.
- f1b3f8e: Reset the browser list padding on the Select and Listbox `ul`, removing the extra space on the left of dropdown options.
- b4ff0ce: Generate framework-neutral appearance props for Inkstone components and parts from the published styles contract. Add DOM application support and check CSS selectors against the contract at build time. Refresh the Kit API snapshot for the expanded styles declarations.

  Unsized fields, Checkbox, and Listbox now use their default size's typography instead of inheriting the page font.

- 05d9889: Tooltip no longer opens an empty bubble when `content` is `undefined`, `null` or `""`. Hover and focus leave it closed, and the trigger gets no `aria-describedby`, so passing `content={undefined}` turns the tooltip off. The trigger and its children render as before.
- 1592448: Preserve accordion content through closing transitions, keep Escape inside an open combobox list, and let sheet handle taps tolerate movement within the tap threshold. These fixes are covered by the existing tests running in Chromium.
- Updated dependencies [1d40f9d]
- Updated dependencies [6408a9f]
- Updated dependencies [84f2526]
- Updated dependencies [740c137]
- Updated dependencies [addbdbf]
- Updated dependencies [61317d0]
- Updated dependencies [69c8b82]
- Updated dependencies [120be70]
- Updated dependencies [a5c8d4d]
- Updated dependencies [81cb8e9]
- Updated dependencies [f1b3f8e]
- Updated dependencies [9945fd9]
- Updated dependencies [4e11450]
- Updated dependencies [b4ff0ce]
- Updated dependencies [5fe6072]
  - @codeui/styles@0.2.0

## 0.1.5

### Patch Changes

- a42d903: support multiple select text value

## 0.1.4

### Patch Changes

- 94cb270: export dropdown and popover styles

## 0.1.3

### Patch Changes

- 3080a88: fix types, build for ssr

## 0.1.2

### Patch Changes

- 0082a8a: Fix build

## 0.1.1

### Patch Changes

- 5fa21bb: Fix build

## 0.1.0

### Minor Changes

- a7f3fd7: Update kobalte version, refactor polymorphic types

## 0.0.38

### Patch Changes

- 41b084edacd2a22fe88b5f1a007e688f40ab2aa5: Update dependencies

## 0.0.37

### Patch Changes

- a01e545: feat: number input

## 0.0.36

### Patch Changes

- 2f3d856: listbox handle focus-visible and classes from outside

## 0.0.35

### Patch Changes

- fea16ba: Add Listbox and ListboxItem components

## 0.0.34

### Patch Changes

- 7223c92: fix: segmented control light theme active bg

## 0.0.33

### Patch Changes

- 96bae68: improve segmented control size

## 0.0.32

### Patch Changes

- 61d8687: improve SegmentedControl

## 0.0.31

### Patch Changes

- 251a766: Add segmented control

## 0.0.30

### Patch Changes

- bc0aedd: dialog panel full fix padding

## 0.0.29

### Patch Changes

- 8078c54: fix dialog max height

## 0.0.28

### Patch Changes

- ce300a3: Dialog improve styles

## 0.0.27

### Patch Changes

- 656ff37: fix select, dialog, popover z-index

## 0.0.26

### Patch Changes

- 6b3361c: add text area

## 0.0.25

### Patch Changes

- 0d2a10b: feat: checkbox
- 46bb9a1: Fix/missing exports
- 8eedf29: export breakpoint and responsive style

## 0.0.24

### Patch Changes

- 6f36ce2: feat: missing exports

## 0.0.23

### Patch Changes

- 56b5d6f: fix tooltip styles
- 71a48f1: fix button disabled styles

## 0.0.22

### Patch Changes

- 54a83f5: Add `tooltip` component
- 98b8fd4: improve button loading style
- f139492: Add support for TextField slot classes
- 6b560d4: feat: add pagination component

## 0.0.21

### Patch Changes

- 57172c2: update select api
- 57172c2: upgrade kobalte to 0.9.0
- 57172c2: kobalte upgrade to 0.9.2

## 0.0.20

### Patch Changes

- 165df6f: add link component and export button styles

## 0.0.19

### Patch Changes

- 2f455bd: improve button tokens, add button loading and ghost state

## 0.0.18

### Patch Changes

- 1fc95b6: fix radio tokens, update styles, rename to RadioListItem

## 0.0.17

### Patch Changes

- f3f710c: add radio component

## 0.0.16

### Patch Changes

- d3f94f8: select improve tokens and error handling when value not present

## 0.0.15

### Patch Changes

- a533324: select improve style with indicator

## 0.0.14

### Patch Changes

- b329edd: select improve tokens and add indicator icon

## 0.0.13

### Patch Changes

- 9a5fd05: select max content dropdown for small devices

## 0.0.12

### Patch Changes

- 7c119b3: support objects value for select component

## 0.0.11

### Patch Changes

- a16ed4c: improve dropdown/select tokens and types

## 0.0.10

### Patch Changes

- 368e8a5: improve tokens

## 0.0.9

### Patch Changes

- b332397: update README

## 0.0.8

### Patch Changes

- f38c771: update dist build

## 0.0.7

### Patch Changes

- 44ca65c: fix button tokens and `block` support

## 0.0.6

### Patch Changes

- 5eee230: fix button tokens and text input ref

## 0.0.5

### Patch Changes

- 1563177: add `ref` support to TextField

## 0.0.4

### Patch Changes

- 7bcef57: fix: build dist fix

## 0.0.3

### Patch Changes

- b4874a1: Add button `block` style support
- e845bdf: update `button` and `dialog` variant token style

## 0.0.2

### Patch Changes

- 948eca4: update styles, add components
