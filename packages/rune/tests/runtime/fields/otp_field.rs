use super::*;
use codeui_rune::rune::{Ime, InputMode, TextEdit};

#[derive(Default)]
struct App {
    code: TextEdit,
    complete: Vec<String>,
    changes: usize,
    disabled: bool,
    alpha: bool,
    read_only: bool,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let t = Theme::dark().with_density(Density::Touch);
    let mut field = t
        .otp_field("otp", "Verification code", &s.code, 6, |s: &mut App| {
            &mut s.code
        })
        .group_size(3)
        .required(true)
        .disabled(s.disabled)
        .read_only(s.read_only)
        .on_change(|s, _| s.changes += 1)
        .on_complete(|s, _| s.complete.push(s.code.text.clone()));
    if s.alpha {
        field = field.accepts(InputMode::Text, |c| c.is_alphanumeric());
    }
    root(form(&t, field.build()), [])
}

#[test]
fn single_tab_stop_ignores_noise_and_accepts_pasted_formatted_codes() {
    let mut rt = mount(App::default(), view);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("otp"));
    assert_eq!(a11y(&rt, "otp")["name"], "Verification code");
    press(&mut rt, Key::Text("x".into()));
    assert_eq!(rt.state.changes, 0);
    press(&mut rt, Key::Text("0".into()));
    rt.paste("012-345");
    rt.frame(0.);
    assert_eq!(rt.state.code.text, "012345");
    assert_eq!(rt.state.changes, 2);
    assert_eq!(rt.state.complete, ["012345"]);
    press(&mut rt, Key::Text("9".into()));
    assert_eq!(rt.state.code.text, "012345");
    assert_eq!(rt.state.complete.len(), 1);
    press(&mut rt, Key::Backspace);
    press(&mut rt, Key::Text("6".into()));
    assert_eq!(rt.state.complete, ["012345", "012346"]);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    assert_frame(&rt, 40.);
}

#[test]
fn slot_clicks_select_the_corresponding_character_even_across_a_separator() {
    let app = App {
        code: TextEdit::new("012345"),
        ..App::default()
    };
    let mut rt = mount(app, view);
    tap(&mut rt, "otp-slot-4");
    rt.frame(0.);
    assert_eq!(focused(&rt).as_deref(), Some("otp"));
    assert_eq!(rt.state.code.selected(), "4");
    press(&mut rt, Key::Text("7".into()));
    assert_eq!(rt.state.complete, ["012375"]);
    assert_frame(&rt, 40.);
}

#[test]
fn custom_filter_counts_characters_during_composition() {
    let mut rt = mount(
        App {
            alpha: true,
            ..App::default()
        },
        view,
    );
    press(&mut rt, Key::Tab);
    rt.ime(Ime::Preedit("東京".into(), None, Vec::new()));
    rt.frame(0.);
    assert!(rt.state.complete.is_empty());
    rt.ime(Ime::Commit("東京25AZ".into()));
    rt.frame(0.);
    assert_eq!(rt.state.complete, ["東京25AZ"]);
    assert_frame(&rt, 40.);
}

#[test]
fn disabled_and_read_only_codes_are_preserved() {
    for disabled in [true, false] {
        let app = App {
            code: TextEdit::new("123"),
            read_only: !disabled,
            disabled,
            ..App::default()
        };
        let mut rt = mount(app, view);
        press(&mut rt, Key::Tab);
        let target = if disabled { "next" } else { "otp" };
        assert_eq!(focused(&rt).as_deref(), Some(target));
        press(&mut rt, Key::Text("4".into()));
        assert_eq!(rt.state.code.text, "123");
        assert_eq!(rt.state.changes, 0);
        assert_frame(&rt, 40.);
    }
}
