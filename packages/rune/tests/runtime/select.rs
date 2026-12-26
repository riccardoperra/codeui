use super::support::{focused, press};
use codeui_rune::{
    Theme,
    headless::{Select, SelectOption, SelectState, root},
    rune::{Cx, El, Env, Key, Runtime, col, rune_json::Value, text},
};

#[derive(Default)]
struct App {
    picker: SelectState,
    sample: Option<String>,
    disabled: bool,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let options = [
        SelectOption::new("dawn", "Dawn"),
        SelectOption::new("dusk", "Dusk").disabled(true),
        SelectOption::new("noon", "Noon"),
        SelectOption::new("night", "Night"),
    ];
    let mut overlays = Vec::new();
    let select = Theme::dark().select(
        Select::new("sample")
            .label("Sample")
            .placeholder("Choose a sample")
            .options(options)
            .current(s.sample.as_deref())
            .disabled(s.disabled)
            .open_state(&s.picker, |s: &mut App| &mut s.picker)
            .on_choose(|s: &mut App, id, _| s.sample = Some(id.to_owned())),
        &mut overlays,
    );
    let panel = col()
        .key("panel")
        .w(320.)
        .padding(16.)
        .gap(8.)
        .child(select)
        .child(text("Below").key("below"));
    root(col().child(panel), overlays)
}

fn app(sample: Option<&str>) -> Runtime<App> {
    let state = App {
        sample: sample.map(str::to_owned),
        ..App::default()
    };
    let mut rt = Runtime::new(state, view, (800., 600.), Env::new(true, 1.));
    rt.enable_key_warnings();
    rt.frame(0.);
    rt
}

fn rect(rt: &Runtime<App>, key: &str) -> [f32; 4] {
    rt.elements()
        .into_iter()
        .find(|e| e.key.as_deref() == Some(key) && !e.exiting)
        .unwrap_or_else(|| panic!("missing {key}"))
        .rect
}

fn node<'a>(v: &'a Value, key: &str) -> Option<&'a Value> {
    if v["key"] == key {
        return Some(v);
    }
    v["children"].as_array()?.iter().find_map(|c| node(c, key))
}

fn has_state(v: &Value, state: &str) -> bool {
    v["states"]
        .as_array()
        .is_some_and(|states| states.iter().any(|s| s == state))
}

fn trigger(rt: &Runtime<App>) -> Value {
    node(&rt.accessibility_json(), "sample-trigger")
        .expect("trigger")
        .clone()
}

#[test]
fn pointer_chooses_an_option_and_dismisses_outside() {
    let mut rt = app(Some("dawn"));
    let t = trigger(&rt);
    assert_eq!(t["name"], "Sample");
    assert_eq!(t["value"], "Dawn");
    assert!(has_state(&t, "collapsed"));
    assert!(t["controls"].is_null());
    super::support::assert_frame(&rt, 28.);

    rt.click("sample-trigger");
    rt.frame(0.);
    assert!(rt.state.picker.is_open());
    let expanded = trigger(&rt);
    assert!(has_state(&expanded, "expanded"));
    assert_eq!(expanded["controls"], Value::from(vec!["sample-content"]));
    super::support::assert_frame(&rt, 28.);

    rt.click("sample-option-dusk");
    rt.frame(0.);
    assert!(rt.state.picker.is_open(), "a disabled option stays inert");
    assert_eq!(rt.state.sample.as_deref(), Some("dawn"));

    rt.click("sample-option-noon");
    rt.frame(0.);
    assert!(!rt.state.picker.is_open());
    assert_eq!(rt.state.sample.as_deref(), Some("noon"));
    assert_eq!(trigger(&rt)["value"], "Noon");
    assert!(trigger(&rt)["controls"].is_null());
    assert_eq!(focused(&rt).as_deref(), Some("sample-trigger"));

    rt.click("sample-trigger");
    rt.frame(0.);
    rt.pointer_down(700., 500.);
    rt.pointer_up(700., 500.);
    rt.frame(0.);
    assert!(!rt.state.picker.is_open());
    assert_eq!(rt.state.sample.as_deref(), Some("noon"));
}

