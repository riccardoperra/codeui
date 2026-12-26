# Fields

Keep the editor state in your application and pass a stable key and accessible label for each field. The [release draft](../examples/catalog/fields.rs) combines all ten controls. Run it with `pnpm exec cargo run --locked -p codeui-rune --example catalog` from the workspace root.

| Control | State and behavior |
| --- | --- |
| `Theme::calendar` | Pass a `headless::DatePicker` bound to `DatePickerState`. Arrows move by day or week, Page Up and Page Down by month, and Shift plus those keys by year. Enter or Space selects. Use `DatePickerState::new_range` for two-pick ranges. Escape cancels a pending range. |
| `Theme::date_field` | Bind `headless::DateField` to `DateFieldState`. Type digits, move between segments with Left and Right, or step with Up and Down. Set `date_order` or `locale` when the ISO default is unsuitable. |
| `Theme::date_picker` | Use the same date builder and pass an overlay list. Enter or Space on the trigger, or Alt+Down on a segment, opens the calendar. Selection and Escape return focus to the trigger. |
| `Theme::time_field` | Bind `headless::TimeField` to `TimeFieldState`. Configure the hour cycle, optional seconds, step and bounds. |
| `Theme::number_field` | Supply a key and `headless::NumberField` bound to `NumberFieldState`. The two step buttons share the same bounds, codec and callbacks as arrow keys and assistive edits. `Theme::number_input` omits both buttons. |
| `Theme::text_area` | Bind a `rune::TextEdit` with `on_edit`. Return adds a newline, the primary modifier plus Return submits, and Tab leaves the field. Set `rows` or `auto_grow(min, max)` to control the scroll viewport. |
| `Theme::password_input` | Bind a `rune::SecretInput`. Tab to the visibility toggle and press Enter or Space. Leaving the group masks the value again. Read the value at submission using `expose_secret` or `take_secret`. |
| `Theme::otp_field` | Bind one `rune::TextEdit` for the whole code. Pasting a complete code replaces an incomplete draft. `group_size` adds visual separators. The default filter accepts ASCII digits. Use `accepts` for another alphabet and keyboard. |
| `Theme::search` | Pass a [Combobox](collections.md) and an overlay list. Your application supplies suggestions in their final order. The query stays in the editor after selection. |
| `Theme::file_field` | Store a `fields::FileFieldState`. Click, Enter and Space open the platform picker. Drop files onto the same target. Tab to a removal button and press Delete, Backspace, Enter or Space. |

## Date and time

Use `on_change` to synchronize another field when the accepted value changes. Rune can also call `on_commit` on blur. Use `today` to supply a local civil date from the app. Setting the locale controls formatting and the start of the week. Pass `DateLabels` for localized names and accessibility announcements.

```rust
use codeui_rune::{
    Theme, root,
    headless::{DateField, DateFieldState, DateValue},
    rune::El,
};

struct App {
    publish: DateFieldState,
    today: DateValue,
}

fn view(s: &App, theme: &Theme) -> El {
    let mut overlays = Vec::new();
    let field = DateField::new(&s.publish)
        .key("publish")
        .label("Publish date")
        .today(s.today)
        .min(s.today)
        .on_edit(|s: &mut App| &mut s.publish);
    let picker = theme.date_picker(field, &mut overlays);
    root(theme.island().child(picker), overlays)
}
```

## Choosing files

The field calls Rune's `Tx::pick_file` or `Tx::pick_files` and accepts `FileHandle` drops. The host owns the dialog. File filters supplied through `dialog_options` are picker hints. Enforce extension, count and size limits on both entry points with the builder methods.

```rust
use codeui_rune::{Theme, fields::FileFieldState, rune::El};

#[derive(Default)]
struct App {
    assets: FileFieldState,
    dirty: bool,
}

fn assets(s: &App, theme: &Theme) -> El {
    theme.file_field("assets", "Release files", &s.assets, |s: &mut App| &mut s.assets)
        .max_files(4)
        .accept_extensions(&["md", "zip"])
        .max_file_size(8_000_000)
        .on_change(|s, _| s.dirty = true)
        .build()
}
```

Single-file mode keeps the previous file on cancellation or rejection. Multiple selection appends accepted files and reports rejected entries through `on_reject`. The first rejection appears in an alert. Use `on_dialog_error` to handle host failures separately.

`FileFieldState::files()` returns the accepted handles. Size comes from metadata once at selection time and can be unavailable. A configured size limit rejects an unknown size. The app owns any checks of actual file contents, uploads and decoding. Keep expensive reads off the render thread. Cache previews by `FileItem::id()` and supply them with `render_preview`.
