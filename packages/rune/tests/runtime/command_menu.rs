use super::support::{focused, press};
use codeui_rune::{
    Theme,
    headless::{Button, ComboboxEvent, ComboboxOption, ComboboxState},
    root,
    rune::{Cx, El, Env, Ime, Key, Runtime, col, text},
};

#[derive(Default)]
struct App {
    menu: ComboboxState,
    selected: Vec<String>,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let trigger = Button::new(text("Commands").size(120., 40.))
        .on_press(|s: &mut App| {
            s.menu.step(ComboboxEvent::Toggle { current: None });
        })
        .build()
        .key("open");
    let mut overlays = Vec::new();
    Theme::light()
        .command_menu(
            "palette",
            "Search commands",
            &s.menu,
            [
                ComboboxOption::new("copy", "Copy code"),
                ComboboxOption::new("print", "Print").disabled(true),
                ComboboxOption::new("save", "Save file").detail("Disk"),
            ],
            |s: &mut App| &mut s.menu,
            |s, id, _| s.selected.push(id.to_owned()),
        )
        .focus_return("open")
        .build(&mut overlays);
    root(col().child(trigger), overlays)
}

fn opened() -> Runtime<App> {
    let mut rt = Runtime::new(App::default(), view, (800., 600.), Env::new(false, 1.));
    rt.enable_key_warnings();
    rt.frame(0.);
    rt.click("open");
    rt.frame(0.);
    super::support::assert_frame(&rt, 28.);
    assert_eq!(focused(&rt).as_deref(), Some("palette-search"));
    rt
}

#[test]
fn keyboard_skips_disabled_commands_and_restores_focus() {
    let mut rt = opened();
    press(&mut rt, Key::Down);
    assert_eq!(rt.state.menu.active(), Some("save"));
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.selected, ["save"]);
    assert!(!rt.state.menu.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("open"));
    press(&mut rt, Key::Enter);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("palette-search"));
    press(&mut rt, Key::Escape);
    assert!(!rt.state.menu.is_open());
    assert_eq!(rt.state.selected, ["save"]);
}

#[test]
fn empty_results_do_not_activate_the_previous_item() {
    let mut rt = opened();
    press(&mut rt, Key::Text("missing action".into()));
    super::support::assert_frame(&rt, 28.);
    press(&mut rt, Key::Down);
    press(&mut rt, Key::Enter);
    assert!(rt.state.menu.is_open());
    assert!(rt.state.selected.is_empty());
    press(&mut rt, Key::Escape);
    assert_eq!(focused(&rt).as_deref(), Some("open"));
}

#[test]
fn composing_text_never_runs_a_command() {
    let mut rt = opened();
    press(&mut rt, Key::Text("disk".into()));
    assert!(rt.find("palette-option-copy").is_none());
    rt.ime(Ime::Preedit("é".into(), None, Vec::new()));
    rt.frame(0.);
    press(&mut rt, Key::Enter);
    assert!(rt.state.selected.is_empty());
    assert!(rt.state.menu.is_open());
    rt.ime(Ime::Preedit(String::new(), None, Vec::new()));
    rt.frame(0.);
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.selected, ["save"]);
}

#[test]
fn pointer_activation_uses_the_same_command_ids() {
    let mut rt = opened();
    rt.click("palette-option-print");
    rt.frame(0.);
    assert!(rt.state.menu.is_open());
    rt.click("palette-option-copy");
    rt.frame(0.);
    assert_eq!(rt.state.selected, ["copy"]);
    assert_eq!(focused(&rt).as_deref(), Some("open"));
}

#[test]
fn palette_and_search_results_are_instant_even_when_opened_with_a_click() {
    let mut rt = opened();
    for key in ["palette-dialog", "palette-search", "palette-list"] {
        assert_eq!(rt.presented(key).unwrap().1, 1., "{key}");
    }
    assert!(!rt.animating());
    press(&mut rt, Key::Text("save".into()));
    assert_eq!(rt.presented("palette-list").unwrap().1, 1.);
    press(&mut rt, Key::Escape);
    assert!(rt.presented("palette-dialog").is_none());
    assert!(rt.presented("palette-scrim").is_none());
}

#[test]
fn keyboard_reveals_the_last_command_beneath_a_stationary_pointer() {
    let mut rt = Runtime::new(
        App::default(),
        |s: &App, _| {
            let options = (0..60)
                .map(|n| ComboboxOption::new(n.to_string(), format!("Action {n}")))
                .collect::<Vec<_>>();
            let mut overlays = Vec::new();
            Theme::dark()
                .command_menu(
                    "all",
                    "All commands",
                    &s.menu,
                    options,
                    |s: &mut App| &mut s.menu,
                    |s, id, _| s.selected.push(id.to_owned()),
                )
                .build(&mut overlays);
            root(col(), overlays)
        },
        (720., 540.),
        Env::new(true, 1.),
    );
    rt.state.menu.step(ComboboxEvent::Toggle { current: None });
    rt.frame(0.);
    let (x, y) = rt.find("all-option-3").unwrap();
    rt.pointer_move(x, y);
    rt.frame(0.);
    assert_eq!(rt.state.menu.active(), Some("3"));
    press(&mut rt, Key::End);
    rt.frame(0.5);
    assert_eq!(rt.state.menu.active(), Some("59"));
    let [_, top, _, h] = rt.presented("all-list").unwrap().0;
    let [_, row, _, height] = rt.presented("all-option-59").unwrap().0;
    assert!(
        top <= row && row + height <= top + h + 1.,
        "row {row} in {top} + {h}"
    );
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.selected, ["59"]);
}
