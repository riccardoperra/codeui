use std::rc::Rc;

use crate::{
    inspect::{a11y, has_state, rect},
    support::{assert_frame, focused, press},
};
use codeui_rune::{
    Theme,
    collections::VirtualizedListboxState,
    headless::{ComboboxOption, ListboxItem},
    root,
    rune::{Key, col},
};

use super::mount;

#[derive(Default)]
struct List {
    preview: Option<String>,
    selected: Option<String>,
}

#[test]
fn listbox_separates_keyboard_preview_from_selection_and_skips_disabled_rows() {
    let mut rt = mount(List::default(), |s, _| {
        let list = Theme::dark()
            .listbox("fruit", "Fruit")
            .active_id(s.preview.as_deref())
            .items(["Apple", "Banana", "Citrus", "Dates"].map(|label| {
                ListboxItem::new(label, label)
                    .disabled(label == "Banana")
                    .selected(s.selected.as_deref() == Some(label))
            }))
            .on_active_id(|s: &mut List, id| s.preview = Some(id.into()))
            .on_choose(|s: &mut List, _, id| s.selected = Some(id.into()))
            .build();
        root(col().padding(16.).child(list), [])
    });
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("fruit-item-Apple"));
    press(&mut rt, Key::Down);
    assert_eq!(rt.state.preview.as_deref(), Some("Citrus"));
    assert!(rt.state.selected.is_none());
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.selected.as_deref(), Some("Citrus"));
    assert!(has_state(&a11y(&rt, "fruit-item-Citrus"), "selected"));
    press(&mut rt, Key::Text("d".into()));
    assert_eq!(focused(&rt).as_deref(), Some("fruit-item-Dates"));
    rt.click("fruit-item-Banana");
    rt.frame(0.);
    assert_eq!(rt.state.selected.as_deref(), Some("Citrus"));
    rt.click("fruit-item-Apple");
    rt.frame(0.);
    assert_eq!(rt.state.selected.as_deref(), Some("Apple"));
    assert_frame(&rt, 28.);
}

struct Large {
    options: Rc<[ComboboxOption]>,
    state: VirtualizedListboxState,
    selected: Option<String>,
    preview: Option<String>,
}

#[test]
fn virtual_list_mounts_a_bounded_window_and_reveals_far_away_keyboard_targets() {
    let rows = (0..10000)
        .map(|i| {
            ComboboxOption::new(format!("id{i}"), format!("Item {i}")).disabled(i == 1 || i == 9999)
        })
        .collect();
    let mut rt = mount(
        Large {
            options: rows,
            state: VirtualizedListboxState::default(),
            selected: None,
            preview: None,
        },
        |s, _| {
            let list = Theme::light()
                .virtualized_listbox(
                    "logs",
                    "Logs",
                    &s.state,
                    s.options.clone(),
                    |s: &mut Large| &mut s.state,
                )
                .current(s.selected.as_deref())
                .visible_rows(6)
                .overscan(2)
                .version(1)
                .on_active(|s, id, _| s.preview = Some(id.into()))
                .on_choose(|s, id, _| s.selected = Some(id.into()))
                .build();
            root(col().padding(16.).child(list), [])
        },
    );
    assert!(rt.find("logs-item-id0").is_some());
    assert!(rt.find("logs-item-id3000").is_none());
    assert!(rt.elements().len() < 140, "bounded initial window");
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("logs"));
    press(&mut rt, Key::Down);
    assert_eq!(rt.state.preview.as_deref(), Some("id2"));
    assert!(rt.state.selected.is_none());
    press(&mut rt, Key::End);
    assert_eq!(rt.state.state.active_id(), Some("id9998"));
    assert!(rt.find("logs-item-id0").is_none());
    let last = rect(&rt, "logs-item-id9998");
    let bounds = rect(&rt, "logs");
    assert!(last[1] >= bounds[1] && last[1] + last[3] <= bounds[1] + bounds[3] + 1.);
    assert!(rt.elements().len() < 140, "bounded final window");
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.selected.as_deref(), Some("id9998"));
    assert!(has_state(&a11y(&rt, "logs-item-id9998"), "selected"));
    press(&mut rt, Key::Home);
    rt.click("logs-item-id1");
    assert_eq!(rt.state.selected.as_deref(), Some("id9998"));
    rt.click("logs-item-id3");
    rt.frame(0.);
    assert_eq!(rt.state.selected.as_deref(), Some("id3"));
    // Keep the pointer over a row while the keyboard scrolls the viewport.
    // A recycled row under that pointer must not steal Enter.
    press(&mut rt, Key::End);
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.selected.as_deref(), Some("id9998"));
    let (x, y) = rt.find("logs-item-id9996").unwrap();
    rt.pointer_move(x, y);
    rt.frame(0.);
    assert_eq!(rt.state.preview.as_deref(), Some("id9996"));
    assert_eq!(rt.state.selected.as_deref(), Some("id9998"));
    assert_frame(&rt, 28.);
}

#[test]
fn virtual_list_preserves_typeahead_and_tracks_highlight_by_id_across_reordering() {
    let rows = ["Rome", "Tokyo", "Tallinn", "Athens"].map(|city| ComboboxOption::new(city, city));
    let mut rt = mount(
        Large {
            options: rows.into(),
            state: VirtualizedListboxState::default(),
            selected: None,
            preview: None,
        },
        |s, _| {
            let list = Theme::dark()
                .virtualized_listbox(
                    "places",
                    "Places",
                    &s.state,
                    s.options.clone(),
                    |s: &mut Large| &mut s.state,
                )
                .selected(["Rome", "Tokyo"])
                .on_choose(|s, id, _| s.selected = Some(id.into()))
                .build();
            root(col().padding(16.).child(list), [])
        },
    );
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Text("t".into()));
    assert_eq!(rt.state.state.active_id(), Some("Tokyo"));
    press(&mut rt, Key::Text("a".into()));
    assert_eq!(rt.state.state.active_id(), Some("Tallinn"));
    rt.update(|s, _| Rc::make_mut(&mut s.options).reverse());
    rt.frame(0.);
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(rt.state.selected.as_deref(), Some("Tallinn"));
    assert_frame(&rt, 28.);
}
