use super::inspect::{a11y, node, rect};
use super::support::{assert_frame, focused, press};
use codeui_rune::{
    Density, Theme,
    display::{avatar_hue, avatar_initials},
    icons, root,
};
use rune::{Env, Key, Orientation, Pixels, Runtime, SurfaceFit, col, row};

#[test]
fn web_compatible_identity_and_initials() {
    assert_eq!(avatar_hue("team-x"), 353);
    assert_eq!(avatar_hue("💻"), 33);
    assert_eq!(avatar_initials("  lara de   Åberg "), "LÅ");
    assert_eq!(avatar_initials("李"), "李");
    assert_eq!(avatar_initials(" 😃 Doe "), "😃D");
    assert_eq!(avatar_initials(" "), "");
}

#[test]
fn label_non_decorative_media_and_remove_decorative_media_from_the_tree() {
    for t in [Theme::light(), Theme::dark()] {
        let mut rt = Runtime::new(
            t,
            |t, _| {
                let p = Pixels::from_rgba(1, 1, vec![255; 4]);
                let main = t
                    .card()
                    .child(
                        row()
                            .gap(6.)
                            .child(
                                t.avatar("Ada Lovelace")
                                    .identifier("team-x")
                                    .build()
                                    .key("ada"),
                            )
                            .child(t.avatar("").build().key("none"))
                            .child(t.avatar("Grace").picture(&p).build().key("grace"))
                            .child(t.badge("Draft"))
                            .child(t.kbd("F1")),
                    )
                    .child(t.separator(Orientation::Horizontal, true).key("decoration"))
                    .child(t.svg_icon(&icons::SEARCH, 16., "Search").key("search"))
                    .child(t.svg_icon(&icons::CLOSE, 16., "").key("ornament"))
                    .child(
                        t.image(&p, "Picture", SurfaceFit::Fit)
                            .size(28., 28.)
                            .key("image"),
                    );
                root(main, [])
            },
            (380., 384.),
            Env::new(false, 1.),
        );
        rt.enable_key_warnings();
        rt.frame(0.);
        for (key, name) in [
            ("ada", "Ada Lovelace"),
            ("none", "Unassigned"),
            ("grace", "Grace"),
            ("search", "Search"),
            ("image", "Picture"),
        ] {
            assert_eq!(a11y(&rt, key)["name"], name);
        }
        let tree = rt.accessibility_json();
        for key in ["ornament", "decoration"] {
            assert!(node(&tree, key).is_none());
        }
        assert_frame(&rt, 28.);
    }
}

#[test]
fn links_and_settings_reflow_without_changing_activation_order() {
    for (width, density, target) in [
        (360., Density::Touch, 40.),
        (1024., Density::Comfortable, 28.),
    ] {
        let mut rt = Runtime::new(
            (width, density, 0u32),
            |&(width, density, _), _| {
                let t = Theme::light().with_density(density);
                let link = t
                    .link("docs", "Guide", "/guide")
                    .on_press(|s: &mut (f32, Density, u32)| s.2 += 1);
                root(
                    col().padding(12.).child(
                        t.settings_group("Text")
                            .child(t.settings_row(width, "Edit", "Choose the editor", link))
                            .child(t.settings_row(
                                width,
                                "Open",
                                "",
                                t.button("open", "Select").build(),
                            )),
                    ),
                    [],
                )
            },
            (width, 300.),
            Env::new(false, 1.),
        );
        rt.set_tab_visits_controls(true);
        rt.frame(0.);
        assert_eq!(a11y(&rt, "docs")["name"], "Guide");
        assert_eq!(a11y(&rt, "docs")["role"], "link");
        assert_eq!(rect(&rt, "docs")[0] < 100., width < 900.);
        press(&mut rt, Key::Tab);
        assert_eq!(focused(&rt).as_deref(), Some("docs"));
        press(&mut rt, Key::Enter);
        assert_eq!(rt.state.2, 1);
        press(&mut rt, Key::Tab);
        assert_eq!(focused(&rt).as_deref(), Some("open"));
        assert_frame(&rt, target);
    }
}
