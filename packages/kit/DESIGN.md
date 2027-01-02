# Inkstone

Inkstone is the design language of `@codeui/solid` and CodeImage. This file is the specification. Read it before you build or change any interface that uses the kit, in this repository or in an app.

- **This file says what to do.** Each rule has a one-line reason. The documentation site (`apps/docs/content/docs/design/`) explains the reasoning at length, with examples.
- **It ships with the package** as `node_modules/@codeui/solid/DESIGN.md`, so an app reads the version that matches its kit. An app's own `DESIGN.md` starts from this file and records only its product decisions.
- **CodeImage is the reference app.** When CodeImage and this file disagree, open an issue and fix one of them. Do not copy the drift.

Rules are plain statements. **Proposed** marks a rule that the kit or CodeImage does not follow yet. Token names are the `--cui-*` custom properties from `@codeui/styles/theme.css`.

## The idea

An inkstone is the matte, dark stone on which ink is ground. Its surface is carved into wells, and the ink is the only thing on it that shines.

In Inkstone, the interface is the stone and the user's work is the ink. The interface stays dark, matte and steady, so the user's work is the most vivid thing on the screen.

| Trait                                 | Not          | In practice                                                                                           |
| ------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------- |
| **Carved**                            | stacked      | Islands use fill for depth. Obsidian raises them above the page in both modes.                       |
| **Matte**                             | glossy       | No glass, blur, gradients or glow on the interface. Colour and effects belong to the user's content.  |
| **The work moves, controls respond**  | lively       | The content changes smoothly. Controls answer in 120ms or not at all. The keyboard is never animated.  |
| **One signal**                        | colourful    | Neutral or softly tinted surfaces. One accent for focus, selection, "on", "new" and the single primary action.              |
| **Roomy**                             | dense        | 36px controls, a 360px panel, one open section. Fewer things, each easy to hit.                       |
| **Exact**                             | approximate  | Concentric radii, tabular numbers, reserved widths. Nothing shifts by a pixel.                         |

When a case is not covered below, choose the option that best fits these six traits.

## 1. Principles

1. **The work is the product.** The user's content stays in view and stays still. Nothing that opens moves, resizes or rezooms it.
2. **Islands, not lines.** Controls sit on rounded islands. Space and a change of fill separate groups, not borders.
3. **Relaxed density.** When a panel is full, remove something or move it one click away. Do not shrink it.
4. **Overlay, don't reflow.** Pickers, menus and toolbars open over the layout.
5. **Nothing jumps.** Labels reserve their widest value, cards reserve their text height, the primary action keeps its place.
6. **Colour is a signal.** See §2.3.
7. **Preview, then commit.** Hover or keyboard highlight previews on the content. Click or Enter saves. Escape restores.
8. **One component per pattern, one place per thing.** One settings dialog, one export control, one command menu. Layouts place them; none owns a copy.
9. **Keyboard first, keyboard instant.** Everything works from the keyboard, and nothing opened from the keyboard animates.

## 2. Colour

Use semantic `--cui-*` tokens in component styles. Keep raw colour values and ramp steps in theme definitions and swatch references so components can inherit the active theme.

### 2.1 Surfaces

Inkstone, Iris and Opal carve darker islands into a lighter page. Obsidian raises its main islands above a pale grey or black page.

| Level    | Use                                                       | Dark                      | Light               | Token today                |
| -------- | --------------------------------------------------------- | ------------------------- | ------------------- | -------------------------- |
| Page     | Behind everything. The header sits directly on it          | `#1c1c1c`                 | `#fafafa`              | `--cui-surface-panel`      |
| Island   | Content area, side panel, settings group                  | `#111111`                 | `#f1f1f1`           | `--cui-surface-canvas`     |
| Group    | Nested island                                            | `#1c1c1c`                 | `#fafafa`           | `--cui-surface-group`      |
| Inset    | Recessed content                                         | `#1c1c1c`                 | `#fafafa`           | `--cui-surface-inset`      |
| Field    | Field, tile, card, hovered or selected row                | `#292929`                 | `#e6e6e6`           | `--cui-surface-input`      |
| Floating | Menu, popover, command menu, dialog, floating bar         | `#252525` + ring + shadow | `#fff` + shadow     | `--cui-surface-dialog`     |

- Light and Dark use the same Gosfuig grey ramp. See §2.6.
- A surface sits on the level below it. A field goes on an island, not on the page.
- In every palette, a field and a neutral button differ from the floating surface by at least 1.05:1, so a form in a dialog keeps its edges without lines.
- State is a step of fill: hover raises one step, selected raises one step (`--cui-surface-field-hover` above a field). Pressed changes the fill and keeps the hover radius.
- A selected card differs from its island by fill **and** an accent ring, not by the ring alone.
- User content never uses these tokens.
- The token names are inverted today: `surface-canvas` is the island and `surface-panel` is the page. Use the table, not the names. **Proposed:** rename to `surface-page`, `surface-island`, `surface-field`, `surface-floating`.

Why: a bordered, compact build was rejected for "un layout più unito e a isole". Fill steps group content without drawing lines that compete with it.

Use `Island` for the outer panel. It supplies the fill, radius and inner edge. The root adds no padding or layout. Use `IslandContent` for 16px of padding or `padding="3"` for 12px. Omit it around content that owns its spacing. Solid resolves `auto` against the nearest parent island. The root uses `main`, its children use `default`, and their children use `raised`. Further levels keep the raised fill and get an inner edge. Choose `inset` explicitly for recessed content. Its automatic child starts at `main`. Only main uses the command radius. Other levels use the group radius.

**Obsidian** uses the same palette selection in light and dark mode. Load `@codeui/solid/obsidian.css` and set `data-cui-palette="obsidian"`. Keep the selected palette when the mode changes.

