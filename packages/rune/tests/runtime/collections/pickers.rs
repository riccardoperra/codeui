use super::mount;
use crate::{
    inspect::{a11y, has_state, rect},
    support::{assert_frame, focused, press},
};
use codeui_rune::{
    Density, Theme,
    collections::Combobox,
    headless::{ComboboxOption, ComboboxState},
    root,
    rune::{Cx, El, Ime, Key, col, text},
};

#[derive(Default)]
struct App {
    picker: bool,
    state: ComboboxState,
    disabled: bool,
    read_only: bool,
    value: Option<String>,
    edits: Vec<String>,
    density: Density,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let theme = Theme::dark().with_density(s.density);
    let combo = Combobox::new(
        "planet",
        "Planet",
        &s.state,
        [
            ComboboxOption::new("earth", "Earth"),
            ComboboxOption::new("mars", "Mars").disabled(true),
            ComboboxOption::new("neptune", "Neptune").detail("Blue"),
        ],
        |s: &mut App| &mut s.state,
    )
    .current(s.value.as_deref())
    .description("Pick a destination")
    .required(true)
    .disabled(s.disabled)
    .read_only(s.read_only)
    .placeholder("Choose a planet")
    .empty_content(text("No planets").key("empty"))
    .on_search_change(|s, query, _| s.edits.push(query.into()))
    .on_clear(|s, _| s.value = None)
    .on_choose(|s, id, _| s.value = Some(id.into()));
    let mut overlays = Vec::new();
    let picker = if s.picker {
        theme.dropdown_picker(combo, &mut overlays)
    } else {
        theme.combobox(combo, &mut overlays)
    };
    root(
        col()
            .w(360.)
            .padding(16.)
            .gap(12.)
            .child(picker)
            .child(theme.button("next", "Next").build()),
        overlays,
    )
}

#[test]
fn committed_values_and_preview_are_distinct_in_the_accessibility_tree() {
    for picker in [false, true] {
        let mut rt = mount(
            App {
                picker,
                value: Some("earth".into()),
                ..App::default()
            },
            view,
        );
        let key = if picker {
            "planet-value-trigger"
        } else {
            "planet-trigger"
        };
        let trigger = a11y(&rt, key);
        assert_eq!(trigger["value"], "Earth");
        assert_eq!(trigger["description"], "Pick a destination");
        assert!(has_state(&trigger, "required"));
        press(&mut rt, Key::Tab);
        press(&mut rt, Key::Down);
        press(&mut rt, Key::Down);
        assert_eq!(rt.state.state.active(), Some("neptune"));
        assert!(has_state(&a11y(&rt, "planet-option-earth"), "selected"));
        assert!(!has_state(&a11y(&rt, "planet-option-neptune"), "selected"));
        press(&mut rt, Key::Escape);
        assert_eq!(a11y(&rt, key)["value"], "Earth");
        press(&mut rt, Key::Escape);
        assert!(rt.state.value.is_none());
        assert_frame(&rt, 28.);
    }
}

#[test]
fn editable_combobox_retains_first_character_and_editor_focus_while_filtering() {
    let mut rt = mount(App::default(), view);
    let below = rect(&rt, "next");
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("planet-trigger"));
    press(&mut rt, Key::Text("b".into()));
    assert!(rt.state.state.is_open());
    assert_eq!(rt.state.edits, ["b"]);
    assert!(rt.find("planet-option-earth").is_none());
    assert!(rt.find("planet-option-neptune").is_some());
    assert_eq!(rect(&rt, "next"), below);
    assert_eq!(rt.presented("planet-content").unwrap().1, 1.);
    assert_eq!(a11y(&rt, "planet-trigger")["role"], "editable-combo-box");
    assert!(has_state(&a11y(&rt, "planet-trigger"), "expanded"));
    assert_frame(&rt, 28.);
    rt.ime(Ime::Preedit("é".into(), None, Vec::new()));
    rt.frame(0.);
    press(&mut rt, Key::Enter);
    assert!(rt.state.value.is_none());
    rt.ime(Ime::Preedit(String::new(), None, Vec::new()));
    rt.frame(0.);
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.value.as_deref(), Some("neptune"));
    assert_eq!(focused(&rt).as_deref(), Some("planet-trigger"));
    assert!(!rt.state.state.is_open());
    assert!(a11y(&rt, "planet-trigger")["controls"].is_null());
    press(&mut rt, Key::Down);
    assert_eq!(rt.state.state.active(), Some("neptune"));
    press(&mut rt, Key::Up);
    assert_eq!(rt.state.state.active(), Some("earth"));
    press(&mut rt, Key::Escape);
    assert_eq!(rt.state.value.as_deref(), Some("neptune"));
    assert!(!rt.state.state.is_open());
    assert_frame(&rt, 28.);
}

#[test]
fn empty_results_disabled_choices_pointer_selection_and_tab_dismissal() {
    let mut rt = mount(App::default(), view);
    rt.click("planet-trigger");
    rt.frame(0.);
    assert!(rt.state.state.is_open());
    rt.click("planet-option-mars");
    rt.frame(0.);
    assert!(rt.state.state.is_open());
    assert!(rt.state.value.is_none());
    rt.click("planet-option-earth");
    rt.frame(0.);
    assert_eq!(rt.state.value.as_deref(), Some("earth"));
    press(&mut rt, Key::Text("xyz".into()));
    assert!(rt.find("empty").is_some());
    press(&mut rt, Key::Enter);
    assert!(rt.state.state.is_open());
    assert_eq!(rt.state.value.as_deref(), Some("earth"));
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    assert!(!rt.state.state.is_open());
    assert_frame(&rt, 28.);
}