#[test]
fn keyboard_opens_on_the_value_skips_disabled_and_restores_focus() {
    let mut rt = app(Some("dawn"));
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("sample-trigger"));

    press(&mut rt, Key::Down);
    assert!(rt.state.picker.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("sample-option-dawn"));
    assert_eq!(rt.presented("sample-content").unwrap().1, 1.);
    let tree = rt.accessibility_json();
    assert!(has_state(
        node(&tree, "sample-option-dawn").unwrap(),
        "selected"
    ));
    assert!(has_state(
        node(&tree, "sample-option-dusk").unwrap(),
        "disabled"
    ));

    press(&mut rt, Key::Down);
    assert_eq!(focused(&rt).as_deref(), Some("sample-option-noon"));
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("sample-option-noon"));

    press(&mut rt, Key::Escape);
    assert!(rt.presented("sample-content").is_none());
    assert!(!rt.state.picker.is_open());
    assert_eq!(rt.state.sample.as_deref(), Some("dawn"));
    assert_eq!(focused(&rt).as_deref(), Some("sample-trigger"));

    press(&mut rt, Key::Text(" ".into()));
    assert!(rt.state.picker.is_open());
    press(&mut rt, Key::Up);
    press(&mut rt, Key::End);
    press(&mut rt, Key::Enter);
    assert!(!rt.state.picker.is_open());
    assert_eq!(rt.state.sample.as_deref(), Some("night"));
    assert_eq!(focused(&rt).as_deref(), Some("sample-trigger"));
}

#[test]
fn empty_value_names_the_trigger_and_opens_on_the_first_enabled_option() {
    let mut rt = app(None);
    let t = trigger(&rt);
    assert_eq!(t["name"], "Sample");
    assert!(t["value"].is_null());
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Enter);
    assert!(rt.state.picker.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("sample-option-dawn"));
}

#[test]
fn disabled_select_is_skipped_and_never_opens() {
    let mut rt = app(Some("dawn"));
    rt.update(|s, _| s.disabled = true);
    rt.frame(0.);
    assert!(has_state(&trigger(&rt), "disabled"));
    press(&mut rt, Key::Tab);
    assert_ne!(focused(&rt).as_deref(), Some("sample-trigger"));
    rt.click("sample-trigger");
    rt.frame(0.);
    assert!(!rt.state.picker.is_open());
    assert!(rt.find("sample-content").is_none());
}

#[test]
fn popup_floats_over_the_page_at_least_as_wide_as_the_trigger() {
    let mut rt = app(Some("dawn"));
    let trigger = rect(&rt, "sample-trigger");
    let below = rect(&rt, "below");
    assert_eq!(trigger[2], 288.);

    let duration = f64::from(codeui_rune::tokens::MOTION_NORMAL);
    super::support::tap(&mut rt, "sample-trigger");
    rt.frame(duration / 4.);
    let first = rt.presented("sample-content").unwrap();
    assert!((first.1 - codeui_rune::tokens::EASE_OUT.eval(0.25)).abs() < 0.001);
    assert_eq!(rect(&rt, "below"), below);
    assert_eq!(rt.presented("sample-scrim").unwrap().1, 1.);
    rt.frame(duration);
    assert!(!rt.animating(), "including the invisible dismiss target");
    let popup = rect(&rt, "sample-content");
    assert_eq!(
        rect(&rt, "below"),
        below,
        "opening must not reflow the page"
    );
    assert!(
        popup[1] >= trigger[1] + trigger[3],
        "{popup:?} below {trigger:?}"
    );
    assert!(
        popup[2] >= trigger[2],
        "{popup:?} narrower than {trigger:?}"
    );
    assert!(
        popup[1] <= below[1] + below[3],
        "popup covers following content"
    );
}
