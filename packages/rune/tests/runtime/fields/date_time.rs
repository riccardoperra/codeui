use super::*;
use headless::{
    DateField, DateFieldState, DateOrder, DateValue, TimeField, TimeFieldState, TimeValue, day_key,
};

#[derive(Default)]
struct App {
    date: DateFieldState,
    time: TimeFieldState,
    picker: bool,
    disabled: bool,
    read_only: bool,
    changes: Vec<Option<DateValue>>,
    commits: Vec<Option<DateValue>>,
    times: Vec<Option<TimeValue>>,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let mut overlays = Vec::new();
    let t = Theme::dark();
    let date = DateField::new(&s.date)
        .key("due")
        .label("Due date")
        .date_order(DateOrder::Dmy)
        .today(DateValue::new(2024, 2, 28).unwrap())
        .disabled(s.disabled)
        .read_only(s.read_only)
        .on_edit(|s: &mut App| &mut s.date)
        .on_change(|s: &mut App, v| s.changes.push(v))
        .on_commit(|s: &mut App, v| s.commits.push(v));
    let date = if s.picker {
        t.date_picker(date, &mut overlays)
    } else {
        t.date_field(date)
    };
    let time = t.time_field(
        TimeField::new(&s.time)
            .key("when")
            .label("Due time")
            .hour_12(true)
            .minute_step(5)
            .disabled(s.disabled)
            .read_only(s.read_only)
            .on_edit(|s: &mut App| &mut s.time)
            .on_change(|s: &mut App, v| s.times.push(v)),
    );
    root(form(&t, col().gap(12.).child(date).child(time)), overlays)
}

#[test]
fn segment_order_follows_format_and_leap_day_is_editable() {
    let app = App {
        date: DateFieldState::new(DateValue::new(2024, 2, 28)),
        ..App::default()
    };
    let mut rt = mount(app, view);
    assert_eq!(a11y(&rt, "due")["name"], "Due date");
    assert_eq!(a11y(&rt, "due-day")["role"], "spin-button");
    assert!(node(&rt.accessibility_json(), "due-picker").is_none());
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("due-day"));
    press(&mut rt, Key::Up);
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.date.value(), DateValue::new(2024, 2, 29));
    assert_eq!(rt.state.commits.last(), Some(&rt.state.date.value()));
    press(&mut rt, Key::Right);
    assert_eq!(focused(&rt).as_deref(), Some("due-month"));
    assert_frame(&rt, 28.);
}

#[test]
fn time_field_steps_minutes_and_edits_am_pm_without_moving_layout() {
    let app = App {
        time: TimeFieldState::new(TimeValue::new(9, 20, 0)),
        ..App::default()
    };
    let mut rt = mount(app, view);
    assert_eq!(a11y(&rt, "when-minute")["name"], "Minute");
    let before = rect(&rt, "when-period");
    rt.update(|_, tx| tx.focus("when-minute", true));
    rt.frame(0.);
    press(&mut rt, Key::Up);
    assert_eq!(rt.state.time.value(), TimeValue::new(9, 25, 0));
    press(&mut rt, Key::Right);
    assert_eq!(focused(&rt).as_deref(), Some("when-period"));
    press(&mut rt, Key::Text("p".into()));
    assert_eq!(rt.state.time.value(), TimeValue::new(21, 25, 0));
    assert_eq!(rt.state.times.len(), 2);
    assert_eq!(rect(&rt, "when-period"), before);
    assert_frame(&rt, 28.);
}

#[test]
fn picker_opens_from_enter_or_space_and_restores_focus_on_cancel_and_commit() {
    let mut rt = mount(
        App {
            picker: true,
            ..App::default()
        },
        view,
    );
    let before = rect(&rt, "next");
    rt.update(|_, tx| tx.focus("due-picker", true));
    rt.frame(0.);
    press(&mut rt, Key::Enter);
    assert!(rt.state.date.is_picker_open());
    let today = DateValue::new(2024, 2, 28).unwrap();
    assert_eq!(focused(&rt), Some(day_key("due-calendar", today)));
    assert_eq!(rect(&rt, "next"), before);
    assert_frame(&rt, 28.);
    press(&mut rt, Key::Right);
    press(&mut rt, Key::Escape);
    assert_eq!(rt.state.date.value(), None);
    assert!(rt.state.changes.is_empty());
    assert_eq!(focused(&rt).as_deref(), Some("due-picker"));
    press(&mut rt, Key::Text(" ".into()));
    press(&mut rt, Key::Right);
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.changes, [DateValue::new(2024, 2, 29)]);
    assert_eq!(rt.state.commits.last(), Some(&rt.state.date.value()));
    assert!(!rt.state.date.is_picker_open());
    assert_eq!(focused(&rt).as_deref(), Some("due-picker"));
    assert_frame(&rt, 28.);
}

#[test]
fn disabled_fields_are_skipped_while_read_only_segments_still_receive_focus() {
    for disabled in [true, false] {
        let app = App {
            picker: true,
            disabled,
            read_only: !disabled,
            ..App::default()
        };
        let mut rt = mount(app, view);
        press(&mut rt, Key::Tab);
        let target = if disabled { "next" } else { "due-day" };
        assert_eq!(focused(&rt).as_deref(), Some(target));
        press(&mut rt, Key::Up);
        assert!(rt.state.date.value().is_none());
        assert!(has_state(&a11y(&rt, "due-picker"), "disabled"));
        assert_frame(&rt, 28.);
    }
}