| Level | Obsidian light | Obsidian dark |
| --- | --- | --- |
| Page | `#ececec` | `#000000` |
| Inset | `#ececec` | `#0c0c0c` |
| Main | `#fafafa` | `#141414` |
| Main edge | `#e6e6e6` | `#202020` |
| Default | `#ececec` | `#1c1c1c` |
| Raised and floating | `#ffffff` | `#202020` |
| Field and neutral button | `#f1f1f1` | `#252525` |
| Hover | `#e6e6e6` | `#292929` |

- In light mode, use white for raised and floating surfaces. Fields sit between the page and the main island.
- In dark mode, reserve black for the page. The inset and main fills straddle gray.950. The floating fill sits between gray.900 and gray.850 so a field remains visible inside a dialog.
- Use `--cui-border-island` (§2.5) on the island only. It is transparent in Inkstone, Iris and Opal.

**Iris** uses pale lavender in light mode and muted violet in dark mode. Load `@codeui/solid/iris.css` and set `data-cui-palette="iris"`. It keeps Inkstone's recessed islands and uses violet for the accent. The primary fill is `#7c60de` in both modes. Use the same semantic roles in both modes. Keep the tint in the palette definition.

**Opal** uses cool greys and recessed islands in both modes. Load `@codeui/solid/opal.css` and set `data-cui-palette="opal"`. The indigo primary fill is `#6b60e0` in both modes. Opal keeps Inkstone's corner radii.

### 2.2 Text

| Tone      | Use                                                             | Dark      | Light     | Token                                    |
| --------- | --------------------------------------------------------------- | --------- | --------- | ---------------------------------------- |
| Primary   | Titles, row titles, values the user set, the selected item      | `#f1f1f1` | `#1c1c1c` | `--cui-text-default`                     |
| Secondary | Summaries, unselected navigation, metadata                      | `#aaaaaa` | `#535353` | `--cui-text-muted`                       |
| Hint      | Supporting descriptions and placeholders                        | `#aaaaaa` | `#535353` | `--cui-text-hint`                        |
| Tertiary  | Captions and metadata on page, island or field only             | `#8c8c8c` | `#666666` | `--cui-text-tertiary`                    |
| Disabled  | Unavailable controls                                            | `#666666`    | `#bbbbbb` | `--cui-text-disabled`                    |

- In Obsidian, titles, labels and values use `#ececec` in dark mode and `#1c1c1c` in light mode. Secondary text keeps the Inkstone values. Hints match the tertiary tone at `#9b9b9b` in dark mode and `#666666` in light mode.
- In Inkstone, Iris and Opal, hints match secondary text. Keep the roles separate so each palette can set the contrast of supporting copy.
- Most text is secondary. Primary marks what matters or what is selected.
- Hierarchy comes from tone, then weight, then size.
- Accent text is only for links and inline text actions.
- Add neutral colours through the shared grey ramp.
- On an Inkstone light field, primary, secondary and tertiary text reach 13.7:1, 6.2:1 and 4.6:1. Reserve tertiary text for the page, an island or a field.
- The other light text tokens alias these roles: `text-dialog`, `text-label`, `text-menu`, `text-input`, `text-toast` and `text-panel` are primary; `text-toolbar` and `text-panel-muted` are secondary.

### 2.3 Accent

The accent is never a surface or a large fill. It has five uses:

| Use                                | Shape                                    |
| ---------------------------------- | ---------------------------------------- |
| Keyboard focus                     | 2px ring, 2px offset                     |
| Selected card                      | 2px ring                                 |
| On, active                         | Switch track, open-section icon, check, 15% wash |
| New, unread                        | 6–7px dot                                |
| The one primary action per surface | Filled button                            |

- One filled accent button per surface.
- A selected row in a list, menu or nav uses field fill and primary text. The command menu uses the stronger neutral field hover fill against its floating surface. Never an accent fill.
- "On" uses the soft wash. "Do" uses the filled button. Two same-shaped blue controls side by side read as one.
- Accent on user content must not read as semantic red or green.
- The Inkstone and Obsidian brand fill is `#0076cf` in both themes. Hover uses `#0068b9` and active uses `#004f8e`. White labels reach 4.7:1, 5.7:1, and 8.4:1 in those states. The filled button, checked controls, progress indicator and active tab share the base.
- The focus ring uses `--cui-accent-focus`. Inkstone and Obsidian use `#63b3ed` in dark mode and `#0068b9` in light mode. Iris uses `#bbaaff` in dark mode and `#694cc5` in light mode.
- Links and labels on the 15% wash use `--cui-action-brand-soft-text`. In Inkstone this is `#63b3ed` in dark mode and `#004f8e` in light mode.
- `--cui-accent-selection` is kept for compatibility and equals the brand base. No kit component reads it; use `--cui-action-brand-base`.
- The other brand and accent tokens are relative colors computed from `--cui-action-brand-base`: the same OKLCH steps that take `#0076cf` to each value above. A theme changes the brand with the base alone. Browsers without relative colors keep the fixed values. Check contrast for each palette’s base.

### 2.4 Status

Danger, caution and success mark states the user must notice. They never decorate or label a category. Danger fills only the confirm button of a destructive dialog. Errors pair colour with an icon.

- A workflow state that needs nothing from the user (to do, in review, done) is neutral or uses the brand wash, never a status colour. Every state has a visible name, in a label or a tooltip, and its glyph changes shape as well as colour.
- A real warning always shows in the caution tone with an alert icon, and never folds into ordinary content or a collapsed group.
- A finished item shows no status icon and never decorates success in green. Its row keeps its time. See §9.11.
  <!-- 2026-11-25: "alcuni sembrano warning anche se sono in to test" / "questi messaggi su t3 sono warning ma da noi appaiono come messaggi normali" -->

Opal uses coral for danger, rose for caution and lime for success. For the other palettes, Gosfuig generates the red, orange, and green ramps for danger, caution, and success. In Inkstone, each status fill uses step `500` for base, `600` for hover, and `700` for active. Error text uses `red.600` in Light and `red.300` in Dark to keep at least 4.5:1 contrast on a field.

The hover and active colours follow a theme override of the base through CSS relative colours. `test/derived-palette.test.ts` checks the computed colours against `theme-values.ts`.

