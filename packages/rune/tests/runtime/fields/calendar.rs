use super::*;
use headless::{DatePicker, DatePickerState, DateRange, DateValue, day_key};

fn april(day: u8) -> DateValue {
    DateValue::new(2026, 4, day).unwrap()
}

struct App {
    theme: Theme,
    grid: DatePickerState,
    selection: Option<DateRange>,
    disabled: bool,
    months: usize,
}

impl Default for App {
    fn default() -> Self {
        Self {
            theme: Theme::dark(),
            grid: DatePickerState::new(Some(april(14))),
            selection: None,
            disabled: false,
            months: 1,
        }
    }
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let grid = DatePicker::new(&s.grid)
        .key("travel")
        .label("Travel dates")
        .months(s.months)
        .today(april(14))
        .disabled(s.disabled)
        .is_disabled(|day| day == april(15))
        .on_edit(|s: &mut App| &mut s.grid)
        .on_select_range(|s: &mut App, range| s.selection = Some(range));
    root(form(&s.theme, s.theme.calendar(grid)), [])
}

#[test]
fn grid_has_one_day_tab_stop_and_cannot_select_an_unavailable_date() {
    let mut rt = mount(App::default(), view);
    assert_eq!(a11y(&rt, "travel-grid")["name"], "Travel dates");
    assert_eq!(a11y(&rt, "travel-wd-0")["name"], "Sunday");
    assert!(has_state(
        &a11y(&rt, &day_key("travel", april(15))),
        "disabled"
    ));
    let initial = rect(&rt, "next");
    rt.update(|_, tx| tx.focus(day_key("travel", april(14)), true));
    rt.frame(0.);
    press(&mut rt, Key::Right);
    assert_eq!(rt.state.grid.focused(), april(15));
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.grid.selected(), Some(april(14)));
    press(&mut rt, Key::Right);
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(rt.state.grid.selected(), Some(april(16)));
    press(&mut rt, Key::PageDown);
    assert_eq!(rt.state.grid.month(), 5);
    assert_eq!(rect(&rt, "next"), initial);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    assert_frame(&rt, 28.);
}

#[test]
fn range_can_be_cancelled_then_completed_in_another_month() {
    let app = App {
        grid: DatePickerState::with_range_focus(None, april(29)),
        months: 2,
        ..App::default()
    };
    let mut rt = Runtime::new(app, view, (1024., 768.), Env::new(true, 1.));
    rt.enable_key_warnings();
    rt.frame(0.);
    tap(&mut rt, &day_key("travel", april(29)));
    rt.frame(0.);
    assert_eq!(rt.state.grid.range_anchor(), Some(april(29)));
    press(&mut rt, Key::Escape);
    assert_eq!(rt.state.grid.range_anchor(), None);
    assert_eq!(rt.state.selection, None);
    press(&mut rt, Key::Enter);
    press(&mut rt, Key::Right);
    press(&mut rt, Key::Right);
    press(&mut rt, Key::Enter);
    let may = DateValue::new(2026, 5, 1).unwrap();
    assert_eq!(rt.state.selection, Some(DateRange::new(april(29), may)));
    assert_eq!(rt.state.grid.selected_range(), rt.state.selection);
    assert_frame(&rt, 28.);
}

#[test]
fn calendar_sizing_and_disabled_tab_order_across_schemes() {
    for (dark, theme) in [(true, Theme::dark()), (false, Theme::light())] {
        for (size, density) in [
            ((1440., 900.), Density::Comfortable),
            ((1024., 768.), Density::Compact),
            ((390., 844.), Density::Touch),
        ] {
            let theme = theme.with_density(density);
            let app = App {
                theme,
                disabled: true,
                ..App::default()
            };
            let mut rt = Runtime::new(app, view, size, Env::new(dark, 1.));
            rt.enable_key_warnings();
            rt.frame(0.);
            let [_, _, w, h] = rect(&rt, &day_key("travel", april(14)));
            assert_eq!((w, h), (theme.control_height(), theme.control_height()));
            press(&mut rt, Key::Tab);
            assert_eq!(focused(&rt).as_deref(), Some("next"));
            assert_frame(&rt, if density == Density::Touch { 40. } else { 28. });
        }
    }
}
