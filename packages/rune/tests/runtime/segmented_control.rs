use super::{
    inspect::{a11y, has_state, rect},
    support::{assert_frame, focused, press, tap},
};
use codeui_rune::{
    Density, Theme,
    headless::SegmentedItem,
    root,
    rune::{Cx, El, Env, Key, Runtime, col},
    tokens::MOTION_NORMAL,
};

struct App {
    selected: usize,
    density: Density,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let control = Theme::light()
        .with_density(s.density)
        .segmented("range", "Time range")
        .selected(s.selected)
        .item(SegmentedItem::new("day", "Day"))
        .item(SegmentedItem::new("week", "Week").disabled(true))
        .item(SegmentedItem::new("month", "Month"))
        .on_select(|s: &mut App, index, _| s.selected = index)
        .build();
    root(col().padding(16.).child(control), [])
}

fn mount(density: Density) -> Runtime<App> {
    let mut rt = Runtime::new(
        App {
            selected: 0,
            density,
        },
        view,
        (360., 160.),
        Env::new(false, 1.),
    );
    rt.enable_key_warnings();
    rt.frame(0.);
    rt
}

#[test]
fn keyboard_skips_disabled_items_and_lands_the_indicator_in_the_input_frame() {
    let mut rt = mount(Density::Comfortable);
    assert_eq!(a11y(&rt, "range")["name"], "Time range");
    assert!(has_state(&a11y(&rt, "range-item-1"), "disabled"));
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("range-item-0"));
    press(&mut rt, Key::Right);
    assert_eq!(rt.state.selected, 2);
    assert_eq!(focused(&rt).as_deref(), Some("range-item-2"));
    assert_eq!(
        rt.presented("indicator").unwrap(),
        (rect(&rt, "range-item-2"), 1.)
    );
    assert_frame(&rt, 28.);
    tap(&mut rt, "range-item-1");
    rt.frame(f64::from(MOTION_NORMAL));
    assert_eq!(rt.state.selected, 2);
    assert_eq!(
        rt.presented("indicator").unwrap(),
        (rect(&rt, "range-item-2"), 1.)
    );
}

#[test]
fn reduced_motion_skips_the_slide_and_retains_touch_targets() {
    let mut rt = mount(Density::Touch);
    rt.set_system_reduced_motion(true);
    rt.frame(0.);
    tap(&mut rt, "range-item-2");
    rt.frame(0.);
    assert_eq!(rt.state.selected, 2);
    assert_eq!(
        rt.presented("indicator").unwrap(),
        (rect(&rt, "range-item-2"), 1.)
    );
    assert_frame(&rt, 40.);
}
