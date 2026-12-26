use super::*;
use headless::{NumberField, NumberFieldState};

#[derive(Default)]
struct App {
    value: NumberFieldState,
    commits: Vec<Option<f64>>,
    disabled: bool,
    without_buttons: bool,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let t = Theme::dark();
    let number = NumberField::new(&s.value)
        .label("Opacity")
        .range(0.0..=1.0)
        .step(0.25)
        .decimals(2)
        .disabled(s.disabled)
        .on_edit(|s: &mut App| &mut s.value)
        .on_commit(|s: &mut App, v| s.commits.push(v));
    let input = if s.without_buttons {
        t.number_input("opacity", number)
    } else {
        t.number_field("opacity", number)
    };
    root(form(&t, input), [])
}

#[test]
fn steppers_use_the_keyboard_constraints_and_preserve_input_focus() {
    let mut rt = mount(
        App {
            value: NumberFieldState::new(Some(0.5)),
            ..App::default()
        },
        view,
    );
    assert_eq!(a11y(&rt, "opacity")["role"], "spin-button");
    assert_eq!(a11y(&rt, "opacity")["name"], "Opacity");
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Up);
    assert_eq!(rt.state.value.value(), Some(0.75));
    tap(&mut rt, "opacity-increment");
    rt.frame(0.);
    assert_eq!(rt.state.value.value(), Some(1.));
    assert!(has_state(&a11y(&rt, "opacity-increment"), "disabled"));
    assert_eq!(focused(&rt).as_deref(), Some("opacity"));
    tap(&mut rt, "opacity-decrement");
    rt.frame(0.);
    assert_eq!(rt.state.commits, [Some(0.75), Some(1.), Some(0.75)]);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    assert_frame(&rt, 28.);
}

#[test]
fn standalone_spinbutton_edits_and_commits_without_steppers() {
    let mut rt = mount(
        App {
            without_buttons: true,
            ..App::default()
        },
        view,
    );
    assert!(node(&rt.accessibility_json(), "opacity-increment").is_none());
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Text("0.5".into()));
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.commits, [Some(0.5)]);
    press(&mut rt, Key::Down);
    assert_eq!(rt.state.value.value(), Some(0.25));
    assert_frame(&rt, 28.);
}

#[test]
fn disabled_spinbutton_disables_both_stepper_actions() {
    let mut rt = mount(
        App {
            disabled: true,
            ..App::default()
        },
        view,
    );
    for key in ["opacity", "opacity-decrement", "opacity-increment"] {
        assert!(has_state(&a11y(&rt, key), "disabled"));
    }
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    assert_frame(&rt, 28.);
}

#[test]
fn assistive_numeric_edit_uses_the_same_range_and_commit_action() {
    use codeui_rune::rune::a11y::{Action, ActionData};
    let mut rt = mount(App::default(), view);
    assert!(rt.accessibility_action(
        "opacity",
        Action::SetValue,
        Some(ActionData::NumericValue(0.75))
    ));
    rt.frame(0.);
    assert_eq!(rt.state.value.value(), Some(0.75));
    assert_eq!(rt.state.commits, [Some(0.75)]);
    assert_frame(&rt, 28.);
}
