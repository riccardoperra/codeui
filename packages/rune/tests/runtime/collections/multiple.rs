use super::mount;
use crate::{
    inspect::{a11y, has_state},
    support::{assert_frame, focused, press},
};
use codeui_rune::{
    Density, Theme,
    collections::Combobox,
    headless::{ComboboxOption, ComboboxState, SelectOption, SelectState},
    root,
    rune::{Cx, El, Key, Tx, col},
};

#[derive(Default)]
struct App {
    multiple: SelectState,
    search: ComboboxState,
    popup: bool,
    disabled: bool,
    selected: Vec<String>,
}

fn choose(s: &mut App, id: &str, _: &mut Tx) {
    if s.selected.iter().any(|i| i == id) {
        s.selected.retain(|i| i != id);
    } else {
        s.selected.push(id.into());
    }
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let t = Theme::dark().with_density(Density::Touch);
    let mut overlays = vec![];
    let values = [("a", "Apple"), ("b", "Berry"), ("c", "Cherry")];
    let select = t
        .multi_select("fruit", "Fruit")
        .options(values.map(|(id, label)| SelectOption::new(id, label).disabled(id == "b")))
        .selected(&s.selected)
        .disabled(s.disabled)
        .build(
            &s.multiple,
            |s: &mut App| &mut s.multiple,
            choose,
            &mut overlays,
        );
    let combo = Combobox::new(
        "pick",
        "Pick fruit",
        &s.search,
        values.map(|(id, label)| ComboboxOption::new(id, label).disabled(id == "b")),
        |s: &mut App| &mut s.search,
    )
    .selected(&s.selected)
    .on_choose(choose);
    let picker = if s.popup {
        t.dropdown_picker(combo, &mut overlays)
    } else {
        t.combobox(combo, &mut overlays)
    };
    root(
        col()
            .w(310.)
            .gap(12.)
            .padding(16.)
            .child(select)
            .child(picker),
        overlays,
    )
}

#[test]
fn multiple_select_toggles_enabled_rows_without_dismissing() {
    let mut rt = mount(App::default(), view);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("fruit-value"));
    press(&mut rt, Key::Enter);
    assert!(rt.state.multiple.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("fruit-content-item-a"));
    assert!(has_state(&a11y(&rt, "fruit-content"), "multiselectable"));
    assert_frame(&rt, 40.);
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(rt.state.selected, ["a"]);
    press(&mut rt, Key::Down);
    assert_eq!(focused(&rt).as_deref(), Some("fruit-content-item-c"));
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.selected, ["a", "c"]);
    assert!(rt.state.multiple.is_open());
    assert!(has_state(&a11y(&rt, "fruit-content-item-a"), "selected"));
    assert!(has_state(&a11y(&rt, "fruit-content-item-c"), "selected"));
    rt.click("fruit-content-item-a");
    rt.frame(0.);
    assert_eq!(rt.state.selected, ["c"]);
    press(&mut rt, Key::Escape);
    assert!(!rt.state.multiple.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("fruit-value"));
    assert_eq!(a11y(&rt, "fruit-value")["value"], "Cherry");
    press(&mut rt, Key::Down);
    assert_eq!(focused(&rt).as_deref(), Some("fruit-content-item-c"));
    assert_frame(&rt, 40.);
}

#[test]
fn multiple_pickers_keep_committed_choices_and_backspace_edits_the_query_first() {
    for popup in [false, true] {
        let mut rt = mount(
            App {
                disabled: true,
                popup,
                ..App::default()
            },
            view,
        );
        let trigger = if popup {
            "pick-value-trigger"
        } else {
            "pick-trigger"
        };
        press(&mut rt, Key::Tab);
        assert_eq!(focused(&rt).as_deref(), Some(trigger));
        press(&mut rt, Key::Down);
        press(&mut rt, Key::Enter);
        assert!(rt.state.search.is_open());
        assert_eq!(rt.state.selected, ["a"]);
        assert!(has_state(&a11y(&rt, "pick-listbox"), "multiselectable"));
        assert_frame(&rt, 40.);
        press(&mut rt, Key::Text("c".into()));
        press(&mut rt, Key::Enter);
        assert_eq!(rt.state.selected, ["a", "c"]);
        press(&mut rt, Key::Backspace);
        assert_eq!(rt.state.selected, ["a", "c"]);
        assert!(rt.state.search.search().text.is_empty());
        press(&mut rt, Key::Backspace);
        assert_eq!(rt.state.selected, ["a"]);
        rt.click("pick-option-c");
        rt.frame(0.);
        assert_eq!(rt.state.selected, ["a", "c"]);
        assert!(rt.state.search.is_open());
        press(&mut rt, Key::Escape);
        assert_eq!(focused(&rt).as_deref(), Some(trigger));
        assert_eq!(a11y(&rt, trigger)["value"], "Apple, Cherry");
        assert_frame(&rt, 40.);
    }
}

#[test]
fn multiple_select_keeps_touch_targets_full_size_during_the_entrance() {
    let mut rt = mount(App::default(), view);
    crate::support::tap(&mut rt, "fruit-value");
    rt.frame(0.016);
    let (frame, alpha) = rt.presented("fruit-content").unwrap();
    assert!(alpha > 0. && alpha < 1.);
    let (item, _) = rt.presented("fruit-content-item-a").unwrap();
    assert!(item[3] >= 40., "item {item:?}, surface {frame:?}");
    assert_frame(&rt, 40.);
}
