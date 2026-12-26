# Collections and choices

Keep committed values in application state. Give every control a unique key and every choice a stable ID. A label can change when the language changes. The ID stays the same.

| Control | Data and interaction |
| --- | --- |
| `Theme::listbox` | Add `headless::ListboxItem`s. Arrow keys move focus. Space, Return and click call `on_choose`. |
| `Theme::virtualized_listbox` | Share a large `Rc<[ComboboxOption]>` and give each list its own `VirtualizedListboxState`. Only the viewport and overscan mount. |
| `Theme::multi_select` | Supply `SelectOption`s, selected IDs and a `SelectState`. Arrows move focus. Return and Space toggle an item. Escape closes the list. |
| `Theme::combobox` | Edit in place. Type or press an arrow key to open the list. Return chooses the highlighted option. |
| `Theme::dropdown_picker` | Activate a trigger to focus search inside a floating picker. Choosing or pressing Escape returns focus to the trigger. |
| `Theme::radio_list` | Add `headless::RadioItem`s. Arrow keys select immediately by default. |
| `Theme::option_card_group` | Use the same radio API. Supply a preview and a badge with `Theme::option_card` in `render_item`. |
| `Theme::checkbox_group` | Pass `ComboboxOption`s to `options` and the checked IDs to `selected`. Each checkbox has a Tab stop. Space toggles it. |
| `Theme::toggle_button` | Pass the pressed state and handle `on_toggle`. Keep the label constant. |
| `Theme::toggle_group` | Add `headless::SegmentedItem`s. Arrows move focus. Space and Return activate a button. Set `selected_id` for one value or `selected` on each item for multiple values. |
| `Theme::table` | A virtualized table with a fixed header. Bind a `headless::TableState` with `interactive` for grid navigation and selection. |

## Editable and floating pickers

Use `current(Some(id))` for a single value. To toggle several values with the same search, pass `selected(&ids)` and update those IDs in `on_choose`. The selection stays open. Backspace edits the query first and can remove the last enabled selection once the query is empty. The [notification example](../examples/catalog/actions.rs) shares one selection between a searchable picker and a plain select.

`ComboboxState` stores the editor, IME session and highlighted option. Keep the selected ID separately. Pass each view's overlay list to `root` so suggestions float above the layout.

```rust
use codeui_rune::{
    Theme, collections::Combobox,
    headless::{ComboboxOption, ComboboxState},
    root, rune::El,
};

#[derive(Default)]
struct App {
    city: Option<String>,
    search: ComboboxState,
}

fn view(s: &App) -> El {
    let t = Theme::dark();
    let cities = [
        ComboboxOption::new("rome", "Rome").detail("Italy"),
        ComboboxOption::new("tokyo", "Tokyo").detail("Japan"),
    ];
    let picker = Combobox::new("city", "City", &s.search, cities, |s: &mut App| &mut s.search)
        .placeholder("Choose a city")
        .current(s.city.as_deref())
        .on_choose(|s, id, _| s.city = Some(id.to_owned()));
    let mut overlays = Vec::new();
    let field = t.combobox(picker, &mut overlays);
    root(t.island().child(field), overlays)
}
```

Use `t.dropdown_picker(picker, &mut overlays)` for a trigger with a separate search field. Use `t.search(picker, &mut overlays)` for application-provided suggestions. Search preserves the typed query when the user chooses a result.

Set `description`, `required` and `invalid` on the builder to expose validation to assistive technology. Escape dismisses the popup and preserves the selected ID. Add `.on_clear(|s, _| s.city = None)` to let a second Escape or Backspace clear the selection.

## Large lists

```rust
use std::rc::Rc;
use codeui_rune::{
    Theme, collections::VirtualizedListboxState, headless::ComboboxOption, rune::El,
};

struct Log {
    rows: Rc<[ComboboxOption]>,
    focus: VirtualizedListboxState,
    selected: Option<String>,
    revision: u64,
}

fn records(s: &Log, t: &Theme) -> El {
    t.virtualized_listbox("log", "Events", &s.focus, s.rows.clone(), |s: &mut Log| &mut s.focus)
        .visible_rows(8)
        .overscan(4)
        .version(s.revision)
        .current(s.selected.as_deref())
        .on_choose(|s, id, _| s.selected = Some(id.to_owned()))
        .build()
}
```

Each row uses the current control height. Keep custom row content within that height. `version` enables Rune's row-key cache. Increment it whenever a key or the order changes, including sorting and filtering. Omit it if you cannot guarantee that. The same rule applies to tables.

## Tables

```rust
use codeui_rune::{Theme, headless::{TableColumnSpec, TableState}, rune::El};

struct App {
    grid: TableState,
    rows: Vec<(String, String)>,
}

fn table(s: &App, t: &Theme) -> El {
    t.table("files", "Files", s.rows.len())
        .columns([
            TableColumnSpec::new("file", "File"),
            TableColumnSpec::new("size", "Size"),
        ])
        .row_id(|s: &App, i| s.rows[i].0.as_str().into())
        .striped(true)
        .interactive(|s: &App| &s.grid, |s| &mut s.grid)
        .cells(&s.grid, |s: &App, i, column| match column {
            "file" => s.rows[i].0.clone(),
            _ => s.rows[i].1.clone(),
        })
}
```

Grid arrows move the active cell. Shift extends a range. Page Up and Page Down move by the configured viewport height. For sortable headers, set `sortable(true)` on a column and apply the ordering in `on_sort`. The app can sort its data locally or request the corresponding page from a service.
