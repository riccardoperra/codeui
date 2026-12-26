use super::support::focused;
use codeui_rune::Theme;
use rune::a11y::{Action, Role, Toggled};
use rune::{Color, Cx, El, Env, Key, KeyEvent, Mods, PaintCommand, Runtime, col};

#[derive(Default)]
struct Settings {
    saved: u32,
    wrap: bool,
    telemetry: bool,
}

fn panel(s: &Settings, _: &mut Cx<Settings>) -> El {
    let theme = Theme::dark();
    col()
        .padding(16.0)
        .gap(8.0)
        .child(
            theme
                .button("save", "Save")
                .primary()
                .on_press(|s: &mut Settings| s.saved += 1)
                .build(),
        )
        .child(
            theme
                .button("delete", "Delete")
                .disabled(true)
                .on_press(|s: &mut Settings| s.saved += 100)
                .build(),
        )
        .child(
            theme
                .switch("wrap", "Wrap lines", s.wrap)
                .on_toggle(|s: &mut Settings| s.wrap = !s.wrap)
                .build(),
        )
        .child(
            theme
                .switch("sync", "Sync settings", false)
                .disabled(true)
                .on_toggle(|s: &mut Settings| s.wrap = true)
                .build(),
        )
        .child(
            theme
                .checkbox("telemetry", "Send usage data", s.telemetry)
                .on_toggle(|s: &mut Settings| s.telemetry = !s.telemetry)
                .build(),
        )
}

fn mount() -> Runtime<Settings> {
    let mut rt = Runtime::new(
        Settings::default(),
        panel,
        (480.0, 360.0),
        Env::new(true, 1.0),
    );
    rt.enable_key_warnings();
    rt.frame(0.0);
    rt
}

fn press(rt: &mut Runtime<Settings>, key: Key) {
    press_with(rt, key, Mods::default());
}

fn press_with(rt: &mut Runtime<Settings>, key: Key, mods: Mods) {
    rt.key(KeyEvent { key, mods });
    rt.frame(0.0);
}

fn shift_tab(rt: &mut Runtime<Settings>) {
    press_with(
        rt,
        Key::Tab,
        Mods {
            shift: true,
            ..Mods::default()
        },
    );
}

fn space() -> Key {
    Key::Text(" ".into())
}

fn toggled(rt: &Runtime<Settings>, key: &str) -> Option<Toggled> {
    let tree = rt.accessibility_tree();
    let (_, node) = tree
        .nodes
        .iter()
        .find(|(_, n)| n.author_id() == Some(key))
        .unwrap_or_else(|| panic!("no node keyed {key:?}"));
    node.toggled()
}

fn focus_ring_drawn(rt: &mut Runtime<Settings>) -> bool {
    let focus = Theme::dark().focus;
    let near = |c: Color| {
        (c.r - focus.r).abs() < 1e-3
            && (c.g - focus.g).abs() < 1e-3
            && (c.b - focus.b).abs() < 1e-3
            && (c.a - focus.a).abs() < 1e-3
    };
    rt.frame_snapshot(0.0)
        .snapshot
        .commands
        .iter()
        .any(|cmd| matches!(cmd, PaintCommand::Outline { color, .. } if near(*color)))
}

#[test]
fn controls_read_as_named_roles_under_their_caller_keys() {
    let rt = mount();
    super::support::assert_frame(&rt, 28.);
    let save = rt.find_by_role("button", "Save").unwrap();
    assert!(save.rect[2] < 120.);
    assert_eq!(save.rect[3], Theme::dark().control_height());
    for (role, name, key) in [
        ("button", "Save", "save"),
        ("switch", "Wrap lines", "wrap"),
        ("checkbox", "Send usage data", "telemetry"),
    ] {
        let found = rt
            .find_by_role(role, name)
            .unwrap_or_else(|e| panic!("{role} {name:?}: {e}"));
        assert_eq!(found.key.as_deref(), Some(key));
        assert!(found.focusable && !found.disabled, "{name} can be used");
    }
    for (role, name) in [("button", "Delete"), ("switch", "Sync settings")] {
        let found = rt.find_by_role(role, name).unwrap();
        assert!(
            found.disabled && !found.focusable,
            "{name} reads unavailable and leaves the Tab order"
        );
    }
    let tree = rt.accessibility_tree();
    let role_of = |key: &str| {
        tree.nodes
            .iter()
            .find(|(_, n)| n.author_id() == Some(key))
            .map(|(_, n)| n.role())
    };
    assert_eq!(role_of("wrap"), Some(Role::Switch));
    assert_eq!(role_of("telemetry"), Some(Role::CheckBox));
    assert_eq!(toggled(&rt, "wrap"), Some(Toggled::False));
}

#[test]
fn pointer_and_assistive_actions_reach_the_app_state() {
    let mut rt = mount();
    rt.click("save");
    rt.click("wrap");
    rt.click("telemetry");
    rt.frame(0.0);
    assert_eq!(
        (rt.state.saved, rt.state.wrap, rt.state.telemetry),
        (1, true, true)
    );
    assert_eq!(
        toggled(&rt, "wrap"),
        Some(Toggled::True),
        "the switch reads the value the app now holds"
    );
    assert_eq!(toggled(&rt, "telemetry"), Some(Toggled::True));

    assert!(
        !rt.accessibility_action("delete", Action::Click, None),
        "a disabled button takes no action"
    );
    assert!(
        !rt.accessibility_action("sync", Action::Click, None),
        "a disabled switch takes no action"
    );
    rt.frame(0.0);
    assert_eq!(rt.state.saved, 1);
}