#[test]
fn dropdown_picker_moves_focus_into_search_and_returns_to_its_button() {
    let mut rt = mount(
        App {
            picker: true,
            value: Some("earth".into()),
            ..Default::default()
        },
        view,
    );
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("planet-value-trigger"));
    press(&mut rt, Key::Enter);
    assert_eq!(focused(&rt).as_deref(), Some("planet-search"));
    assert_eq!(rt.presented("planet-content").unwrap().1, 1.);
    assert_frame(&rt, 28.);
    press(&mut rt, Key::Down);
    assert_eq!(rt.state.state.active(), Some("neptune"));
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.value.as_deref(), Some("neptune"));
    assert_eq!(focused(&rt).as_deref(), Some("planet-value-trigger"));
    press(&mut rt, Key::Text(" ".into()));
    assert!(rt.state.state.is_open());
    press(&mut rt, Key::Text("earth".into()));
    assert!(rt.find("planet-option-neptune").is_none());
    press(&mut rt, Key::Escape);
    assert!(!rt.state.state.is_open());
    assert_eq!(rt.state.value.as_deref(), Some("neptune"));
    assert_eq!(focused(&rt).as_deref(), Some("planet-value-trigger"));
    assert_frame(&rt, 28.);
}

#[test]
fn disabled_and_read_only_pickers_refuse_edits_and_never_open() {
    for picker in [true, false] {
        let mut rt = mount(
            App {
                picker,
                disabled: true,
                density: Density::Touch,
                ..Default::default()
            },
            view,
        );
        press(&mut rt, Key::Tab);
        assert_eq!(focused(&rt).as_deref(), Some("next"));
        assert_frame(&rt, 40.);
        let mut rt = mount(
            App {
                picker,
                read_only: true,
                ..Default::default()
            },
            view,
        );
        press(&mut rt, Key::Tab);
        press(&mut rt, Key::Down);
        press(&mut rt, Key::Text("abc".into()));
        assert!(!rt.state.state.is_open());
        assert!(rt.state.edits.is_empty());
    }
}

#[test]
fn picker_popup_tracks_the_pointer_origin_and_dismisses_outside_without_committing() {
    use crate::support::tap;
    use codeui_rune::tokens::{EASE_OUT, MOTION_NORMAL};
    for picker in [true, false] {
        let mut rt = mount(
            App {
                picker,
                ..App::default()
            },
            view,
        );
        let before = rect(&rt, "next");
        tap(
            &mut rt,
            if picker {
                "planet-value-trigger"
            } else {
                "planet-toggle"
            },
        );
        let duration = f64::from(MOTION_NORMAL);
        rt.frame(duration / 4.);
        assert!(rt.state.state.is_open());
        let (initial, alpha) = rt.presented("planet-content").unwrap();
        assert!((alpha - EASE_OUT.eval(0.25)).abs() < 0.001);
        assert_eq!(before, rect(&rt, "next"));
        rt.frame(duration);
        let (settled, _) = rt.presented("planet-content").unwrap();
        assert!((initial[0] - settled[0]).abs() < 1.);
        assert!((initial[1] - settled[1]).abs() < 1.);
        rt.pointer_down(455., 535.);
        rt.pointer_up(455., 535.);
        rt.frame(duration);
        assert!(!rt.state.state.is_open());
        assert!(rt.state.value.is_none());
        assert_frame(&rt, 28.);
    }
}

#[test]
fn stationary_pointer_does_not_override_keyboard_navigation_in_long_search_results() {
    for picker in [true, false] {
        let mut rt = mount(
            App {
                picker,
                ..App::default()
            },
            |s, _| {
                let options = (0..60)
                    .map(|i| ComboboxOption::new(format!("id{i}"), format!("Item {i}")))
                    .collect::<Vec<_>>();
                let combo = Combobox::new("planet", "Planet", &s.state, options, |s: &mut App| {
                    &mut s.state
                })
                .on_choose(|s, id, _| s.value = Some(id.into()));
                let mut overlays = Vec::new();
                let t = Theme::dark();
                let picker = if s.picker {
                    t.dropdown_picker(combo, &mut overlays)
                } else {
                    t.combobox(combo, &mut overlays)
                };
                root(col().padding(16.).child(picker), overlays)
            },
        );
        press(&mut rt, Key::Tab);
        press(&mut rt, Key::Down);
        let (x, y) = rt.find("planet-option-id3").unwrap();
        rt.pointer_move(x, y);
        rt.frame(0.);
        assert_eq!(rt.state.state.active(), Some("id3"));
        press(&mut rt, Key::End);
        assert_eq!(rt.state.state.active(), Some("id59"));
        press(&mut rt, Key::Enter);
        assert_eq!(rt.state.value.as_deref(), Some("id59"));
        assert_frame(&rt, 28.);
    }
}
