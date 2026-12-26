use super::{
    Catalog, PAGES,
    support::{assert_frame, focused, press, tap},
    view,
};
use rune::{Env, Key, KeyEvent, Mods, Runtime};

fn mount(page: usize, width: f32, height: f32, dark: bool) -> Runtime<Catalog> {
    let state = Catalog {
        page,
        dark: Some(dark),
        ..Default::default()
    };
    let mut rt = Runtime::new(state, view, (width, height), Env::new(dark, 1.));
    rt.poll = Some(Catalog::poll);
    rt.on_key = Some(Catalog::shortcuts);
    rt.enable_key_warnings();
    rt.set_tab_visits_controls(true);
    rt.frame(0.);
    rt
}

#[test]
fn all_pages_fit_and_keep_named_targets() {
    for (i, &(id, _, _)) in PAGES.iter().enumerate() {
        for (w, h) in [
            (1440., 900.),
            (1100., 812.),
            (1024., 768.),
            (800., 640.),
            (769., 480.),
            (390., 844.),
            (360., 480.),
        ] {
            for dark in [false, true] {
                eprintln!("{id} {w} {h} dark={dark}");
                let rt = mount(i, w, h, dark);
                assert_frame(&rt, if w <= 768. { 40. } else { 28. });
            }
        }
    }
}

#[test]
fn navigate_by_keyboard_and_switch_theme() {
    let mut rt = mount(0, 1100., 812., false);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("search"));
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("theme"));
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.dark, Some(true));
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Down);
    assert_eq!(rt.state.page, 1);
    press(&mut rt, Key::End);
    assert_eq!(rt.state.page, PAGES.len() - 1);
}

#[test]
fn narrow_navigation_uses_the_same_examples() {
    let mut rt = mount(0, 360., 480., false);
    tap(&mut rt, "pages");
    rt.frame(0.);
    rt.frame(0.25);
    assert!(rt.state.menu);
    tap(&mut rt, "pages-menu-content-item-colors");
    rt.frame(0.);
    assert_eq!(rt.state.page, 2);
    assert!(!rt.state.menu);
}

#[test]
fn command_palette_finds_every_group_by_component_name() {
    for width in [360., 1100.] {
        let mut rt = mount(0, width, 560., false);
        for (name, page) in [
            ("spinner", "insights"),
            ("drawer", "surfaces"),
            ("text area", "fields"),
            ("menubar", "project"),
            ("color wheel", "colors"),
            ("table", "collections"),
            ("resizable", "workspace"),
            ("dropdown-menu", "actions"),
            ("date-picker", "fields"),
        ] {
            rt.click("search");
            rt.frame(0.);
            assert_eq!(focused(&rt).as_deref(), Some("commands-search"));
            press(&mut rt, Key::Text(name.into()));
            assert_frame(&rt, if width == 360. { 40. } else { 28. });
            press(&mut rt, Key::Enter);
            assert_eq!(PAGES[rt.state.page].0, page, "query {name}");
            assert_eq!(focused(&rt).as_deref(), Some("search"));
        }
    }
}

#[test]
fn all_catalog_ids_have_real_scenes() {
    for &(id, page, _) in super::index::COMPONENTS {
        assert!(PAGES.iter().any(|p| p.0 == page), "missing {page} for {id}");
    }
}

#[test]
fn every_modal_and_popover_returns_focus_to_its_opener() {
    for (width, height) in [(1100., 812.), (360., 844.)] {
        let mut rt = mount(3, width, height, false);
        for (trigger, first) in [
            ("preview", "access-done"),
            ("help-button", "access-done"),
            ("preferences", "mute"),
            ("drawer", "close-drawer"),
            ("sheet", "summary-sheet-drag"),
            ("clear-notices", "cancel"),
        ] {
            rt.click(trigger);
            rt.frame(0.);
            rt.frame(0.4);
            assert_eq!(focused(&rt).as_deref(), Some(first), "{trigger} at {width}");
            assert_frame(&rt, if width == 360. { 40. } else { 28. });
            press(&mut rt, Key::Escape);
            assert_eq!(
                focused(&rt).as_deref(),
                Some(trigger),
                "{trigger} at {width}"
            );
            rt.frame(0.4);
        }
    }
}

#[test]
fn the_catalog_can_find_every_public_subpath_and_reveal_its_example() {
    use codeui_rune::headless::filter_combobox_options;
    for (width, height) in [(360., 480.), (1024., 768.)] {
        let mut rt = mount(0, width, height, true);
        for &(id, page, target) in super::index::COMPONENTS {
            eprintln!("checking {id} -> {page} / {target}");
            for query in [id.to_owned(), id.replace('-', " ")] {
                let options = Catalog::suggestions(&query);
                let matches = filter_combobox_options(&options, &query);
                assert_eq!(
                    matches.first().map(|&i| options[i].id.as_str()),
                    Some(id),
                    "{query}"
                );
            }
            rt.click("search");
            rt.frame(0.);
            press(&mut rt, Key::Text(id.into()));
            press(&mut rt, Key::Enter);
            rt.frame(0.35);
            assert_eq!(PAGES[rt.state.page].0, page, "wrong destination for {id}");
            let [_, y, _, h] = rt
                .presented(target)
                .unwrap_or_else(|| panic!("missing {target} for {id}"))
                .0;
            assert!(
                y < height - 13. && y + h > 67.,
                "{id} not visible at {y} + {h}"
            );
            assert_frame(&rt, if width <= 768. { 40. } else { 28. });
        }
    }
}

fn shortcut() -> KeyEvent {
    KeyEvent {
        key: Key::Command('k'),
        mods: Mods::CMD,
    }
}

#[test]
fn canceling_a_shortcut_returns_to_the_focused_editor() {
    let mut rt = mount(4, 1100., 812., false);
    rt.click("document");
    rt.frame(0.);
    assert_eq!(focused(&rt).as_deref(), Some("document"));
    press(&mut rt, shortcut());
    assert_eq!(focused(&rt).as_deref(), Some("commands-search"));
    press(&mut rt, Key::Escape);
    assert_eq!(focused(&rt).as_deref(), Some("document"));
    press(&mut rt, shortcut());
    press(&mut rt, Key::Text("date-picker".into()));
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.page, 0);
    assert_eq!(focused(&rt).as_deref(), Some("search"));
}

#[test]
fn a_global_shortcut_does_not_replace_a_modal_or_orphan_its_focus() {
    for (trigger, first) in [
        ("drawer", "close-drawer"),
        ("help-button", "access-done"),
        ("clear-notices", "cancel"),
    ] {
        let mut rt = mount(3, 1100., 812., false);
        rt.click(trigger);
        rt.frame(0.);
        rt.frame(0.35);
        press(&mut rt, shortcut());
        assert_eq!(focused(&rt).as_deref(), Some(first), "{trigger}");
        assert!(!rt.state.commands.is_open());
        press(&mut rt, Key::Escape);
        assert_eq!(focused(&rt).as_deref(), Some(trigger));
    }
}
