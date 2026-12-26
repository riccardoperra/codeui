use super::support::{assert_frame, focused, press};
use codeui_rune::{
    Theme,
    headless::root,
    rune::{Cx, El, Env, Key, Runtime, col},
};

#[derive(Default)]
struct App {
    hint: bool,
    picker: bool,
    settings: bool,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let t = Theme::dark();
    let mut overlays = Vec::new();
    let tip = t
        .tooltip(
            "hint",
            "Change appearance",
            t.button("theme", "Theme").build(),
        )
        .open(s.hint)
        .on_trigger_hover(|s: &mut App, over, _| s.hint = over)
        .on_trigger_focus(|s: &mut App, focus, _| s.hint = focus)
        .on_escape(|s: &mut App, _| s.hint = false)
        .build(&mut overlays);
    let open = t
        .button("pick", "Palette")
        .on_press(|s: &mut App| s.picker = true)
        .build();
    let choice = t
        .button("blue", "Inkstone")
        .on_press(|s: &mut App| s.picker = false)
        .build();
    let picker = t
        .popover("palette", "Pick a palette", choice.autofocus())
        .trigger(open)
        .open(s.picker)
        .on_close(|s: &mut App| s.picker = false)
        .build(&mut overlays);
    let settings = t
        .button("open", "Settings")
        .on_press(|s: &mut App| s.settings = true)
        .build();
    let close = t
        .button("close", "Done")
        .primary()
        .on_press(|s: &mut App| s.settings = false)
        .build();
    t.dialog("settings", "Settings", close.autofocus())
        .open(s.settings)
        .focus_return("open")
        .on_close(|s: &mut App| s.settings = false)
        .build(&mut overlays);
    root(
        col()
            .padding(40.)
            .gap(12.)
            .child(tip)
            .child(picker)
            .child(settings),
        overlays,
    )
}

fn mounted(width: f32) -> Runtime<App> {
    let mut rt = Runtime::new(App::default(), view, (width, 500.), Env::new(true, 1.));
    rt.enable_key_warnings();
    rt.frame(0.);
    assert_frame(&rt, 28.);
    rt
}

#[test]
fn keyboard_and_hover_describe_a_control_without_taking_focus() {
    let mut rt = mounted(600.);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("theme"));
    assert!(rt.find_by_role("tooltip", "Change appearance").is_ok());
    assert_frame(&rt, 28.);
    press(&mut rt, Key::Escape);
    assert!(!rt.state.hint);
    assert_eq!(focused(&rt).as_deref(), Some("theme"));
    press(&mut rt, Key::Tab);
    let [x, y, w, h] = rt.presented("theme").unwrap().0;
    rt.pointer_move(x + w * 0.5, y + h * 0.5);
    rt.frame(0.);
    assert!(rt.state.hint);
    rt.pointer_move(0., 0.);
    rt.frame(0.);
    assert!(!rt.state.hint);
}

#[test]
fn popover_and_dialog_keep_layout_still_and_return_focus() {
    for width in [360., 800.] {
        let mut rt = mounted(width);
        for (trigger, label, action) in [
            ("pick", "Pick a palette", "blue"),
            ("open", "Settings", "close"),
        ] {
            let before = rt.presented(trigger).unwrap().0;
            rt.click(trigger);
            rt.frame(0.);
            assert_eq!(before, rt.presented(trigger).unwrap().0);
            assert_eq!(focused(&rt).as_deref(), Some(action));
            let [x, _, w, _] = rt.find_by_role("dialog", label).unwrap().rect;
            assert!(
                x >= 0. && x + w <= width,
                "{label} at {x} + {w} exceeds {width}"
            );
            assert_frame(&rt, 28.);
            press(&mut rt, Key::Tab);
            assert_eq!(focused(&rt).as_deref(), Some(action));
            press(&mut rt, Key::Escape);
            assert_eq!(focused(&rt).as_deref(), Some(trigger));
            assert!(!rt.state.picker && !rt.state.settings);
        }
    }
}
