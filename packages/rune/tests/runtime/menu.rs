use super::support::{assert_frame, focused, press};
use codeui_rune::{
    Theme,
    headless::{Menu, MenuItem, root},
    rune::{Cx, El, Env, Key, Runtime, col, el, rune_json::Value, text},
};

#[derive(Default)]
struct App {
    open: bool,
    chosen: Vec<String>,
    plain_trigger: bool,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let theme = Theme::dark();
    let toggle = |s: &mut App| s.open = !s.open;
    let trigger = if s.plain_trigger {
        el().key("export")
            .role("button")
            .label("Export")
            .focusable(true)
            .size(96., 36.)
            .on_press(toggle)
    } else {
        theme.button("export", "Export").on_press(toggle).build()
    };
    let menu = Menu::new("actions")
        .label("Export")
        .open(s.open)
        .items([
            MenuItem::new("png", "Save image"),
            MenuItem::new("svg", "Save SVG").disabled(true),
            MenuItem::new("copy", "Copy code"),
        ])
        .on_choose(|s: &mut App, _, id| {
            s.chosen.push(id.to_owned());
            s.open = false;
        })
        .on_close(|s: &mut App| s.open = false);
    let mut overlays = Vec::new();
    let panel = col()
        .key("panel")
        .w(320.)
        .padding(16.)
        .gap(8.)
        .child(theme.menu(menu, trigger, &mut overlays))
        .child(text("Below").key("below"));
    root(col().child(panel), overlays)
}

fn app() -> Runtime<App> {
    let mut rt = Runtime::new(App::default(), view, (800., 600.), Env::new(true, 1.));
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

fn a11y(rt: &Runtime<App>, key: &str) -> Value {
    node(&rt.accessibility_json(), key)
        .unwrap_or_else(|| panic!("missing {key}"))
        .clone()
}

fn has_state(v: &Value, state: &str) -> bool {
    v["states"]
        .as_array()
        .is_some_and(|states| states.iter().any(|s| s == state))
}

#[test]
fn pointer_runs_an_enabled_action_and_returns_focus() {
    let mut rt = app();
    let trigger = a11y(&rt, "export");
    assert_eq!(trigger["name"], "Export");
    assert!(has_state(&trigger, "collapsed"));
    assert!(trigger["controls"].is_null(), "a closed menu is not linked");
    assert_frame(&rt, 28.);

    rt.click("export");
    rt.frame(0.);
    assert!(rt.state.open);
    let trigger = a11y(&rt, "export");
    assert!(has_state(&trigger, "expanded"));
    assert_eq!(trigger["controls"], Value::from(vec!["actions-content"]));
    let menu = a11y(&rt, "actions-content");
    assert_eq!(menu["role"], "menu");
    assert_eq!(menu["name"], "Export");
    let save = a11y(&rt, "actions-content-item-png");
    assert_eq!(save["role"], "menu-item");
    assert_eq!(save["name"], "Save image");
    let svg = a11y(&rt, "actions-content-item-svg");
    assert_eq!(svg["name"], "Save SVG");
    assert!(has_state(&svg, "disabled"));
    assert_frame(&rt, 28.);

    rt.click("actions-content-item-svg");
    rt.frame(0.);
    assert!(rt.state.open, "a disabled action stays inert");
    assert!(rt.state.chosen.is_empty());

    rt.click("actions-content-item-png");
    rt.frame(0.);
    assert!(!rt.state.open);
    assert_eq!(rt.state.chosen, ["png"]);
    assert_eq!(focused(&rt).as_deref(), Some("export"));
    assert!(rt.find("actions-content").is_none());
}

#[test]
fn keyboard_moves_in_skips_disabled_and_activates_once() {
    let mut rt = app();
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("export"));

    press(&mut rt, Key::Enter);
    assert!(rt.state.open);
    assert_eq!(focused(&rt).as_deref(), Some("actions-content-item-png"));

    press(&mut rt, Key::Down);
    assert_eq!(focused(&rt).as_deref(), Some("actions-content-item-copy"));
    press(&mut rt, Key::Down);
    assert_eq!(focused(&rt).as_deref(), Some("actions-content-item-png"));
    press(&mut rt, Key::Up);
    assert_eq!(focused(&rt).as_deref(), Some("actions-content-item-copy"));

    press(&mut rt, Key::Enter);
    assert!(!rt.state.open);
    assert_eq!(rt.state.chosen, ["copy"]);
    assert_eq!(focused(&rt).as_deref(), Some("export"));

    press(&mut rt, Key::Text(" ".into()));
    assert!(rt.state.open);
    press(&mut rt, Key::End);
    assert_eq!(focused(&rt).as_deref(), Some("actions-content-item-copy"));
    press(&mut rt, Key::Text(" ".into()));
    assert!(!rt.state.open);
    assert_eq!(rt.state.chosen, ["copy", "copy"]);
    assert_eq!(focused(&rt).as_deref(), Some("export"));
}

#[test]
fn escape_and_outside_press_close_without_running_an_action() {
    let mut rt = app();
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Enter);
    press(&mut rt, Key::Down);
    press(&mut rt, Key::Escape);
    assert!(!rt.state.open);
    assert_eq!(focused(&rt).as_deref(), Some("export"));

    rt.click("export");
    rt.frame(0.);
    assert!(rt.state.open);
    rt.pointer_down(700., 500.);
    rt.pointer_up(700., 500.);
    rt.frame(0.);
    assert!(!rt.state.open);
    assert!(rt.state.chosen.is_empty());
}

#[test]
fn menu_floats_below_the_trigger_without_reflowing_the_page() {
    let mut rt = app();
    let trigger = rect(&rt, "export");
    let below = rect(&rt, "below");

    let duration = f64::from(codeui_rune::tokens::MOTION_NORMAL);
    super::support::tap(&mut rt, "export");
    rt.frame(duration / 4.);
    let first = rt.presented("actions-content").unwrap();
    assert!((first.1 - codeui_rune::tokens::EASE_OUT.eval(0.25)).abs() < 0.001);
    assert_eq!(rect(&rt, "below"), below);
    assert_eq!(rt.presented("actions-scrim").unwrap().1, 1.);
    rt.frame(duration);
    assert!(!rt.animating(), "including the invisible dismiss target");
    let menu = rect(&rt, "actions-content");
    assert_eq!(
        rect(&rt, "below"),
        below,
        "opening must not reflow the page"
    );
    assert_eq!(rect(&rt, "export"), trigger);
    assert!(
        menu[1] >= trigger[1] + trigger[3],
        "{menu:?} below {trigger:?}"
    );
    assert!(menu[2] >= 192., "{menu:?} narrower than the menu minimum");
    assert!(
        menu[1] <= below[1] + below[3],
        "menu covers following content"
    );
    let save = rect(&rt, "actions-content-item-png");
    assert_eq!(save[3], Theme::dark().control_height());
}

#[test]
fn a_plain_trigger_element_opens_on_enter() {
    let mut rt = app();
    rt.update(|s, _| s.plain_trigger = true);
    rt.frame(0.);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("export"));
    press(&mut rt, Key::Enter);
    assert!(rt.state.open);
    assert_eq!(rt.presented("actions-content").unwrap().1, 1.);
    assert_eq!(focused(&rt).as_deref(), Some("actions-content-item-png"));
    assert_frame(&rt, 28.);
    press(&mut rt, Key::Escape);
    assert!(rt.presented("actions-content").is_none());
}
