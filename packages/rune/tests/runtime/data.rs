use super::inspect::{a11y, has_state, rect};
use super::support::{assert_frame, focused, press};
use codeui_rune::{
    Density, Theme,
    data::{Check, CheckState, Datum},
    headless::TabItem,
    root,
};
use rune::{Env, Key, Runtime, col};

#[test]
fn inspect_history_with_arrows_home_end_and_escape() {
    use rune::{
        TouchPhase::{Ended, Started},
        a11y::{Action, ActionData},
    };
    let mut rt = Runtime::new(
        None,
        |&active, _| {
            let t = Theme::light().with_density(Density::Touch);
            root(
                col().padding(16.).child(
                    t.tracker(
                        "ci",
                        "Build history",
                        "2 of 3 passed",
                        [
                            Check::new(CheckState::Ok, "Monday passed"),
                            Check::new(CheckState::Failed, "Tuesday failed"),
                            Check::new(CheckState::Ok, "Today passed"),
                        ],
                    )
                    .inspected(active)
                    .on_inspect(|state: &mut Option<usize>, i| *state = i),
                ),
                [],
            )
        },
        (360., 140.),
        Env::new(false, 1.),
    );
    rt.set_tab_visits_controls(true);
    rt.enable_key_warnings();
    rt.frame(0.);
    assert_frame(&rt, 40.);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("ci"));
    for (key, want) in [
        (Key::Left, Some(2)),
        (Key::Down, Some(1)),
        (Key::Home, Some(0)),
        (Key::Up, Some(1)),
        (Key::End, Some(2)),
        (Key::Escape, None),
    ] {
        press(&mut rt, key);
        assert_eq!(rt.state, want);
    }
    let [x, y, w, h] = rect(&rt, "ci");
    rt.pointer_move(x + w / 2., y + h / 2.);
    rt.frame(0.);
    assert_eq!(rt.state, Some(1));
    rt.pointer_move(1., 1.);
    rt.frame(0.);
    assert!(rt.state.is_none());
    rt.touch(1, Started, x + w * 0.1, y + h / 2., 0.10);
    rt.touch(1, Ended, x + w * 0.1, y + h / 2., 0.15);
    rt.frame(0.);
    assert_eq!(rt.state, Some(0));
    assert!(rt.accessibility_action("ci", Action::Increment, None));
    rt.frame(0.);
    assert_eq!(rt.state, Some(1));
    assert_eq!(a11y(&rt, "ci")["value"], "Tuesday failed");
    assert!(rt.accessibility_action("ci", Action::SetValue, Some(ActionData::NumericValue(3.))));
    rt.frame(0.);
    assert_eq!(rt.state, Some(2));
    assert_frame(&rt, 40.);
}

#[test]
fn measures_stay_bounded_and_labelled_with_zero_or_missing_values() {
    for v in [0., 1., -1., f32::NAN, f32::INFINITY, 99.] {
        let mut rt = Runtime::new(
            v,
            |&v, _| {
                let t = Theme::dark();
                let items = || [Datum::new("One", v), Datum::new("Two", 0.)];
                root(
                    col()
                        .padding(16.)
                        .gap(8.)
                        .child(
                            t.statistic_group("Traffic").child(
                                t.statistic("Views", "12")
                                    .trend(Some(0.001), "this week")
                                    .build(),
                            ),
                        )
                        .child(
                            t.meter("Storage", v.into())
                                .warn_at(80., "Almost full")
                                .target(100.)
                                .build()
                                .key("disk"),
                        )
                        .child(t.segment_bar("Volume", items()).legend(false).build())
                        .child(t.bar_list("Routes", items()))
                        .child(t.data_list("Owner", [("Name".into(), t.text("Ada"))]))
                        .child(t.progress("Complete", Some(v)).key("progress")),
                    [],
                )
            },
            (360., 560.),
            Env::new(true, 1.),
        );
        rt.enable_key_warnings();
        rt.frame(0.);
        assert_eq!(a11y(&rt, "disk")["name"], "Storage");
        let [x, _, w, _] = rect(&rt, "disk");
        let [mark, _, width, _] = rect(&rt, "target");
        assert!(mark >= x && mark + width <= x + w && width > 0.);
        assert_frame(&rt, 28.);
    }
}

#[test]
fn steps_skip_disabled_panels_and_announce_the_selected_item() {
    let mut rt = Runtime::new(
        0,
        |&i, _| {
            let t = Theme::light();
            let steps = t
                .steps("setup", "Setup", i)
                .tab(TabItem::new("one", "Import").panel(t.text("Get data")))
                .tab(TabItem::new("two", "Build").disabled(true))
                .tab(TabItem::new("three", "Finish").panel(t.text("Publish")))
                .on_select(|state: &mut usize, i, _| *state = i)
                .build();
            root(steps, [])
        },
        (420., 200.),
        Env::new(false, 1.),
    );
    rt.set_tab_visits_controls(true);
    rt.frame(0.);
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Right);
    assert_eq!(rt.state, 2);
    assert!(has_state(&a11y(&rt, "setup-tab-2"), "selected"));
    assert_frame(&rt, 28.);
}
