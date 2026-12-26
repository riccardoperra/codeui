use super::inspect::{a11y, has_state, node, rect};
use super::support::{assert_frame, focused, press, tap};
use codeui_rune::{
    Density, Theme,
    headless::{DrawerState, SheetDetent, SheetMetrics, SheetState},
    panels::PaneSize,
    root,
};
use rune::{Cx, El, Env, Key, Orientation, Runtime, col};

fn accordion(open: &bool, _: &mut Cx<bool>) -> El {
    let t = Theme::light();
    let sections = t
        .accordion("guide", "Guide")
        .item(
            t.collapsible(
                "basic",
                "Overview",
                *open,
                t.button("body", "Inside").build(),
            )
            .on_toggle(|v: &mut bool| *v = !*v),
        )
        .item(
            t.collapsible("disabled", "Optional", false, t.text("Skipped"))
                .disabled(true),
        )
        .item(t.collapsible("final", "Summary", false, t.text("Last")))
        .build();
    root(
        col()
            .padding(16.)
            .child(sections)
            .child(t.button("after", "After").build()),
        [],
    )
}

#[test]
fn disclosure_skips_disabled_sections_and_collapsed_descendants() {
    let mut rt = Runtime::new(false, accordion, (400., 296.), Env::new(false, 1.));
    rt.enable_key_warnings();
    rt.set_tab_visits_controls(true);
    rt.frame(0.);
    assert_frame(&rt, 28.);
    assert!(node(&rt.accessibility_json(), "body").is_none());
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("basic-trigger"));
    press(&mut rt, Key::Down);
    assert_eq!(focused(&rt).as_deref(), Some("final-trigger"));
    press(&mut rt, Key::Home);
    press(&mut rt, Key::Enter);
    assert!(rt.state);
    assert!(has_state(&a11y(&rt, "basic-trigger"), "expanded"));
    assert_eq!(
        rect(&rt, "basic-content")[3],
        Theme::light().control_height()
    );
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("body"));
    rt.update(|_, tx| tx.focus("basic-trigger", true));
    rt.frame(0.);
    press(&mut rt, Key::Text(" ".into()));
    assert!(!rt.state);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("final-trigger"));
    assert_frame(&rt, 28.);
}

#[test]
fn pointer_expand_reverses_during_motion_and_skips_travel_when_reduced() {
    for reduced in [false, true] {
        let mut rt = Runtime::new(false, accordion, (400., 296.), Env::new(false, 1.));
        rt.set_system_reduced_motion(reduced);
        rt.frame(0.);
        let y = rect(&rt, "after")[1];
        tap(&mut rt, "basic-trigger");
        rt.frame(0.);
        rt.frame(0.035);
        let shift = rect(&rt, "after")[1] - y;
        if reduced {
            assert_eq!(shift, 36.);
        } else {
            assert!(shift > 0. && shift < 36., "shift {shift}");
        }
        tap(&mut rt, "basic-trigger");
        rt.frame(0.);
        assert!(node(&rt.accessibility_json(), "body").is_none());
        rt.frame(0.25);
        assert_eq!(rect(&rt, "after")[1], y);
    }
}

#[test]
fn split_handle_resizes_clamps_collapses_and_restores() {
    use rune::a11y::{Action, ActionData};

    for axis in [Orientation::Horizontal, Orientation::Vertical] {
        let mut rt = Runtime::new(
            (axis, PaneSize::new(120.)),
            |&(axis, size), _| {
                let t = Theme::dark().with_density(Density::Touch);
                let split = t
                    .resizable("split", "Explorer", axis, size, 0.0..=200.)
                    .build(
                        t.text("First"),
                        t.text("Second"),
                        |s: &mut (Orientation, PaneSize), size, _| s.1 = size,
                    );
                root(split, [])
            },
            (440., 360.),
            Env::new(true, 1.),
        );
        rt.enable_key_warnings();
        rt.set_tab_visits_controls(true);
        rt.frame(0.);
        assert_frame(&rt, 40.);
        press(&mut rt, Key::Tab);
        assert_eq!(focused(&rt).as_deref(), Some("split-handle"));
        let (key, cross_axis, dx, dy) = if axis == Orientation::Horizontal {
            (Key::Right, [Key::Up, Key::Down], 40., 0.)
        } else {
            (Key::Down, [Key::Left, Key::Right], 0., 40.)
        };
        for arrow in cross_axis {
            press(&mut rt, arrow);
            assert_eq!(rt.state.1.extent(), 120.);
        }
        press(&mut rt, Key::PageDown);
        assert_eq!(rt.state.1.extent(), 40.);
        press(&mut rt, Key::PageUp);
        assert_eq!(rt.state.1.extent(), 120.);
        for (action, extent) in [(Action::Increment, 128.), (Action::Decrement, 120.)] {
            assert!(rt.accessibility_action("split-handle", action, None));
            rt.frame(0.);
            assert_eq!(rt.state.1.extent(), extent);
        }
        press(&mut rt, key);
        assert_eq!(rt.state.1.extent(), 128.);
        press(&mut rt, Key::Enter);
        assert_eq!(rt.state.1.extent(), 0.);
        press(&mut rt, Key::Enter);
        assert_eq!(rt.state.1.extent(), 128.);
        let (x, y) = rt.find("split-handle").unwrap();
        rt.pointer_down(x, y);
        rt.pointer_move(x + dx, y + dy);
        rt.pointer_up(x + dx, y + dy);
        rt.frame(0.);
        assert_eq!(rt.state.1.extent(), 168.);
        press(&mut rt, Key::End);
        assert_eq!(rt.state.1.extent(), 200.);
        press(&mut rt, Key::Home);
        assert_eq!(rt.state.1.extent(), 0.);
        assert!(rt.accessibility_action("split-handle", Action::Decrement, None));
        rt.frame(0.);
        assert_eq!(rt.state.1.extent(), 0.);
        assert!(rt.accessibility_action(
            "split-handle",
            Action::SetValue,
            Some(ActionData::NumericValue(225.))
        ));
        rt.frame(0.);
        assert_eq!(rt.state.1.extent(), 200.);
        assert_frame(&rt, 40.);
    }
}

