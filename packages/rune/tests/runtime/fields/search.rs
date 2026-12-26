use super::*;
use codeui_rune::collections::Combobox;
use headless::{ComboboxOption, ComboboxState, combobox_option_key};

#[derive(Default)]
struct App {
    search: ComboboxState,
    query: String,
    selection: Option<String>,
    disabled: bool,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let t = Theme::light();
    let mut overlays = vec![];
    // The result is a synonym. A second substring filter would discard it.
    let results = match s.query.as_str() {
        "car" => vec![ComboboxOption::new("one", "Automobile")],
        _ => vec![],
    };
    let search = Combobox::new(
        "lookup",
        "Find a vehicle",
        &s.search,
        results,
        |s: &mut App| &mut s.search,
    )
    .disabled(s.disabled)
    .empty_content(
        t.description("No matching vehicles")
            .key("no-results")
            .role("status"),
    )
    .on_search_change(|s, query, _| s.query = query.to_string())
    .on_choose(|s, id, _| s.selection = Some(id.to_string()));
    root(form(&t, t.search(search, &mut overlays)), overlays)
}

#[test]
fn results_come_from_the_app_and_keyboard_selection_preserves_the_query() {
    let mut rt = mount(App::default(), view);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("lookup-trigger"));
    press(&mut rt, Key::Text("ca".into()));
    assert_eq!(rt.state.query, "ca");
    assert!(node(&rt.accessibility_json(), "no-results").is_some());
    press(&mut rt, Key::Text("r".into()));
    let option = combobox_option_key("lookup", "one");
    assert_eq!(a11y(&rt, &option)["name"], "Automobile");
    assert_frame(&rt, 28.);
    press(&mut rt, Key::Down);
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.selection.as_deref(), Some("one"));
    assert_eq!(rt.state.search.search().text, "car");
    assert!(!rt.state.search.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("lookup-trigger"));
    assert_frame(&rt, 28.);
}

#[test]
fn disabled_search_cannot_request_suggestions() {
    let mut rt = mount(
        App {
            disabled: true,
            ..App::default()
        },
        view,
    );
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    assert_eq!(a11y(&rt, "lookup-trigger")["name"], "Find a vehicle");
    assert!(has_state(&a11y(&rt, "lookup-trigger"), "disabled"));
    assert_frame(&rt, 28.);
}
