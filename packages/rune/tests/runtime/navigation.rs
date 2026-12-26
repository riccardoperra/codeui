use super::inspect::{a11y, has_state, rect};
use super::support::{assert_frame, focused, press};
use codeui_rune::{
    Density, Theme,
    headless::MenuItem,
    navigation::{ContextMenuState, MenuSection, MenubarState, NavigationState},
    root,
};
use rune::{Cx, El, Env, Key, KeyEvent, Mods, Runtime, col};

#[derive(Default)]
struct App {
    bar: MenubarState,
    context: ContextMenuState,
    nav: NavigationState,
    actions: Vec<String>,
}

fn actions() -> [MenuItem; 3] {
    [
        MenuItem::new("open", "Open"),
        MenuItem::new("save", "Save").disabled(true),
        MenuItem::new("close", "Close"),
    ]
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let t = Theme::light();
    let mut overlays = vec![];
    let cmd = t
        .menubar("commands", "Commands")
        .section(MenuSection::new("file", "File", actions()))
        .section(MenuSection::new("offline", "Share", actions()).disabled(true))
        .section(MenuSection::new(
            "view",
            "View",
            [MenuItem::new("zoom", "Zoom")],
        ))
        .build(
            &s.bar,
            |s: &mut App| &mut s.bar,
            |s, section, id| s.actions.push(format!("{section}.{id}")),
            &mut overlays,
        );
    let context = t
        .context_menu(
            "actions",
            "More actions",
            t.button("file", "README.md")
                .on_press(|s: &mut App| s.actions.push("primary".into()))
                .build(),
        )
        .items(actions())
        .build(
            &s.context,
            |s: &mut App| &mut s.context,
            |s, id| s.actions.push(id.into()),
            &mut overlays,
        );
    let nav = t
        .navigation_menu("nav", "Links")
        .link(
            t.link("home", "Home", "/")
                .on_press(|s: &mut App| s.actions.push("home".into())),
            true,
        )
        .panel(
            "docs",
            "Guides",
            t.button("guide", "Open guide")
                .on_press(|s: &mut App| s.nav.close())
                .build(),
        )
        .build(&s.nav, |s: &mut App| &mut s.nav, &mut overlays);
    root(
        col()
            .padding(24.)
            .gap(12.)
            .child(cmd)
            .child(context)
            .child(nav),
        overlays,
    )
}

fn mount() -> Runtime<App> {
    let mut rt = Runtime::new(App::default(), view, (740., 500.), Env::new(false, 1.));
    rt.enable_key_warnings();
    rt.set_tab_visits_controls(true);
    rt.frame(0.);
    assert_frame(&rt, 28.);
    rt
}

#[test]
fn menubar_skips_disabled_sections_and_traverses_between_open_menus() {
    let mut rt = mount();
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("commands-item-file"));
    press(&mut rt, Key::Right);
    assert_eq!(focused(&rt).as_deref(), Some("commands-item-view"));
    press(&mut rt, Key::Home);
    press(&mut rt, Key::Down);
    assert_eq!(rt.state.bar.open_menu(), Some("file"));
    assert_eq!(
        focused(&rt).as_deref(),
        Some("commands-file-menu-item-open")
    );
    assert_frame(&rt, 28.);
    press(&mut rt, Key::Down);
    assert_eq!(
        focused(&rt).as_deref(),
        Some("commands-file-menu-item-close")
    );
    press(&mut rt, Key::Right);
    assert_eq!(rt.state.bar.open_menu(), Some("view"));
    assert_eq!(
        focused(&rt).as_deref(),
        Some("commands-view-menu-item-zoom")
    );
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.actions, ["view.zoom"]);
    assert_eq!(focused(&rt).as_deref(), Some("commands-item-view"));
    assert_eq!(rt.state.bar.open_menu(), None);
    press(&mut rt, Key::Left);
    press(&mut rt, Key::Up);
    assert_eq!(
        focused(&rt).as_deref(),
        Some("commands-file-menu-item-close")
    );
    press(&mut rt, Key::Escape);
    assert_eq!(focused(&rt).as_deref(), Some("commands-item-file"));
}

