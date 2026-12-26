use super::inspect::{a11y, node};
use super::support::{assert_frame, focused, press};
use codeui_rune::{Theme, feedback::Tone, root};
use rune::{Env, Key, Runtime, col};

#[test]
fn urgent_feedback_and_busy_content_are_named_once() {
    let mut rt = Runtime::new(
        (),
        |_, _| {
            let t = Theme::light();
            root(
                col()
                    .padding(16.)
                    .gap(8.)
                    .child(
                        t.alert(Tone::Danger, "Upload failed", "Check the connection")
                            .key("error"),
                    )
                    .child(t.alert(Tone::Neutral, "Queued", "").key("info"))
                    .child(t.progress("Video", Some(0.7)).key("progress"))
                    .child(t.progress("Waiting", None).key("unknown"))
                    .child(t.skeleton(22.).key("shape"))
                    .child(t.spinner(16., "Loading").key("busy"))
                    .child(t.spinner(16., "").key("silent")),
                [],
            )
        },
        (380., 400.),
        Env::new(false, 1.),
    );
    rt.enable_key_warnings();
    rt.frame(0.);
    for (key, label) in [
        ("error", "Upload failed"),
        ("info", "Queued"),
        ("progress", "Video"),
        ("busy", "Loading"),
        ("unknown", "Waiting"),
    ] {
        assert_eq!(a11y(&rt, key)["name"], label);
    }
    assert_eq!(a11y(&rt, "error")["role"], "alert");
    assert_eq!(a11y(&rt, "busy")["role"], "status");
    let tree = rt.accessibility_json();
    for key in ["silent", "shape"] {
        assert!(node(&tree, key).is_none());
    }
    assert_frame(&rt, 28.);
    rt.set_system_reduced_motion(true);
    rt.frame(1.);
    assert_frame(&rt, 28.);
}

#[test]
fn toast_action_and_escape_do_not_trap_the_user() {
    let mut rt = Runtime::new(
        true,
        |&visible, _| {
            let t = Theme::dark();
            let mut regions = vec![];
            if visible {
                let notice = t
                    .toast(
                        "undo-notice",
                        "Removed",
                        t.button("undo", "Undo")
                            .on_press(|visible: &mut bool| *visible = false)
                            .build(),
                    )
                    .on_escape(|visible: &mut bool, _| *visible = false)
                    .build();
                regions.push(t.toast_region("Notifications").toast(notice).build());
            }
            root(t.button("main", "Home").build(), regions)
        },
        (500., 300.),
        Env::new(false, 1.),
    );
    rt.set_tab_visits_controls(true);
    rt.frame(0.);
    assert_eq!(a11y(&rt, "undo-notice")["name"], "Removed");
    assert_frame(&rt, 28.);
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("undo"));
    press(&mut rt, Key::Escape);
    assert!(!rt.state);
    assert!(node(&rt.accessibility_json(), "undo-notice").is_none());
}

use super::inspect::rect;
use codeui_rune::{Density, feedback::Toaster};

fn notices() -> Runtime<Toaster> {
    let mut rt = Runtime::new(
        Toaster::default(),
        |s, _| {
            let t = Theme::dark().with_density(Density::Touch);
            let mut overlays = vec![];
            t.toaster(
                "notices",
                "Notifications",
                360.,
                s,
                |s: &mut Toaster| s,
                &mut overlays,
            );
            root(col().child(t.button("home", "Home").build()), overlays)
        },
        (360., 480.),
        Env::new(true, 1.),
    );
    rt.enable_key_warnings();
    rt.set_tab_visits_controls(true);
    rt.frame(0.);
    rt
}

#[test]
fn toast_deck_peeks_reveals_on_focus_and_restores_the_timer() {
    let mut rt = notices();
    rt.update(|s, tx| {
        for id in ["one", "two", "three", "four"] {
            s.show(id, id, Some(3.), tx);
        }
        s.show("four", "Updated", Some(3.), tx);
    });
    rt.frame(0.);
    rt.frame(0.5);
    assert_eq!(rt.state.len(), 4);
    assert!(rt.find("notices-1").is_none());
    assert_eq!(a11y(&rt, "notices-4")["name"], "Updated");
    assert!(node(&rt.accessibility_json(), "notices-3-close").is_none());
    assert_frame(&rt, 40.);
    let height = rect(&rt, "notices")[3];
    assert_eq!(height, 64. + 24.);
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Tab);
    rt.frame(0.);
    assert_eq!(focused(&rt).as_deref(), Some("notices-4-close"));
    assert!(rect(&rt, "notices")[3] > height);
    for _ in 0..10 {
        rt.frame(0.4);
        rt.update(|s, tx| {
            s.poll(tx);
        });
    }
    assert_eq!(rt.state.len(), 4);
    assert_frame(&rt, 40.);
    press(&mut rt, Key::Escape);
    assert_eq!(rt.state.len(), 3);
    rt.update(|_, tx| tx.focus("home", true));
    rt.frame(0.);
    for _ in 0..10 {
        rt.frame(0.4);
        rt.update(|s, tx| {
            s.poll(tx);
        });
    }
    rt.frame(0.);
    assert!(rt.state.is_empty());
    assert!(node(&rt.accessibility_json(), "notices").is_none());
}
#[test]
fn hovering_over_the_deck_uses_the_same_visible_messages_as_keyboard_focus() {
    let mut rt = notices();
    rt.update(|s, tx| {
        s.show("one", "One", None, tx);
        s.show("two", "Two", None, tx);
    });
    rt.frame(0.);
    rt.frame(0.5);
    let (x, y) = rt.find("notices-2").unwrap();
    rt.pointer_move(x, y);
    rt.frame(0.);
    rt.frame(0.5);
    assert_eq!(a11y(&rt, "notices-1")["name"], "One");
    assert_frame(&rt, 40.);
    rt.pointer_move(1., 1.);
    rt.frame(0.);
    rt.frame(0.5);
    assert!(node(&rt.accessibility_json(), "notices-1").is_none());
}