#[derive(Default)]
struct Layers {
    alert: bool,
    drawer: DrawerState,
    sheet: SheetState,
    hover: bool,
}
fn layers(s: &Layers, _: &mut Cx<Layers>) -> El {
    let t = Theme::light();
    let mut overlays = vec![];
    let page = col()
        .padding(24.)
        .gap(12.)
        .child(
            t.button("delete", "Delete")
                .on_press(|s: &mut Layers| s.alert = true)
                .build(),
        )
        .child(
            t.button("tools", "Tools")
                .on_press(|s: &mut Layers| drop(s.drawer.open()))
                .build(),
        )
        .child(
            t.button("options", "Options")
                .on_press(|s: &mut Layers| drop(s.sheet.open()))
                .build(),
        );
    let preview = t
        .hover_card(
            "detail",
            "Preview",
            t.button("more", "More").build(),
            t.text("Preview"),
        )
        .open(s.hover)
        .on_trigger_focus(|s: &mut Layers, focus| s.hover = focus)
        .on_trigger_hover(|s: &mut Layers, hover| s.hover = hover)
        .on_escape(|s: &mut Layers, _| s.hover = false)
        .build(&mut overlays);
    t.alert_dialog(
        "warning",
        "Remove file?",
        col()
            .gap(8.)
            .child(
                t.button("cancel", "Cancel")
                    .on_press(|s: &mut Layers| s.alert = false)
                    .build()
                    .autofocus(),
            )
            .child(
                t.button("confirm", "Remove")
                    .destructive()
                    .on_press(|s: &mut Layers| s.alert = false)
                    .build(),
            ),
    )
    .open(s.alert)
    .focus_return("delete")
    .on_close(|s: &mut Layers| s.alert = false)
    .build(&mut overlays);
    t.drawer(
        "side",
        "Tools",
        600.,
        &s.drawer,
        |s: &mut Layers| &mut s.drawer,
        t.button("inside", "Done")
            .on_press(|s: &mut Layers| drop(s.drawer.close()))
            .build()
            .autofocus(),
    )
    .focus_return("tools")
    .build(&mut overlays);
    t.sheet(
        "bottom",
        "Options",
        SheetMetrics::new((600., 540.), [0.; 4], 0.),
        &s.sheet,
        |s: &mut Layers| &mut s.sheet,
        t.button("done", "Done")
            .on_press(|s: &mut Layers| drop(s.sheet.close()))
            .build(),
    )
    .focus_return("options")
    .build(&mut overlays);
    root(page.child(preview), overlays)
}

fn mount() -> Runtime<Layers> {
    let mut rt = Runtime::new(Layers::default(), layers, (600., 540.), Env::new(false, 1.));
    rt.set_tab_visits_controls(true);
    rt.enable_key_warnings();
    rt.frame(0.);
    assert_frame(&rt, 28.);
    rt
}

#[test]
fn alert_requires_an_explicit_response_and_restores_focus() {
    let mut rt = mount();
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Enter);
    assert!(rt.state.alert);
    assert_eq!(focused(&rt).as_deref(), Some("cancel"));
    assert_frame(&rt, 28.);
    rt.pointer_down(3., 3.);
    rt.pointer_up(3., 3.);
    rt.frame(0.);
    assert!(rt.state.alert);
    press(&mut rt, Key::Escape);
    assert!(!rt.state.alert);
    assert_eq!(focused(&rt).as_deref(), Some("delete"));
}