### 2.5 Lines

A line is allowed only where a fill would vanish:

1. the 1px inner ring of a floating surface in dark mode;
2. a focus or selection ring;
3. a ring around a colour fill that could match its background (swatch, orb, avatar), neutral at 16–35% alpha;
4. the edge of an island, `--cui-border-island`. It is transparent in Inkstone and visible in both Obsidian modes.

When parent and child resolve to the same level, use a single inner edge in `--cui-border-menu` to separate them.

No other line between islands, around a field, between rows or around an unselected card. A split button is two parts with a 2px gap and 4px inner corners.

### 2.6 Shared grey ramp

Gosfuig generates one achromatic OKLCH ramp for both modes from `packages/inkstone/tokens/inkstone.palette.json`. The theme roles in §2.1 and §2.2 map the two modes to different steps of that ramp. Blue has its own ramp. Use the [Colour reference](/docs/design/color) for the swatches and semantic aliases.

`packages/kit/test/light-palette.test.ts` checks ramp membership, ordering, and contrast on light surfaces. The kit uses the generated sRGB hex values in its CSS theme and publishes the OKLCH token values through the DTCG resolver.

## 3. Typography

- **Interface font:** Inter, with `font-feature-settings: "cv02", "cv03", "cv04", "cv11"`. The app loads it with `font-display: swap`. Use `--cui-font-family-sans` throughout the interface. An article or long-form reading area can set its own font. See [Reading typography](/docs/foundations/reading-typography).
- **Code:** the user's chosen monospace; JetBrains Mono by default. Chrome uses `--cui-font-family-mono` only for code, paths and hex values.
- **Base:** 13px, line height 1.5.

| Step    | Size  | Line height | Weight  | Use                                                     | Token                     |
| ------- | ----- | ----------- | ------- | ------------------------------------------------------- | ------------------------- |
| Micro   | 11px  | 1.2         | 500     | Badge, tag, keycap. One word                            | `--cui-font-size-badge`   |
| Meta    | 12px  | 1.4         | 400     | Description, summary, group label (at 600)              | `--cui-font-size-xs`      |
| Base    | 13px  | 1.5         | 400     | Running text, row labels inside a section               | `--cui-font-size-caption` |
| Label   | 14px  | 1.3         | 500/600 | Row title, menu item, nav item, button, section header  | `--cui-font-size-sm`      |
| Title   | 16px  | 1.3         | 600     | Group title, breadcrumb, phone input text               | `--cui-font-size-md`      |
| Display | 18px+ | 1.2         | 600     | Sheet titles and announcements only                     | `--cui-font-size-lg`+     |

- Line-height tokens: `--cui-font-line-height-compact` 1.15 (one-line chips: tooltip, keycap), `--cui-font-line-height-snug` 1.3 (Label and Title: menu rows, popover text, toasts), `--cui-font-line-height-normal` 1.5 (running text). A component sets its line height; it never inherits the page's.
- Never below 11px.
- Weights 400, 500, 600 only. 400 reads, 500 acts, 600 heads.
- A selected option may go from 500 to 600 only if its box reserves the 600 width.
- Tracking `normal` up to 16px; `-0.01em` to `-0.02em` on display type. No uppercase labels.
- Sentence case everywhere. A label is a noun or short verb phrase. A hint is one line. A badge is one word.
- A section heading is text, not a row. It has no fill, no row height and no capitals: Label or Meta at 600 in secondary text, with a count in tertiary text at 400. Every section heading in one list has the same height.
  <!-- 2026-11-25: "pinned thread e settled non si capisce tantissimo, forse la height é diversa dagli altri?" -->
- Changing numbers use `font-variant-numeric: tabular-nums`.
- Truncate values, never labels, to one line with an ellipsis, and keep the full text reachable (tooltip, accessible name).
- **Proposed:** `text-wrap: balance` on titles and short descriptions, `text-wrap: pretty` on paragraphs.
- Use `…`, `→`, `×`, `⌘` and curly quotes in rendered text.
- Fields use at least 16px text at touch density and on any touch device, whatever its density, to avoid focus zoom on iOS. Medium fields and buttons use 16px text.

## 4. Space

- 4px grid with 2px half steps: `2 · 4 · 6 · 8 · 12 · 16 · 24 · 32`. `10px` only inside compact controls.
- Inside a group < between groups. Title to description 2–4px; rows touch inside their group; groups 16–24px apart.
- More space above a heading than below it.

| Measure                                  | Value                          |
| ---------------------------------------- | ------------------------------ |
| Page inset and gap between islands       | 6px (`--cui-space-1-5`)        |
| Island padding                           | 12–16px                        |
| Header row                               | 36px; 40px at ≤768px           |
| Side panel                               | 360px                          |
| First item inside a 22px corner          | 16px from the edge             |

The space of an island layout goes inside the islands. The page between them reads as a thin seam, the same width on every side.
<!-- 2026-11-24: "i padding delle isole occupano piu spazio tra quelle e il background. questo permette di risparmiare spazio" -->

The header has no bar. It is the first row of islands, and its edges align with the islands below.

## 5. Shape

### 5.1 Radius

**Inner radius = outer radius − the padding between them**, floor 4px. Choose a radius by nesting level, not by component.

| Level                                                         | Radius | Token                  |
| ------------------------------------------------------------- | ------ | ---------------------- |
| Large dialog with inset chrome (export)                       | 24px   | `--cui-radius-dialog`  |
| Island, floating bar, command menu                            | 22px   | `--cui-radius-command` |
| Group inside an island, popover, dialog, nudge                | 16px   | `--cui-radius-card`    |
| Field inside a 22px surface                                   | 14px   | `--cui-radius-lg`      |
| Control: button, segmented track, option card, section header | 12px   | `--cui-radius-md`      |
| Row: menu row, nav item, segment, icon tile                   | 10px   | `--cui-radius-nav`     |
| Badge, tag, keycap                                            | 6px    | `--cui-radius-badge`   |
| Inner corners of a split control                              | 4px    | proposed               |
| Dot, switch, avatar, pill                                     | full   | `--cui-radius-full`    |

