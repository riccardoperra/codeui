use super::support::{assert_frame, focused, press};
use codeui_rune::{
    Theme, root,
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
    assert_eq!(rt.presented("hint-tooltip").unwrap().1, 1.);
    assert_frame(&rt, 28.);
    press(&mut rt, Key::Escape);
    assert!(!rt.state.hint);
    assert!(rt.presented("hint-tooltip").is_none());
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

#[test]
fn pointer_pop_stays_attached_and_exits_with_focus_already_returned() {
    use codeui_rune::tokens::{EASE_OUT, MOTION_FAST, MOTION_NORMAL, MOTION_PANEL};
    for (open, close, panel, duration) in [
        ("open", "close", "settings-dialog", MOTION_PANEL),
        ("pick", "blue", "palette-content", MOTION_NORMAL),
    ] {
        let mut rt = mounted(720.);
        let at = rt.presented(open).unwrap().0;
        super::support::tap(&mut rt, open);
        rt.frame(f64::from(duration) / 4.);
        let (first, opacity) = rt.presented(panel).unwrap();
        assert!(
            (opacity - EASE_OUT.eval(0.25)).abs() < 0.001,
            "{panel} {opacity}"
        );
        assert_eq!(focused(&rt).as_deref(), Some(close));
        assert_eq!(rt.presented(open).unwrap().0, at);
        rt.frame(f64::from(duration));
        let (final_rect, alpha) = rt.presented(panel).unwrap();
        assert_eq!(alpha, 1.);
        assert!(first[2] < final_rect[2]);
        if open == "pick" {
            assert_eq!(first[1], final_rect[1]);
            assert!((first[0] + first[2] / 2. - (final_rect[0] + final_rect[2] / 2.)).abs() < 0.02);
        } else {
            assert!((first[0] + first[2] * 0.5 - 360.).abs() < 0.01);
        }

        super::support::tap(&mut rt, close);
        rt.frame(f64::from(MOTION_FAST) / 4.);
        assert_eq!(focused(&rt).as_deref(), Some(open));
        let (exiting, opacity) = rt.presented(panel).unwrap();
        assert!((opacity - (1. - EASE_OUT.eval(0.25))).abs() < 0.001);
        assert!(exiting[2] < final_rect[2]);
        if open == "open" {
            assert_eq!(opacity, rt.presented("settings-scrim").unwrap().1);
        }
        rt.frame(f64::from(MOTION_FAST));
        assert!(rt.presented(panel).is_none());
    }
}

#[test]
fn keyboard_skips_both_transitions_and_reduce_motion_keeps_only_the_fade() {
    for (trigger, panel) in [("open", "settings-dialog"), ("pick", "palette-content")] {
        let mut rt = mounted(720.);
        rt.update(|_, tx| tx.focus(trigger, true));
        rt.frame(0.);
        press(&mut rt, Key::Enter);
        let (rect, opacity) = rt.presented(panel).unwrap();
        assert_eq!(opacity, 1.);
        press(&mut rt, Key::Escape);
        assert!(rt.presented(panel).is_none(), "{panel}");
        rt.set_system_reduced_motion(true);
        rt.frame(0.);
        rt.click(trigger);
        let (reduced, opacity) = rt.presented(panel).unwrap();
        assert_eq!(reduced, rect);
        assert!((0.0..1.0).contains(&opacity));
    }
}

#[test]
fn reopening_a_popover_during_exit_does_not_duplicate_the_layer() {
    use super::support::tap;
    let mut rt = mounted(720.);
    tap(&mut rt, "pick");
    rt.frame(0.05);
    let opening = rt.presented("palette-content").unwrap().1;
    tap(&mut rt, "blue");
    rt.frame(0.02);
    let closing = rt.presented("palette-content").unwrap().1;
    assert!(closing > 0. && closing < opening);
    assert_eq!(focused(&rt).as_deref(), Some("pick"));
    tap(&mut rt, "pick");
    rt.frame(0.02);
    let reopened = rt.presented("palette-content").unwrap().1;
    assert!(
        closing < reopened && reopened < 1.,
        "closed {closing}, reopened {reopened}"
    );
    assert_eq!(rt.find_all_by_role("dialog", "Pick a palette").len(), 1);
    assert_eq!(focused(&rt).as_deref(), Some("blue"));
    assert_frame(&rt, 28.);
}

#[test]
fn all_anchor_sides_and_alignments_preserve_the_origin_during_scale() {
    use Placement::*;
    use codeui_rune::{
        headless::{Placement, hover_card_key, tooltip_key},
        tokens::{EASE_OUT, MOTION_NORMAL},
    };
    for (placement, px, py) in [
        (TopStart, 0., 1.),
        (Top, 0.5, 1.),
        (TopEnd, 1., 1.),
        (BottomStart, 0., 0.),
        (Bottom, 0.5, 0.),
        (BottomEnd, 1., 0.),
        (LeftStart, 1., 0.),
        (Left, 1., 0.5),
        (LeftEnd, 1., 1.),
        (RightStart, 0., 0.),
        (Right, 0., 0.5),
        (RightEnd, 0., 1.),
    ] {
        for kind in ["popover", "hover", "tooltip"] {
            let key = match kind {
                "hover" => hover_card_key("panel"),
                "tooltip" => tooltip_key("panel"),
                _ => "panel-content".into(),
            };
            let mut rt = Runtime::new(
                (placement, kind, false),
                |&(place, kind, open), _| {
                    let t = Theme::dark();
                    let mut layers = vec![];
                    let button = t
                        .button("trigger", "Details")
                        .on_press(|s: &mut (Placement, &'static str, bool)| s.2 = true)
                        .build();
                    let trigger = match kind {
                        "hover" => t
                            .hover_card("panel", "Author", button, t.text("My profile"))
                            .placement(place)
                            .open(open)
                            .build(&mut layers),
                        "tooltip" => t
                            .tooltip("panel", "Show profile", button)
                            .placement(place)
                            .open(open)
                            .build(&mut layers),
                        _ => t
                            .popover("panel", "Preferences", t.text("Settings"))
                            .trigger(button)
                            .placement(place)
                            .open(open)
                            .build(&mut layers),
                    };
                    root(col().center().child(trigger), layers)
                },
                (1280., 780.),
                Env::new(true, 1.),
            );
            rt.frame(0.);
            super::support::tap(&mut rt, "trigger");
            rt.frame(0.016);
            let (start, a) = rt.presented(&key).unwrap();
            let progress = EASE_OUT.eval(0.016 / MOTION_NORMAL);
            assert!(
                (a - progress).abs() < 0.002,
                "{kind} {placement:?} alpha {a}"
            );
            rt.frame(f64::from(MOTION_NORMAL));
            let (end, _) = rt.presented(&key).unwrap();
            for (axis, ratio) in [(0, px), (1, py)] {
                let pivot = |r: [f32; 4]| r[axis] + ratio * r[axis + 2];
                assert!(
                    (pivot(start) - pivot(end)).abs() < 0.03,
                    "{kind} {placement:?} from {start:?} to {end:?}"
                );
                assert!((start[axis + 2] - end[axis + 2] * (0.96 + 0.04 * progress)).abs() < 0.03);
            }
        }
    }
}