#[test]
fn keyboard_moves_past_disabled_controls_and_activates_with_space_and_enter() {
    let mut rt = mount();
    let mut stops = Vec::new();
    for _ in 0..3 {
        press(&mut rt, Key::Tab);
        stops.extend(focused(&rt));
    }
    assert_eq!(stops, ["save", "wrap", "telemetry"]);

    press(&mut rt, space());
    press(&mut rt, Key::Enter);
    assert!(rt.state.telemetry);

    shift_tab(&mut rt);
    assert_eq!(focused(&rt).as_deref(), Some("wrap"));
    press(&mut rt, Key::Enter);
    assert!(rt.state.wrap, "Enter flips a switch");
    press(&mut rt, space());
    assert!(!rt.state.wrap, "Space flips it back");

    shift_tab(&mut rt);
    press(&mut rt, Key::Enter);
    press(&mut rt, space());
    assert_eq!(rt.state.saved, 2, "Enter and Space both press a button");
}

#[test]
fn switch_movement_respects_input_and_reduced_motion() {
    for (by_keys, reduced) in [(true, false), (false, true), (false, false)] {
        let mut rt = mount();
        rt.set_system_reduced_motion(reduced);
        rt.frame(0.);
        let start = rt.presented("thumb").unwrap().0[0];
        if by_keys {
            press(&mut rt, Key::Tab);
            press(&mut rt, Key::Tab);
            press(&mut rt, space());
        } else {
            rt.click("wrap");
            rt.frame(0.);
        }
        assert!(rt.state.wrap);
        let on_press = rt.presented("thumb").unwrap().0[0];
        rt.frame(0.26);
        let end = rt.presented("thumb").unwrap().0[0];
        assert!(end > start);
        if by_keys || reduced {
            assert_eq!(on_press, end, "keys={by_keys}, reduced={reduced}");
        } else {
            assert!((start..end).contains(&on_press));
        }
        assert!(!rt.animating());
    }
}

#[test]
fn the_focus_ring_shows_for_keyboard_focus_only() {
    let mut rt = mount();
    rt.click("save");
    assert!(!focus_ring_drawn(&mut rt), "a click draws no ring");

    press(&mut rt, Key::Tab);
    assert!(
        rt.elements()
            .into_iter()
            .any(|e| e.focused && e.focus_visible),
        "Tab focuses a control visibly"
    );
    assert!(focus_ring_drawn(&mut rt), "keyboard focus draws the ring");
}

#[test]
fn switch_and_check_use_one_curve_and_reverse_before_settling() {
    use codeui_rune::tokens::{EASE_OUT, MOTION_FAST};
    let mut rt = mount();
    let start = rt.presented("thumb").unwrap().0[0];
    let track = rt.presented("track").unwrap().0;
    let travel = track[2] - track[3];
    let keys = ["active", "checked", "check"];
    let toggle = |rt: &mut Runtime<Settings>| {
        for key in ["wrap", "telemetry"] {
            super::support::tap(rt, key);
        }
    };
    toggle(&mut rt);
    rt.frame(f64::from(MOTION_FAST) / 4.);
    let first = rt.presented("active").unwrap().1;
    let expected = EASE_OUT.eval(0.25);
    assert!(
        (first - expected).abs() < 0.01,
        "expected {expected}, got {first}"
    );
    for key in keys {
        assert_eq!(rt.presented(key).unwrap().1, first, "{key}");
    }
    let thumb = rt.presented("thumb").unwrap().0[0];
    assert!(((thumb - start) / travel - first).abs() < 0.002);
    let fill = rt.presented("checked").unwrap().0[2];
    let side = rt.presented("box").unwrap().0[2];
    assert!((fill / side - (0.5 + first * 0.5)).abs() < 0.002);

    toggle(&mut rt);
    rt.frame(0.01);
    for key in keys {
        let opacity = rt.presented(key).unwrap().1;
        assert!(
            (0.0..first).contains(&opacity),
            "{key} continued to {opacity}"
        );
    }
    rt.frame(f64::from(MOTION_FAST));
    assert_eq!(rt.presented("thumb").unwrap().0[0], start);
    for key in keys {
        assert_eq!(rt.presented(key).unwrap().1, 0.);
    }
}

#[test]
fn button_press_scales_on_pointer_down_only_when_motion_is_allowed() {
    for reduced in [false, true] {
        let mut rt = mount();
        rt.set_system_reduced_motion(reduced);
        rt.frame(0.);
        let [x, y, w, h] = rt.presented("save").unwrap().0;
        rt.pointer_move(x + w * 0.5, y + h * 0.5);
        rt.pointer_down(x + w * 0.5, y + h * 0.5);
        rt.frame(f64::from(codeui_rune::tokens::MOTION_FAST) / 4.);
        let first = rt.presented("save").unwrap().0[2];
        rt.frame(f64::from(codeui_rune::tokens::MOTION_FAST));
        let pressed = rt.presented("save").unwrap().0[2];
        if reduced {
            assert_eq!((first, pressed), (w, w));
        } else {
            assert!(pressed < first && first < w, "{pressed} < {first} < {w}");
            assert!((pressed / w - 0.97).abs() < 0.001);
        }
        rt.pointer_up(x + w * 0.5, y + h * 0.5);
        rt.frame(0.);
        rt.frame(f64::from(codeui_rune::tokens::MOTION_FAST));
        assert_eq!(rt.presented("save").unwrap().0[2], w);
    }
}
