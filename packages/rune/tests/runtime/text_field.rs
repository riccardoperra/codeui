use super::{
    inspect::{a11y, has_state, rect},
    support::{assert_frame, focused, press},
};
use codeui_rune::{
    Density, Theme, root,
    rune::{Cx, El, Env, Ime, Key, Runtime, TextEdit, col},
};

#[derive(Default)]
struct App {
    name: TextEdit,
    submissions: Vec<String>,
    disabled: bool,
    density: Density,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let theme = Theme::dark().with_density(s.density);
    let name = theme
        .text_field("title", "Document title", &s.name)
        .placeholder("Untitled", theme.muted)
        .disabled(s.disabled)
        .on_edit(|s: &mut App| &mut s.name)
        .on_submit(|s: &mut App, _| s.submissions.push(s.name.text.clone()))
        .build();
    root(
        col()
            .padding(16.)
            .gap(12.)
            .child(name)
            .child(theme.button("next", "Next").build()),
        [],
    )
}

fn mount(state: App) -> Runtime<App> {
    let mut rt = Runtime::new(state, view, (360., 160.), Env::new(true, 1.));
    rt.enable_key_warnings();
    rt.frame(0.);
    rt
}

#[test]
fn composition_commits_once_without_submitting_or_moving_the_field() {
    let mut rt = mount(App::default());
    let initial = rect(&rt, "title");
    assert_eq!(a11y(&rt, "title")["name"], "Document title");
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("title"));
    press(&mut rt, Key::Text("Draft ".into()));
    rt.ime(Ime::Preedit("東京".into(), None, Vec::new()));
    rt.frame(0.);
    press(&mut rt, Key::Enter);
    assert!(rt.state.submissions.is_empty());
    rt.ime(Ime::Commit("東京".into()));
    rt.frame(0.);
    assert_eq!(rt.state.name.text, "Draft 東京");
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.submissions, ["Draft 東京"]);
    assert_eq!(rt.presented("title").unwrap(), (initial, 1.));
    assert_frame(&rt, 28.);
}

#[test]
fn disabled_field_keeps_its_label_and_is_skipped_in_tab_order_at_every_density() {
    for density in [Density::Compact, Density::Comfortable, Density::Touch] {
        let mut rt = mount(App {
            disabled: true,
            density,
            ..Default::default()
        });
        let field = a11y(&rt, "title");
        assert_eq!(field["name"], "Document title");
        assert!(has_state(&field, "disabled"));
        assert_eq!(
            rect(&rt, "title")[3],
            Theme::dark().with_density(density).control_height()
        );
        press(&mut rt, Key::Tab);
        assert_eq!(focused(&rt).as_deref(), Some("next"));
        assert_frame(&rt, if density == Density::Touch { 40. } else { 28. });
    }
}
