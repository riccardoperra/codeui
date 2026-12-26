use super::*;
use codeui_rune::rune::{KeyEvent, Mods, SecretInput, TextEdit};

#[derive(Default)]
struct App {
    notes: TextEdit,
    password: SecretInput,
    disabled: bool,
    changes: usize,
    submissions: usize,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let t = Theme::dark();
    let notes = t
        .text_area("notes", "Notes", &s.notes)
        .disabled(s.disabled)
        .on_edit(|s: &mut App| &mut s.notes)
        .on_submit(|s: &mut App, _| s.submissions += 1)
        .build();
    let password = t
        .password_input("secret", "Password", &s.password, |s: &mut App| {
            &mut s.password
        })
        .required(true)
        .disabled(s.disabled)
        .on_change(|s, _| s.changes += 1)
        .on_submit(|s, _| s.submissions += 1)
        .build();
    root(form(&t, col().gap(12.).child(notes).child(password)), [])
}

#[test]
fn return_inserts_newlines_primary_return_submits_and_tab_leaves_the_area() {
    let mut rt = mount(App::default(), view);
    let initial = rect(&rt, "secret");
    let viewport = rect(&rt, "notes-scroll");
    assert_eq!(a11y(&rt, "notes")["name"], "Notes");
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Text("one".into()));
    press(&mut rt, Key::Enter);
    rt.paste("two\nthree\nfour");
    rt.frame(0.);
    assert_eq!(rt.state.notes.text, "one\ntwo\nthree\nfour");
    assert_eq!(rt.state.submissions, 0);
    assert_eq!(rect(&rt, "notes-scroll"), viewport);
    assert!(rect(&rt, "notes")[3] > viewport[3]);
    press(
        &mut rt,
        KeyEvent {
            key: Key::Enter,
            mods: Mods::CMD,
        },
    );
    assert_eq!(rt.state.submissions, 1);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("secret"));
    assert_eq!(rect(&rt, "secret"), initial);
    assert_frame(&rt, 28.);
}

#[test]
fn secret_stays_redacted_even_while_visually_revealed() {
    let mut rt = mount(App::default(), view);
    rt.update(|_, tx| tx.focus("secret", true));
    rt.frame(0.);
    press(&mut rt, Key::Text("sample".into()));
    assert_eq!(rt.state.password.len(), 6);
    assert_eq!(rt.state.changes, 1);
    assert!(!rt.state.password.is_revealed());
    assert_eq!(a11y(&rt, "secret-visibility")["name"], "Show password");
    assert!(!rt.accessibility_json().to_string().contains("sample"));
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.submissions, 1);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("secret-visibility"));
    press(&mut rt, Key::Enter);
    assert!(rt.state.password.is_revealed());
    assert!(!rt.accessibility_json().to_string().contains("sample"));
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    assert!(!rt.state.password.is_revealed());
    assert_eq!(rt.state.password.len(), 6);
    assert_frame(&rt, 28.);
}

#[test]
fn disabled_editors_and_visibility_button_are_all_skipped() {
    let mut rt = mount(
        App {
            disabled: true,
            ..App::default()
        },
        view,
    );
    for key in ["notes", "secret", "secret-visibility"] {
        assert!(has_state(&a11y(&rt, key), "disabled"));
    }
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    assert_frame(&rt, 28.);
}