#[test]
fn drawer_and_sheet_restore_focus_and_offer_keyboard_sizing() {
    let mut rt = mount();
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Enter);
    assert!(rt.state.drawer.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("inside"));
    assert_frame(&rt, 28.);
    assert_eq!(rect(&rt, "side-dialog")[2], 300.);
    press(&mut rt, Key::Escape);
    assert!(!rt.state.drawer.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("tools"));
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Enter);
    assert!(rt.state.sheet.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("bottom-drag"));
    assert_frame(&rt, 28.);
    let height = rect(&rt, "bottom-dialog")[3];
    press(&mut rt, Key::Up);
    assert_eq!(rt.state.sheet.detent(), SheetDetent::Large);
    assert!(rect(&rt, "bottom-dialog")[3] > height);
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.sheet.detent(), SheetDetent::Medium);
    press(&mut rt, Key::Escape);
    assert_eq!(focused(&rt).as_deref(), Some("options"));
}

#[test]
fn preview_is_available_on_focus_and_pointer() {
    let mut rt = mount();
    for _ in 0..4 {
        press(&mut rt, Key::Tab);
    }
    assert_eq!(focused(&rt).as_deref(), Some("more"));
    assert!(rt.state.hover);
    assert!(rt.find_by_role("region", "Preview").is_ok());
    press(&mut rt, Key::Escape);
    assert!(!rt.state.hover);
    let (x, y) = rt.find("more").unwrap();
    rt.pointer_move(x, y);
    rt.frame(0.);
    assert!(rt.state.hover);
    assert_frame(&rt, 28.);
}

#[test]
fn drawer_and_sheet_follow_grabbers_and_dismiss_after_a_committed_drag() {
    for (trigger, panel, grip, axis, delta) in [
        ("tools", "side-dialog", "side-drag", 0, -180.),
        ("options", "bottom-dialog", "bottom-drag", 1, 190.),
    ] {
        let mut rt = mount();
        rt.click(trigger);
        rt.frame(0.);
        rt.frame(0.4);
        let before = rt.presented(panel).unwrap().0;
        let (x, y) = rt.find(grip).unwrap();
        let delta = if axis == 0 { (delta, 0.) } else { (0., delta) };
        rt.pointer_down(x, y);
        rt.frame(0.016);
        rt.pointer_move(x + delta.0, y + delta.1);
        rt.frame(0.);
        let after = rt.presented(panel).unwrap().0;
        assert!(
            ((after[axis] - before[axis]) - (delta.0 + delta.1)).abs() < 1.,
            "{panel} before {before:?}, after {after:?}"
        );
        rt.pointer_up(x + delta.0, y + delta.1);
        rt.frame(0.);
        rt.frame(0.4);
        assert!(
            !rt.state.drawer.is_open() && !rt.state.sheet.is_open(),
            "{panel}"
        );
        assert!(node(&rt.accessibility_json(), panel).is_none());
    }
}

#[test]
fn reducing_motion_skips_panel_travel_and_does_not_delay_focus_return() {
    for (trigger, panel) in [("tools", "side-dialog"), ("options", "bottom-dialog")] {
        let mut rt = mount();
        rt.set_system_reduced_motion(true);
        rt.frame(0.);
        tap(&mut rt, trigger);
        rt.frame(0.);
        rt.frame(0.016);
        let resting = rect(&rt, panel);
        assert_eq!(rt.presented(panel).unwrap().0, resting);
        press(&mut rt, Key::Escape);
        assert_eq!(focused(&rt).as_deref(), Some(trigger));
    }
}

#[test]
fn expanding_a_sheet_keeps_the_bottom_edge_in_place() {
    let mut rt = mount();
    rt.click("options");
    rt.frame(0.);
    rt.frame(0.4);
    let [_, top, _, height] = rt.presented("bottom-dialog").unwrap().0;
    let (x, y) = rt.find("bottom-drag").unwrap();
    rt.pointer_down(x, y);
    rt.frame(0.016);
    for dy in [50., 100., 170.] {
        rt.pointer_move(x, y - dy);
        rt.frame(0.016);
        let [_, y1, _, h] = rt.presented("bottom-dialog").unwrap().0;
        assert!((y1 - top + dy).abs() < 1., "top {y1}");
        assert!((y1 + h - top - height).abs() < 1., "gap at {dy}");
    }
    rt.pointer_up(x, y - 170.);
    rt.frame(0.);
    rt.frame(0.4);
    assert_eq!(rt.state.sheet.detent(), SheetDetent::Large);
    assert_frame(&rt, 28.);
}