#[test]
fn context_key_and_shift_f10_do_not_activate_the_primary_action() {
    for event in [
        KeyEvent::from(Key::ContextMenu),
        KeyEvent {
            key: Key::Function(10),
            mods: Mods {
                shift: true,
                ..Mods::default()
            },
        },
    ] {
        let mut rt = mount();
        rt.update(|_, tx| tx.focus("file", true));
        rt.frame(0.);
        press(&mut rt, event);
        assert!(rt.state.context.is_open());
        assert_eq!(a11y(&rt, "actions-menu")["name"], "More actions");
        assert_eq!(focused(&rt).as_deref(), Some("actions-menu-item-open"));
        assert!(rt.state.actions.is_empty());
        assert_frame(&rt, 28.);
        press(&mut rt, Key::End);
        press(&mut rt, Key::Enter);
        assert_eq!(rt.state.actions, ["close"]);
        assert_eq!(focused(&rt).as_deref(), Some("file"));
        press(&mut rt, Key::Enter);
        assert_eq!(rt.state.actions, ["close", "primary"]);
    }
}

#[test]
fn secondary_click_anchors_at_pointer_and_escape_returns_focus() {
    let mut rt = mount();
    let (x, y) = rt.find("file").unwrap();
    rt.secondary_down(x, y);
    rt.secondary_up(x, y);
    rt.frame(0.);
    rt.frame(0.24);
    assert!(rt.state.context.is_open());
    let [left, top, ..] = rect(&rt, "actions-menu");
    assert!(
        (x - left).abs() <= 1. && (y - top).abs() <= 1.,
        "pointer {x} {y}, menu {left} {top}"
    );
    press(&mut rt, Key::Escape);
    assert!(!rt.state.context.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("file"));
}

#[test]
fn navigation_preserves_links_and_opens_on_down_arrow() {
    let mut rt = mount();
    assert_eq!(a11y(&rt, "home")["role"], "link");
    rt.update(|_, tx| tx.focus("nav-docs", true));
    rt.frame(0.);
    press(&mut rt, Key::Down);
    assert_eq!(rt.state.nav.open_panel(), Some("docs"));
    assert_eq!(focused(&rt).as_deref(), Some("guide"));
    assert_frame(&rt, 28.);
    press(&mut rt, Key::Escape);
    assert_eq!(focused(&rt).as_deref(), Some("nav-docs"));
    assert!(rt.state.nav.open_panel().is_none());
}

#[test]
fn breadcrumbs_and_page_buttons_have_unique_names_and_respect_bounds() {
    for (width, density, target) in [(360., Density::Touch, 40.), (660., Density::Compact, 28.)] {
        let mut rt = Runtime::new(
            (density, 1usize),
            |&(density, page), _| {
                let t = Theme::dark().with_density(density);
                let path = t.breadcrumbs(
                    "Current path",
                    [t.link("project", "Project", "/project")],
                    "Issues",
                );
                let pages = t
                    .pagination("pages", "Issue pages", page, 21)
                    .on_change(|s: &mut (Density, usize), i| s.1 = i);
                root(col().padding(12.).gap(8.).child(path).child(pages), [])
            },
            (width, 228.),
            Env::new(true, 1.),
        );
        rt.enable_key_warnings();
        rt.set_tab_visits_controls(true);
        rt.frame(0.);
        assert_frame(&rt, target);
        assert!(has_state(&a11y(&rt, "pages-prev"), "disabled"));
        assert_eq!(a11y(&rt, "pages-1")["name"], "Page 1 of 21");
        rt.click("pages-next");
        rt.frame(0.);
        assert_eq!(rt.state.1, 2);
        rt.update(|s, _| s.1 = 21);
        rt.frame(0.);
        assert!(has_state(&a11y(&rt, "pages-next"), "disabled"));
        assert_frame(&rt, target);
    }
}
