# @codeui/inkstone

## 0.8.0

### Minor Changes

- b7d66c0: Use Obsidian in light and dark mode with the existing `obsidian.css` import and `data-cui-palette="obsidian"`. Light mode now raises islands above a pale grey page. Dark mode keeps the black page and softens floating surfaces, fields and neutral controls.

  In two-pane Obsidian settings dialogs, the sidebar now wraps around a lighter main pane. The pane loses its inset when navigation stacks above it on narrow screens.

  Supporting descriptions and Select placeholders now use `--cui-text-hint` across palettes. Obsidian separates them from secondary labels and metadata. If you customise these tones, check both `--cui-text-hint` and `--cui-text-muted`.

### Patch Changes

- 06d2499: Make fields, neutral buttons, segmented tracks and option cards visible in Opal dark dialogs and popovers. The field and the floating surface shared `#28292e`. The page is now `#1d1e24`, islands are `#141519` and floating surfaces are `#222328`. Fields keep `#28292e`.

## 0.7.0

### Minor Changes

- ba0dd8f: Add the optional Opal palette for light and dark mode. Import `opal.css` from your CodeUI package and set `data-cui-palette="opal"` on the document or a subtree.

## 0.6.1

### Patch Changes

- d519c42: Iris now uses deeper violet backgrounds in dark mode and softer lavender in light mode. Neutral controls have clearer hover and pressed states. The radius scale is now 0.875 in both modes, which tightens corners while keeping pills round.

## 0.6.0

### Minor Changes

- a2e094d: Solid islands now follow their parent automatically. A root uses `main`, nested groups use `default`, and deeper groups use `raised`. Use `inset` for recessed content. Obsidian keeps black on the page and uses a darker main canvas with separate group and inset tokens.

  If an outer panel explicitly uses `default`, change it to `main` or omit the variant. Plain CSS and style helpers use explicit levels for nested groups.

## 0.5.0

### Minor Changes

- 3560bc3: Obsidian now separates raised islands and fields more clearly on a black page. Import `iris.css` and set `data-cui-palette="iris"` for a lavender palette in light and dark modes. Use `Island` and the optional `IslandContent` for panels with automatic styles. Plain HTML consumers can import `@codeui/styles/island.css` and use the helpers in `@codeui/styles/island`.

## 0.4.1

### Patch Changes

- 5584cf0: Improve contrast for switches, sliders and validation errors, distinguish neutral button states, and align field spacing, typography and corner radii. Select now displays a numeric zero, and switch thumbs follow the reading direction.

  Keep anchored menus and popovers within the available space, align dialog and sheet headings, and apply density to command search. Built-in icons now default to 16px and preserve custom styles with or without an explicit size.

## 0.4.0

### Minor Changes

- 451a89c: Obsidian: a second dark palette next to Inkstone, with a black page, islands one step above it and a ringed floating layer. Load `@codeui/solid/obsidian.css` (also `@codeui/styles/obsidian.css` and `@codeui/inkstone/obsidian.css`) and pick it with `data-cui-palette="obsidian"`; without the attribute nothing changes. It changes only dark mode. New token `--cui-border-island`, transparent in Inkstone, draws the edge of an island in Obsidian; the settings group draws it.

## 0.3.0

### Minor Changes

- 7100f31: Sheet: left and right sheets float 8px in from the edges and become a bottom sheet at 768px and below, where `draggable` shows the grip. A `mount` other than `document.body` makes the sheet and its scrim cover that element. The sheet slides with transitions (in 260ms on the new `--cui-motion-ease-drawer`, out 200ms), stays mounted through its exit, reverses when reopened mid-exit, and no longer leaves the page unclickable while it closes. A modal sheet without an overlay no longer blocks clicks on the page.

## 0.2.0

### Minor Changes

- 84f2526: Align controls at 28px, 36px, 44px and 52px at comfortable density. Controls default to `sm` (36px). Coarse pointers use touch density. Set `data-cui-density` to `compact`, `comfortable`, or `touch` to select a density for a subtree.

  Migrate control `xl` to `lg` (52px). Medium controls grow from 40px to 44px, and medium fields grow from 36px to 44px on desktop. Extra-small controls shrink from 30px to 28px. Buttons without a size shrink from 40px to 36px.

- 4e11450: Publish the shared Inkstone tokens, light and dark values, and standalone theme CSS in `@codeui/inkstone`. Build component styles from plain CSS and Toghen-resolved aliases in `@codeui/styles`. Solid components automatically import their component CSS and theme without a vanilla-extract plugin. CSS-only applications can load all.css or the theme and individual component files. Kit style helpers return base classes. Custom markup should set variant attributes such as `data-size` and `data-variant` on the element. The styles package also supports HTML consumers without Solid.

  Render open and force-mounted Dialog, Popover, Sheet and CommandMenu content on the server. Hydration adopts the existing nodes before moving them through Solid Portal, preserving event bubbling, custom autofocus, target changes and cleanup.

  Use the Gosfuig grey, blue, red, orange, and green ramps in the default Inkstone theme. The primary action uses `#0076cf` in both modes and reaches 4.7:1 contrast with white text.