Default buttons, fields and segmented tracks use `--cui-radius-md` (12px). Smaller controls and nested segments keep tighter corners.

Iris sets `--cui-radius-scale` to `0.875` in both modes. Its default controls have 10.5px corners and its groups have 14px corners.

Every radius except `none` and `full` is its value times `--cui-radius-scale` (default `1`). A theme changes the shape with the scale, not by editing radii one by one, so the ratios between levels hold. At scale `0` the corners are square; the 4px floor applies to Inkstone only.

### 5.2 Elevation

- Islands in the layout have no drop shadow. Use the island and inset fills in §2.1 to show nesting.
- Floating surfaces have `--cui-shadow-dialog` and, in dark mode, a 1px inner ring.
- A surface revealed with `clip-path` uses `filter: drop-shadow()`.
- No backdrop unless the surface is modal.

## 6. Size

Buttons, icon buttons, fields, select triggers and segmented tracks share one height scale.

| Size | Compact | Comfortable | Touch |
| ---- | ------- | ----------- | ----- |
| `xs` | 24px | 28px | 32px |
| `sm` (default) | 32px | 36px | 40px |
| `md` | 38px | 44px | 50px |
| `lg` | 46px | 52px | 58px |

Comfortable is the default density. Compact multiplies heights by 0.875, and touch multiplies them by 1.125. Heights round to the nearest 2px. A coarse pointer selects touch density automatically. Set `data-cui-density="compact|comfortable|touch"` on an element to set density for its subtree. Font sizes follow the control size, with a 16px minimum for fields at touch density and on touch devices.

Checkbox, Radio and Switch use their own geometry. Menu, listbox, select, combobox and navigation rows use `--cui-control-height-sm` (32px compact, 36px comfortable, 40px touch). Command menu search and result rows add `--cui-space-1` to the sm height (36px compact, 40px comfortable, 44px touch). A segment fills the space inside the track padding. Settings rows have a 56px minimum.

- Use targets of at least 28px on desktop and 40px on a phone. Choose `sm` or larger for standalone controls at touch density. A small mark keeps a 24px hit box.
- In settings, allow 84px per segmented option.
- Icons: one outline set; 16px in controls and rows, 14px in segments, 20px in a rail or phone tab bar; 6–8px from their label.
- A row has a fixed 20px leading slot, so text aligns with or without an icon.
- A list inside a listbox, menu or combobox resets the browser's `ul` and `ol` margin and padding. Its rows start at the surface's padding.
  <!-- 2026-11-25: "perché sono tutti cosi i dropdown? c'è quello spazio inutile" -->
- An icon-only button has an accessible name and a kit Tooltip covering its whole hit area.

## 7. Motion

Inkstone motion follows Emil Kowalski's interface rules, with Apple's rules for gestures. The content changes smoothly; controls respond fast; the keyboard is instant.

### 7.1 Should it animate?

| How often                        | Decision                                    |
| -------------------------------- | ------------------------------------------- |
| Keyboard action, or 100+ a day   | Never. Command menu toggle, shortcuts, Escape, arrow keys, play/pause |
| Tens a day                       | 120ms or nothing. Hover, press, switch, segment in a working panel |
| Occasional                       | Standard. Popover from a click, dialog, sheet, accordion |
| Rare                             | May delight. What's new, onboarding, first export |

If you cannot name the purpose (feedback, origin, state change, avoiding a jump, explanation), do not animate.

### 7.2 Tokens

| Token                          | Value                              | Use                                     |
| ------------------------------ | ---------------------------------- | --------------------------------------- |
| `--cui-motion-ease-out`        | `cubic-bezier(0.23, 1, 0.32, 1)`   | Enter, respond, default                 |
| `--cui-motion-ease-in-out`     | `cubic-bezier(0.77, 0, 0.175, 1)` (proposed) | Something moving across the screen |
| `--cui-motion-ease-drawer`     | `cubic-bezier(0.32, 0.72, 0, 1)`   | Sheets and drawers entering             |
| `--cui-motion-duration-fast`   | 120ms                              | Press, switch, colour, exit             |
| `--cui-motion-duration-normal` | 160ms                              | Tooltip, small popover                  |
| `--cui-motion-duration-panel`  | 200ms                              | Accordion, popover, content change      |
| `--cui-motion-duration-slow`   | 260ms                              | Clip reveal; ceiling for a control      |
| `--cui-motion-duration-rise`   | 400ms                              | Rise: toast, corner card                |

### 7.3 The movements

