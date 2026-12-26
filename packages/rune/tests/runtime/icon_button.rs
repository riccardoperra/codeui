use super::support::{assert_frame, focused, press};
use codeui_rune::{
    Density, Theme,
    headless::root,
    rune::{Cx, El, Env, Icon, Key, Runtime, a11y::Action, row},
};

static CLOSE: Icon = Icon {
    name: "close",
    view: 16.,
    body: r#"<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" fill="none"/>"#,
};

#[derive(Default)]
struct App {
    density: Density,
    closed: u32,
    pinned: u32,
    tip: bool,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let t = Theme::dark().with_density(s.density);
    let mut overlays = Vec::new();
    let close = t
        .icon_button("close", "Close panel", &CLOSE)
        .on_press(|s: &mut App| s.closed += 1)
        .build();
    let close = t
        .tooltip("close-tip", "Close panel", close)
        .open(s.tip)
        .on_trigger_hover(|s: &mut App, over, _| s.tip = over)
        .on_trigger_focus(|s: &mut App, focus, _| s.tip = focus)
        .on_escape(|s: &mut App, _| s.tip = false)
        .build(&mut overlays);
    let locked = t
        .icon_button("delete", "Delete", &CLOSE)
        .disabled(true)
        .on_press(|s: &mut App| s.closed += 100)
        .build();
    let pin = t
        .icon_button("pin", "Pin", &CLOSE)
        .primary()
        .on_press(|s: &mut App| s.pinned += 1)
        .build();
    root(
        row()
            .padding(40.)
            .gap(12.)
            .child(close)
            .child(locked)
            .child(pin),
        overlays,
    )
}

fn mounted(density: Density) -> Runtime<App> {
    let app = App {
        density,
        ..App::default()
    };
    let mut rt = Runtime::new(app, view, (480., 240.), Env::new(true, 1.));
    rt.enable_key_warnings();
    rt.frame(0.);
    assert_frame(&rt, 28.);
    rt
}

fn rect(rt: &Runtime<App>, key: &str) -> [f32; 4] {
    rt.presented(key)
        .unwrap_or_else(|| panic!("{key} is not presented"))
        .0
}

fn tap(rt: &mut Runtime<App>, x: f32, y: f32) {
    rt.pointer_down(x, y);
    rt.pointer_up(x, y);
    rt.frame(0.);
}

#[test]
fn each_density_draws_a_square_control_height_button_with_a_centred_16px_glyph() {
    for (density, side) in [
        (Density::Compact, 32.),
        (Density::Comfortable, 36.),
        (Density::Touch, 40.),
    ] {
        let rt = mounted(density);
        for key in ["close", "delete", "pin"] {
            let [_, _, w, h] = rect(&rt, key);
            assert_eq!((w, h), (side, side), "{key} at {density:?}");
        }
        let [bx, by, bw, bh] = rect(&rt, "close");
        let [gx, gy, gw, gh] = rect(&rt, "glyph");
        assert_eq!((gw, gh), (16., 16.), "glyph at {density:?}");
        assert_eq!(
            (gx - bx, gy - by),
            ((bw - gw) / 2., (bh - gh) / 2.),
            "glyph centred at {density:?}"
        );
    }
}

#[test]
fn the_glyph_renders_visible_ink() {
    let mut rt = mounted(Density::Comfortable);
    let icon = rt.capture_subtree_pixels("glyph").unwrap();
    let rgba = icon.rgba();
    let (pixels, _) = rgba.as_chunks::<4>();
    assert!(pixels.iter().any(|pixel| pixel[3] > 128));
}

#[test]
fn the_label_names_the_button_and_the_glyph_stays_out_of_the_tree() {
    let rt = mounted(Density::Comfortable);
    for (name, key) in [("Close panel", "close"), ("Pin", "pin")] {
        let found = rt.find_by_role("button", name).unwrap();
        assert_eq!(found.key.as_deref(), Some(key));
        assert!(found.focusable && !found.disabled, "{name} can be used");
    }
    let delete = rt.find_by_role("button", "Delete").unwrap();
    assert!(delete.disabled && !delete.focusable);
    let tree = rt.accessibility_tree();
    assert!(
        tree.nodes
            .iter()
            .all(|(_, n)| n.author_id() != Some("glyph")),
        "the glyph is decorative"
    );
}

#[test]
fn the_whole_square_takes_the_pointer_and_disabled_takes_nothing() {
    let mut rt = mounted(Density::Comfortable);
    let [x, y, w, h] = rect(&rt, "close");
    tap(&mut rt, x + 2., y + 2.);
    tap(&mut rt, x + w * 0.5, y + h * 0.5);
    tap(&mut rt, x + w - 2., y + h - 2.);
    assert_eq!(rt.state.closed, 3, "corners and glyph all press");

    let [x, y, w, h] = rect(&rt, "delete");
    tap(&mut rt, x + w * 0.5, y + h * 0.5);
    assert!(!rt.accessibility_action("delete", Action::Click, None));
    rt.frame(0.);
    assert_eq!(rt.state.closed, 3, "a disabled icon button takes no action");

    rt.click("pin");
    rt.frame(0.);
    assert_eq!(rt.state.pinned, 1, "primary presses like any button");
}

#[test]
fn keyboard_skips_disabled_and_presses_with_enter_and_space() {
    let mut rt = mounted(Density::Comfortable);
    let mut stops = Vec::new();
    for _ in 0..2 {
        press(&mut rt, Key::Tab);
        stops.extend(focused(&rt));
    }
    assert_eq!(stops, ["close", "pin"]);
    press(&mut rt, Key::Enter);
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(rt.state.pinned, 2);
}

#[test]
fn a_kit_tooltip_names_the_button_on_hover_anywhere_and_on_keyboard_focus() {
    let mut rt = mounted(Density::Comfortable);
    let [x, y, _, _] = rect(&rt, "close");
    rt.pointer_move(x + 2., y + 2.);
    rt.frame(0.);
    assert!(rt.state.tip, "hovering the corner opens the tooltip");
    assert!(rt.find_by_role("tooltip", "Close panel").is_ok());
    assert_frame(&rt, 28.);
    rt.pointer_move(0., 0.);
    rt.frame(0.);
    assert!(!rt.state.tip);

    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("close"));
    assert!(rt.find_by_role("tooltip", "Close panel").is_ok());
    press(&mut rt, Key::Escape);
    assert!(!rt.state.tip);
    assert_eq!(focused(&rt).as_deref(), Some("close"), "focus stays put");
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.closed, 1);
}
