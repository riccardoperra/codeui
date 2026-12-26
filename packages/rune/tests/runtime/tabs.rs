use super::support::{focused, press};
use codeui_rune::{
    Density, Theme,
    headless::TabItem,
    rune::{
        Cx, El, Env, Key, Runtime,
        rune_json::{Value, json},
        text,
    },
};

#[derive(Default)]
struct App {
    selected: usize,
}

fn theme() -> Theme {
    Theme::dark().with_density(Density::Compact)
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let tabs = theme()
        .tabs("workspace", "Workspace views")
        .selected(s.selected)
        .tab(TabItem::new("editor", "Editor").panel(text("Editor body")))
        .tab(
            TabItem::new("terminal", "Terminal")
                .disabled(true)
                .panel(text("Terminal body")),
        )
        .tab(TabItem::new("output", "Output").panel(text("Output body")))
        .on_select(|s: &mut App, i, _| s.selected = i)
        .build();
    codeui_rune::root(tabs, [])
}

fn mounted() -> Runtime<App> {
    let mut rt = Runtime::new(App::default(), view, (480., 200.), Env::new(false, 1.));
    rt.enable_key_warnings();
    rt.frame(0.);
    rt
}

fn node(tree: &Value, key: &str) -> Option<Value> {
    if tree["key"] == key {
        return Some(tree.clone());
    }
    tree["children"]
        .as_array()?
        .iter()
        .find_map(|child| node(child, key))
}

fn has_state(node: &Value, state: &str) -> bool {
    node["states"]
        .as_array()
        .is_some_and(|states| states.iter().any(|s| s == state))
}

fn assert_selected(rt: &Runtime<App>, index: usize, label: &str) {
    super::support::assert_frame(rt, 28.);
    let tree = rt.accessibility_json();
    let panel = format!("workspace-panel-{index}");
    for i in 0..3 {
        let tab = node(&tree, &format!("workspace-tab-{i}")).expect("mounted tab");
        assert_eq!(has_state(&tab, "selected"), i == index);
        let controls = (i == index).then(|| json!([&panel]));
        assert_eq!(tab.get("controls").cloned(), controls);
    }
    let body = node(&tree, &panel).expect("selected panel is mounted");
    assert_eq!(body["role"], "tab-panel");
    assert_eq!(body["name"], label);
    let mounted = (0..3)
        .filter(|i| node(&tree, &format!("workspace-panel-{i}")).is_some())
        .count();
    assert_eq!(mounted, 1);
}

#[test]
fn names_the_tablist_and_marks_the_disabled_tab() {
    let rt = mounted();
    let tree = rt.accessibility_json();
    let list = node(&tree, "workspace-tablist").unwrap();
    assert_eq!(list["name"], "Workspace views");
    assert_eq!(list["orientation"], "horizontal");
    let tab = node(&tree, "workspace-tab-0").unwrap();
    assert_eq!(tab["name"], "Editor");
    assert_eq!(tab["bounds"][3], json!(theme().control_height()));
    assert!(has_state(
        &node(&tree, "workspace-tab-1").unwrap(),
        "disabled"
    ));
    assert_selected(&rt, 0, "Editor");
}

#[test]
fn arrow_keys_rove_past_the_disabled_tab_and_select() {
    let mut rt = mounted();
    rt.update(|_, tx| tx.focus("workspace-tab-0", true));
    rt.frame(0.);

    press(&mut rt, Key::Right);
    assert_eq!(rt.state.selected, 2);
    assert_eq!(focused(&rt).as_deref(), Some("workspace-tab-2"));
    assert_selected(&rt, 2, "Output");

    press(&mut rt, Key::Right);
    assert_eq!(rt.state.selected, 0, "wraps to the first tab");
    press(&mut rt, Key::Left);
    assert_eq!(rt.state.selected, 2);
    press(&mut rt, Key::Home);
    assert_eq!(rt.state.selected, 0);
    press(&mut rt, Key::End);
    assert_eq!(rt.state.selected, 2);
    assert_eq!(focused(&rt).as_deref(), Some("workspace-tab-2"));

    press(&mut rt, Key::Down);
    assert_eq!(rt.state.selected, 2, "cross-axis arrows do nothing");
}

#[test]
fn pointer_selects_enabled_tabs_only() {
    let mut rt = mounted();
    rt.click("workspace-tab-1");
    rt.frame(0.);
    assert_eq!(rt.state.selected, 0);
    rt.click("workspace-tab-2");
    rt.frame(0.);
    assert_eq!(rt.state.selected, 2);
    assert_selected(&rt, 2, "Output");
}

#[test]
fn only_the_underline_travels_and_only_for_pointer_selection() {
    for reduced in [false, true] {
        let mut rt = mounted();
        rt.set_system_reduced_motion(reduced);
        rt.frame(0.);
        let start = rt.presented("indicator").unwrap().0;
        let editor = rt.presented("workspace-tab-0").unwrap().0;
        let output = rt.presented("workspace-tab-2").unwrap().0;
        assert_eq!(start[2], editor[2]);
        assert_eq!(start[1] + start[3], editor[1] + editor[3]);
        rt.click("workspace-tab-2");
        rt.frame(0.);
        assert_eq!(rt.presented("workspace-panel-2").unwrap().1, 1.);
        assert!(rt.presented("workspace-panel-0").is_none());
        let x = rt.presented("indicator").unwrap().0[0];
        if reduced {
            assert_eq!(x, output[0]);
        } else {
            assert!(start[0] < x && x < output[0]);
        }
        assert_eq!(rt.presented("workspace-tab-0").unwrap().0, editor);
        assert_eq!(rt.presented("workspace-tab-2").unwrap().0, output);
        rt.frame(f64::from(codeui_rune::tokens::MOTION_NORMAL));
        assert_eq!(rt.presented("indicator").unwrap().0[0], output[0]);
        press(&mut rt, Key::Home);
        assert_eq!(rt.presented("indicator").unwrap().0, start);
    }
}