| Name               | Where                                        | Recipe                                                                         |
| ------------------ | -------------------------------------------- | ------------------------------------------------------------------------------ |
| **Press**          | Buttons, cards                               | `scale(0.97)` (cards `0.98`), 120ms ease-out, on pointer-down                  |
| **Toggle**         | Switch                                       | Thumb `transform` 120ms ease-out; track colour 120ms                           |
| **Pop**            | Popover, menu, list popover, tooltip opened by pointer | In from `scale(0.96)` + fade, 160–180ms; out to `scale(0.98)`, 120ms; `transform-origin` at the trigger. The kit: 160ms (`normal`) in, 120ms (`fast`) out; opened from the keyboard, `data-motion="none"` |
| **Expand**         | Accordion, Collapsible                       | `height` + `opacity` 200ms ease-out, retargets mid-way; chevron rotates in step |
| **Morph**          | The content after a value changes            | The changed property (radius, colour, theme) 150–200ms                         |
| **Collapse to origin** | Closing something that lives on elsewhere | Scale and move into where it can be found again, 200ms ease-out (What's new → nudge) |
| **Rise**           | Corner card, toast                           | From the edge, 400ms (`--cui-motion-duration-rise`); leave 200ms. The kit uses its ease-out |
| **Reveal**         | A surface growing in place                   | `clip-path`, 260ms ease-out                                                     |
| **Slide**          | Phone sheet, side sheet, drawer              | From its edge to 0, 260ms (`slow`) drawer curve; out 200ms (`panel`) ease-out; reverses if reopened mid-exit; tracks the finger 1:1 when dragged; reduced motion fades in place |
| **Ring**           | Selection ring                               | `scale(0.92)` → 1 with fade, 200ms                                              |

Rules for every movement:

- Ease-out for anything entering or responding. Never `ease-in` on UI. `ease-in-out` only for something moving across the screen.
- Exits are faster than entrances and go back toward their origin.
- Animate `transform`, `opacity` and `clip-path`. `height` only for the accordion.
- Use transitions, not keyframes, so motion can be interrupted and reversed. Keyframes only for one-shot entrances.
- Never start from `scale(0)`.
- After the first tooltip opens, the next ones open with no delay and no animation.
- Group entrances stagger 30–80ms per item, and never block input.
- Illustrations play once, under 850ms, then rest.
- Drags track the pointer 1:1 from where it was grabbed, hand their release velocity to the settle animation, and rubber-band at the edges.
- Keyboard-only rules read the last input from `<html data-cui-input>` (`keyboard` or `pointer`), not `:focus-visible`: a script focus after a click reports `:focus-visible` to a mouse user.
- Every spinner turns on one clock, so spinners that mount at different moments stay in phase and read as one activity. **Proposed:** the kit `Spinner` aligns its animation to the document timeline itself.
  <!-- 2026-11-27: "something that actually can be improved in particular about multiple loading spinners" -->
- Reduced motion keeps opacity and colour, drops movement and scale.
- Hover styles only under `@media (hover: hover) and (pointer: fine)`.
- **No materials.** Unlike Apple's design language, Inkstone has no translucency or `backdrop-filter` on the interface. Matte is a trait.

The kit's popover, hover card, dropdown menu, list popovers and tooltip follow Pop, and its toast follows Rise. Several toasts stack like a deck, after Sonner: the newest in front, up to two older ones peeking 12px behind it at 95% and 90% scale with their content hidden, each a step closer to the page colour (`filter: brightness()`) so the cards read apart. A toast is a floating surface: `--cui-shadow-dialog`, with its inner ring in dark mode. A toast enters with a transition from its edge, so the stack moves back while it rises. Hover or focus fans them out with `transform` and `clip-path` over 400ms ease-out; a toast leaves toward its edge in 200ms; `expand` keeps them fanned out. The original Pop overlays use CSS keyframes. The kit keeps each closing surface mounted until its exit finishes. Buttons use Press for pointer input. Keyboard activation and reduced motion skip the scale change.

The kit sheet follows Slide with transitions, and its scrim fades with it. It stays mounted until its exit ends, and the page under it takes clicks during that exit. Opened or closed from the keyboard, it does not move.

The kit dialog follows Pop with keyframes: in from `scale(0.96)` over 200ms, out toward `scale(0.98)` over 120ms, and its scrim fades with it. Opened or closed from the keyboard, it does not move. Moving it to transitions is still proposed.

Alert Dialog follows the same centered Pop and scrim timing with reversible transitions. Context Menu and Menubar panels and their submenus Pop from the anchor. Navigation Menu Pops its shared viewport once, then swaps menus inside it. Collapsible uses Expand on pointer input, with an opacity-only transition when the browser cannot interpolate intrinsic height. Drawer follows Slide using its snap points. Under reduced motion, Drawer fades at its resting position.

## 8. Layout

```
┌──────────────────────────────────────────────────────────────┐
│ ◧ Name                       ⌘K  ⚙   [ Export ][▾]  [ … ]     │  header on the page, no bar
│ ┌──────────────────────────────────────────┐ ┌─────────────┐ │
│ │                                          │ │ ▾ Section … │ │
│ │          content island (still)          │ │ ┌─────────┐ │ │  side panel island, 360px
│ │                                          │ │ │  inset  │ │ │
│ │           ( floating toolbar )           │ │ └─────────┘ │ │
│ └──────────────────────────────────────────┘ └─────────────┘ │
└──────────────────────────────────────────────────────────────┘
  6px inset · 6px gap · 22px island radius
```

- Chrome has fixed sizes. The content takes the rest. A side panel may be resizable with the kit `Resizable`, always between a minimum and a maximum width.
  <!-- 2026-11-24: "integrate something with corvu resizable [...] obviously with a maximum width" -->
- A view opens as a tab in an island, beside the content. Never replace the content with a full screen that needs a "Back to …" button.
  <!-- 2026-11-27: "Back to conversation non serve. Tutte queste isole devono essere [...] apribili con il resizable e la tab" -->
- A read-only view draws no container for controls it does not show. A list draws no row for an item with nothing in it.
  <!-- 2026-11-27: "cosa é questo checkpoint vuoto? non ha molto senso" -->
- **Accordion:** one section open; header is icon, title, secondary summary on the right, chevron; 36px, Label 600, radius 12; icon turns accent when open; everything in an open section is visible. The whole header row is the trigger. The chevron is an icon inside it, not a separate button, and row actions sit over the end of the row, inside its fill.
  <!-- 2026-11-24: "deve essere cliccabile solo l'area con la V ma tutta la riga no?" -->
- **Floating bar:** takes no layout space; its menus open over it; labels keep a minimum width; rarely used actions go to the command menu.
- **Modes** that change what the user is doing (CodeImage's Animate timeline) are the one open question: today the timeline takes canvas space and moves the frame. Until decided, a mode may take space, but entering and leaving it must not rezoom the content.
- **Responsive:** `max-width: 768px` is a phone (`min-width: 769px` the reverse; nothing else). On a phone a panel becomes a bottom sheet with a 36×4 grip, sections become tabs, timelines become lists, and header actions must fit the width.
- Check 1440×900, 1024×768 and 390×844, with visible and overlay scrollbars.

## 9. Patterns

### 9.1 Choosing a control

| The choice                                     | Use                                         |
| ---------------------------------------------- | ------------------------------------------- |
| On or off                                      | Switch                                      |
| 2–4 short options, changed while working       | Segmented control                           |
| Several options where seeing them helps        | Option cards, three across                  |
| Many options known by name                     | Select; Combobox when it needs search       |
| A number in a useful range                     | Slider and a number field                   |
| A value set by dragging                        | The drag and a typed input                  |
| An action                                      | Button; icon button with tooltip in a bar   |

- Inside a modal dialog use segmented, switch or cards, not Select.
- Never a dropdown to manage things the user is building. Use inline affordances.

### 9.2 Settings row

Title (Label 500, primary) and one-line description (Meta, hint) on the left, control on the right. Min 56px, padding 8px 16px. Rows touch inside one group island with 6px vertical padding. Below 900px the control drops under the text.

### 9.3 Settings dialog

Two panes: a 232px left pane with search and nav items at the shared sm height (radius 10, Label 500; current item gets field fill, not accent), and the rows. Breadcrumb title, close button, no footer. 1000×680, capped by the viewport; on a phone it fills the screen less an 8px gutter and the sections wrap three to a row. The kit builds it with `Dialog` `size="settings"`, `chrome="inset"` and the `Sidebar`, `Nav`, `NavItem`, `Main` and `Section` parts. Every section reachable from the command menu. Choices not yet default live in Experiments with a `Default` tag and one "Restore defaults".

In Obsidian, the sidebar uses the inset fill and the main pane uses the canvas fill. Above 768px, inset the main pane by 6px at the top, bottom and outer edge. Its 16px corners follow the panel’s 22px corners. Use the island edge where the panes meet. Keep the title aligned with the sidebar search. At 768px and below, stack the panes and remove the inset. Row groups use white in light mode and the group fill in dark mode.

### 9.4 Option card

No border; field fill, radius 12, padding 12; a 68px preview well (radius 8) over a Label name. Selected: fill one step up and `outline: 2px solid` accent with `outline-offset: -2px`. A preview is a schematic in the option's own colours, not a miniature of real content.

### 9.5 Overlays

| Overlay      | When                                   | Backdrop | Focus                                |
| ------------ | -------------------------------------- | -------- | ------------------------------------ |
| Tooltip      | Name an icon, explain a value          | None     | Opens on hover and keyboard focus    |
| Hover card   | Show several facts or a description    | None     | Opens on hover, focus and click      |
| Popover      | Pick a value for one row               | None     | Moves in, returns to the trigger     |
| Menu         | Choose an action                       | None     | Moves in, returns to the trigger     |
| Command menu | Find anything by name                  | None     | Trapped, returns on close            |
| Sheet        | A panel on a phone; a side sheet for a record's details or form | Scrim when modal | Trapped when modal, returns on close |
| Dialog       | Settings, or a decision that blocks    | Scrim    | Trapped, returns on close            |

- A picker opens anchored to its row, over the panel that holds it: 360px, radius 16, padding 16.
- A side sheet floats 8px in from the top, bottom and its edge of the area it covers, with all corners rounded. Mount it in the content island so it and its scrim cover the island, not the sidebar. Choosing another record while it is open swaps its content in place. At 768px and below it becomes a bottom sheet with the grip.
- A dialog is for settings and for blocking decisions, not for confirming something undoable.
- Solid dialogs default to inline chrome. An inline dialog puts its optional decorative icon beside the title, with the close button on the same row. Its description spans the content width. Use 16px corners, 20px insets at comfortable and touch density, and 16px insets with tighter gaps at compact density. Width follows dialog size. A full-size dialog reaches the viewport edges with square corners.
- Put long content in the scrolling body so the title and actions stay visible. A form can compose titled groups of related fields. Use a well for one block such as an export preview.
- A tooltip is one line that names one thing. A description, or more than one fact, goes in a hover card beside its trigger, on the right unless there is no room, wrapped at about 20rem. It opens on click too, so touch works. Never use the `title` attribute. Everything in a hover card is reachable another way. Use the kit `HoverCard`: `right-start` by default, a click or tap opens it at once, Pop motion, and the floating surface. Moving to the next trigger while a card is open moves that card: it slides to the new trigger and resizes to the new content in 200ms ease-out, with no second pop. From the keyboard it swaps in place. Hover cards share one card per page; a `HoverCardGroup` gives a set of triggers their own. A text trigger has a dotted underline in the hint tone that takes the text colour on hover and while open.
  <!-- 2026-11-26: "anziché usare title dovevamo usare hovercard laterale a destra" -->
- A list in a menu or hover card has one line per entry: state icon, identifier, title truncated. Show nesting by indent, and drop a prefix every entry shares. Two or more entries for one action go in a submenu labelled with the count. A long list caps at about 24rem and scrolls on its own. In a hover card, use `HoverCardList` and `HoverCardItem`; the icon slot stays when an entry has no icon.
  <!-- 2026-11-25: "quando ci sono molti task annidati la UI é incomprensibile su questa hover card" -->
  <!-- 2026-11-26: "il menù è pieno di 'Open NomePr'. E sbagliatissimo" -->
- Escape closes the innermost layer only.
- Fit anchored overlays to the available space around the trigger. Scroll long content inside the overlay and keep the focused item in view.
- Keep the 6px menu insets fixed while rows scroll. The 24rem cap applies to the rows. The available height includes both insets.
- Scrollbars inside overlays set `scrollbar-color`; never mix it with `::-webkit-scrollbar`.

### 9.6 Command menu

`Mod+K` everywhere. Default to bottom centre, 16px from the edge on desktop and top centre, 8px from the edge on phones. Use top centre for multi-page search so the input stays still as the results change. On nested lists, replace the search icon with a back arrow and name the scope in the placeholder. From the third level, show a compact path above search with the current page in a badge. Custom views keep the path above their content. Use centre for a fixed-size picker. Width `min(640px, …)`, radius 22, padding 8, six standard rows at 40px each in comfortable density, no scrim. Grouped under Meta 600 labels. Search uses the panel background and a 16px query. The highlighted row uses `--cui-surface-field-hover`. On hover, the page chevron and back arrow move 2px in the direction of travel over 120ms. Touch and reduced motion keep both arrows still. Enter applies the preview and Escape restores the previous value. It lists every visible option, action and setting, read from the same data as the controls.

- A group label in a menu has about `--cui-space-2` above it and `--cui-space-1` below. The first label adds no space above.
  <!-- 2026-11-26: "il padding-top di skills etc mi sembra troppo, alleggeriamolo" -->
- The key hints sit in a footer row of keycaps (`↑↓ Navigate`, `↵ Run`, `esc Close`), not in the input row.
  <!-- 2026-11-26: "Mi piace tantissimo questo dropdown fatto cosi per lo slash menu" -->
- Keep page actions at the end of the footer, visible as the content scrolls. On forms, keep the Escape hint on the left and align the primary action with the field’s right edge.
- Place the icon before the name. Short descriptions go on the right. Longer descriptions can wrap to two lines below the name. On phones, move descriptions below the name, wrap the name to two lines and hide per-row shortcuts.
- Use a hover card for short details that need no permanent space. An optional preview follows the highlight beside the results, below them on phones. The split layout can grow to 56rem. The preview scrolls independently and leaves focus in search.

### 9.7 Actions in dialogs and toasts

Close and Confirm on the right; a tertiary action is a small ghost icon button on the left. No full-width buttons on desktop. A toast action is an inline text action. On a phone the footer stacks. In landscape, an inline dialog keeps its actions in a wrapping row to leave room for the body.

An action at the end of a sentence or notice is a text link after `--cui-space-2`, in default text, underlined on hover. Never a button box pressed against the text.
<!-- 2026-11-25: "Il pulsante sign in se possibile devi farlo di tipo link perché li senza spazio é orrendo" -->

### 9.8 Tag and keycap

- **Tag:** `1px 6px`, radius 6, neutral fill, Micro 500, secondary tone, one word.
- **Keycap:** Micro, secondary tone, field fill, radius 6, min width 20px. One style everywhere.

### 9.9 New things

A 6–7px accent dot on the new control, at most three in the app, never animated. A release announcement is a small corner card once per release; a large showcase only for a big one; never a blocking dialog.

### 9.10 Empty, loading, error

A loading control swaps its icon for a spinner and keeps its width. A loading region shows a skeleton of the content in place. An empty state names what is missing and offers the one action that fixes it. An error says what happened and what to do, where it happened.

Loading never shows the empty state, not even for one frame. While the next content loads, keep the previous content or show a skeleton. Keep recently viewed content cached so going back is instant.
<!-- 2026-11-27: "ricrea tutta la pagina senza cachare [...] un momento con un flash" -->

### 9.11 Rows in a list

- The leading slot holds what tells the item apart from its neighbours: its type, its source, its owner. Never a generic icon repeated on every row. A label that is the same on every row goes in the accessible description, not on screen.
  <!-- 2026-11-24: "put an icon of the sub agent provider (claude, codex etc)" -->
- The trailing slot has one meaning. It shows the time by default, and an icon only for live work, a failure, a stop or a request for the user.
  <!-- 2026-11-24: "what's the difference between the 'completed' sub agent status than the '1h' date" -->
- Show ownership by nesting the item under its owner, not by a separate section that changes with the selection. Keep organising groups (pinned, archived) outside that tree.
  <!-- 2026-11-24: "Greeting compare sotto un'intestazione separata Threads, senza una relazione visiva con il progetto" -->
- A summary and its members are one row: the live member first, then the count that opens the rest. A fact every member shares goes once on the group row.
  <!-- 2026-11-27: "fai una riga unica" / "la doppia source effettivamente non serve" -->
- A large flat group gets a second level by the owner the user recognises, with an avatar and a count, instead of long paths on every row.
  <!-- 2026-11-27: "group skills also for repository name" -->

### 9.12 Background work

Work that runs while the user does something else stays visible as one control near where the user acts. It shows a count and how many are still active, for example "3 tasks · 1 running". It opens the list, where each item shows what it runs and for how long. It stays until nothing is left.
<!-- 2026-11-24: "abbiamo modo di evidenziare quando ci sono dei sotto agenti che stanno facendo qualcosa in background?" -->
<!-- 2026-11-27: "un 'process executor' [...] nell'header [...] un indicatore [...] al click voglio vedere le info" -->

### 9.13 Data and technical values

- Show data as what it is: lines of a file, a diff, or name and value rows. Raw JSON only for data with no known shape.
  <!-- 2026-11-25: "ha poco senso e forse ha piu senso vedere una diff / read del file con pierre" -->
- A technical value (command, path, query) shows itself, not a verb about it. The part that identifies it is primary text, the rest is tertiary mono, truncated. Opened, the full value is highlighted in the code font with a Copy button.
  <!-- 2026-11-24: "Ridisegnerei la parte di accordion del comando in modo che sia piu esplicito [...] voglio poterlo eventualmente copiarlo" -->
- Running work shows its elapsed time at the end of its row, in tabular figures with a reserved width. The time stays once the work ends.
  <!-- 2026-11-25: "aggiungi anche il timer" -->
- An author line is the author's mark in a rounded tile, the name in primary text, then facts in secondary text joined by " · ".
  <!-- 2026-11-24: "the rounded square was actually fine [...] short model name / reasoning" -->

### 9.14 Figures

A figure shows a value and what the reader needs to judge it. Use `Statistic` for one figure, `StatisticGroup` for several, `Meter` for a value in a range, `SegmentBar` for the parts of a whole, `BarList` for a ranking, `Tracker` for a history of checks and `DataList` for name and value rows.

- The value is primary text at 600 in tabular figures: 14, 20 or 32px. Label, unit and context are secondary. One 32px figure per panel.
- A trend is neutral. Its arrow gives the direction and its text the comparison. The danger tone is only for a change the user must notice, and brings an alert icon. A change that rounds to zero says "No change", without an arrow.
- Data is neutral: a bar uses primary text, and parts use up to four steps of it (100, 70, 48 and 32%) mixed into the island. Group the rest as "Other". A colour appears only when it already means something to the reader, such as a brand.
- A value near its limit turns to the caution tone and brings an alert icon. A failed check is taller as well as red. A passed check stays neutral.
- Figures in tiles use field fill, radius 12 and padding 12, 6px apart. A tile that is a choice follows the option card (§9.4).
- The kit draws no charts. `Statistic.Visual` is the slot for the app's own.

### 9.15 Avatar

A person is an avatar: their picture when there is one, otherwise one or two initials on a hue derived from their id, never from their name. Full radius with the §2.5 ring. The name is in the tooltip and the accessible name. Sizes come from the shared control scale (`xs` by default) and follow density. An unassigned owner is an empty dashed circle in secondary text colour. The fill is OKLCH at lightness 0.48 in dark and 0.86 in light, so the initials reach 5.5:1 and 10:1 on every hue. Use the kit `Avatar`.
<!-- 2026-11-25: "il badge dell'utente sia piu comprensibile magari usando l'avatar [...] con le iniziali" -->

### 9.16 Forms and inputs

- Use `--cui-space-2` (8px) between a field label, its control and its hint or error. Leave more space between fields so the hint stays with its control.
- A setup form asks the main choice first and puts the advanced methods behind a disclosure. Each method has a one-line hint on where to find its value. An error sits under the field that caused it and clears when the method changes.
  <!-- 2026-11-24: Settings → Connections review, four radios "senza istruzioni" -->
- A suggested value is the field's placeholder with a Tab keycap to accept it, not a separate chip.
  <!-- 2026-11-25: "mettiamola come placeholder al posto del placeholder attuale, con la hint" -->
- Context attached to an input is a chip above it: the source's mark, the key at 600, the title truncated, on `--cui-action-brand-soft-base`, with a remove button. Attaching never sends.
  <!-- 2026-11-26: "Lo metterei sopra con il colore blu [...] con il logo jira" -->
- A text input has no formatting toolbar. Formatting comes from shortcuts and renders as you type.
  <!-- 2026-11-26: "i pulsanti sotto come bold italic etc non servono a niente" -->

## 10. Accessibility

- Contrast 4.5:1 for text up to 18px; 3:1 for large text, icons, rings and control edges. Both themes.
- The off switch track contrasts by at least 3:1 with the page, island, field and white thumb in both themes. The thumb position also indicates the state.
- Every control works from the keyboard. Pickers and cards open with Enter and Space. Lists preview on focus as on hover.
- One focus ring: 2px, 2px offset, `--cui-focus-color`, on `:focus-visible`. In packed lists, trees and toolbars the ring sits inside the row (`outline-offset: calc(var(--cui-focus-width) * -1)`) and shows only for keyboard input, so it never covers a neighbour.
  <!-- 2026-11-24: "forse anche l'outline che va sopra quel new thread non va bene?" -->
- Closing an overlay returns focus to its trigger. Closing a corner card moves focus to the next control, never into a text field.
- A dialog on a phone does not focus a text field on open.
- Every icon button and field has an accessible name.
- Colour is never the only signal.
- Chrome is the reference browser; check Firefox and Safari once per change.

## 11. Rejected

Do not propose these again without a new reason.

| Rejected                                              | Instead                                       |
| ----------------------------------------------------- | --------------------------------------------- |
| Compact bordered panels, 28px rows, 300px panel       | Islands, 36px rows, 360px panel               |
| Several accordion sections open                       | One open                                      |
| "More / Less" inside a section                        | Everything visible                            |
| Inline dropdowns that push content                    | Anchored overlays                             |
| A dock that takes its own row                         | A floating bar                                |
| A dimmed modal for a picker                           | No backdrop                                   |
| Tiny real-content thumbnails; palette strips          | A schematic in the option's colours           |
| Full-width buttons in toasts and dialogs              | Inline action; ghost tertiary on the left     |
| A floating chip with × over the content               | An affordance beside the content              |
| Dropdowns to manage steps                             | Inline cards, direct manipulation             |
| Draggable bezier handles                              | Read-only curve and a typed value             |
| A blocking "What's new" dialog; a "7 new things" toast | Corner card, dots, archive                   |
| Native SVG `title` as a tooltip                       | The kit Tooltip                               |
| `title` attribute for a description                   | A hover card                                  |
| A status footer for ambient state                     | A header control shown only when it needs action |
| A full screen with "Back to …"                        | A tab in an island                            |
| A formatting toolbar under a text input               | Shortcuts that render as you type             |
| A generic icon and the same label on every row        | The item's own mark in the leading slot       |
| Glass, blur, dot grids as decoration                  | Matte surfaces                                |
| Text under 11px                                       | 11px minimum                                  |

## 12. Review checklist

- [ ] The content stays still when anything opens; previews do not reflow anything.
- [ ] Fills follow §2.1 and edges follow §2.5.
- [ ] Accent only for focus, selection, on, new and one primary action; selected rows are neutral.
- [ ] Text from §3, at least 11px, weights 400/500/600, mostly secondary.
- [ ] Radii follow nesting.
- [ ] Controls align on the shared size and density scale. Standalone targets ≥28px desktop, ≥40px phone.
- [ ] Tabular numbers; truncated text reachable.
- [ ] Motion named in §7.3; ease-out; ≤260ms for controls; nothing from the keyboard; reduced motion handled.
- [ ] Keyboard works, focus visible and returned, Escape closes one layer.
- [ ] Dark and light at 1440×900, 1024×768, 390×844.
- [ ] Values from `--cui-*` tokens; any literal explained in the pull request.

## 13. Changing a rule

1. Build the alternative next to the current one (a flag in the app, a story in the kit).
2. Check it in both themes at the three sizes.
3. If the maintainer picks it, make it the default, delete the loser, and update this file and the matching docs page in the same pull request.
