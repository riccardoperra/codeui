use codeui_rune::{Density, Scheme, Theme, tokens::*};
use rune::Color;

fn contrast(a: Color, b: Color) -> f32 {
    let luminance = |c: Color| 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    let (a, b) = (luminance(a), luminance(b));
    (a.max(b) + 0.05) / (a.min(b) + 0.05)
}

#[test]
fn shared_inkstone_roles_and_geometry() {
    assert_eq!(Theme::dark().page, Color::srgb(0x1c1c1c));
    assert_eq!(Theme::light().island, Color::srgb(0xf1f1f1));
    assert_eq!(Theme::dark().island_edge.a, 0.0);
    let dark = Theme::new(Scheme::ObsidianDark);
    assert_eq!(dark.page, Color::BLACK);
    assert_eq!(dark.island_edge, Color::srgb(0x202020));
    assert_eq!(dark.text, Color::srgb(0xececec));
    assert_eq!(dark.muted, Color::srgb(0xaaaaaa));
    assert_eq!(dark.hint, Color::srgb(0x9b9b9b));
    let light = Theme::new(Scheme::ObsidianLight);
    assert_eq!(light.page, Color::srgb(0xececec));
    assert_eq!(light.island, Color::srgb(0xfafafa));
    assert_eq!(light.text, Color::srgb(0x1c1c1c));
    assert_eq!(light.muted, Color::srgb(0x535353));
    assert_eq!(light.hint, Color::srgb(0x666666));
    assert_eq!(Theme::new(Scheme::IrisLight).radius(RADIUS_MD), 10.5);
    assert_eq!(Theme::new(Scheme::OpalDark).brand, Color::srgb(0x6b60e0));
    assert_eq!(
        Theme::new(Scheme::IrisLight).brand_hover,
        Color::srgb(0x6f54c8)
    );
    assert_eq!(
        Theme::new(Scheme::OpalDark).brand_active,
        Color::srgb(0x483f9e)
    );
    let heights =
        |density: Density| [HEIGHT_XS, HEIGHT_SM, HEIGHT_MD, HEIGHT_LG].map(|h| density.height(h));
    assert_eq!(heights(Density::Compact), [24., 32., 38., 46.]);
    assert_eq!(heights(Density::Comfortable), [28., 36., 44., 52.]);
    assert_eq!(heights(Density::Touch), [32., 40., 50., 58.]);
}

#[test]
fn contrast_across_inkstone_schemes() {
    for scheme in [
        Scheme::InkstoneLight,
        Scheme::InkstoneDark,
        Scheme::IrisLight,
        Scheme::IrisDark,
        Scheme::OpalLight,
        Scheme::OpalDark,
        Scheme::ObsidianLight,
        Scheme::ObsidianDark,
    ] {
        let t = Theme::new(scheme);
        for control in [t.field, t.neutral] {
            assert!(
                contrast(control, t.dialog) >= 1.05,
                "{scheme:?} dialog control"
            );
        }
        for surface in [t.page, t.island, t.field, t.group, t.dialog] {
            assert!(contrast(t.text, surface) >= 4.5, "{scheme:?} text");
            assert!(contrast(t.muted, surface) >= 4.5, "{scheme:?} muted");
            assert!(contrast(t.hint, surface) >= 4.5, "{scheme:?} hint");
            assert!(contrast(t.focus, surface) >= 3.0, "{scheme:?} focus");
        }
        for surface in [t.page, t.island, t.field, t.on_brand] {
            assert!(contrast(t.track, surface) >= 3.0, "{scheme:?} switch track");
        }
        for fill in [t.brand, t.brand_hover, t.brand_active] {
            assert!(
                contrast(t.on_brand, fill) >= 4.5,
                "{scheme:?} primary label"
            );
        }
    }
}

#[test]
fn color_interpolation_preserves_transparency_and_uses_target_geometry() {
    let light = Theme::light();
    let dark = Theme::dark().with_density(Density::Touch);
    assert_eq!(light.mix_colors(&dark, 0.).page, light.page);
    assert_eq!(light.mix_colors(&dark, 1.).text, dark.text);
    let mid = light.mix_colors(&dark, 0.5);
    assert_eq!(mid.density, Density::Touch);
    assert_eq!(mid.control_height(), dark.control_height());
    assert_eq!(
        mid.island_edge,
        light.island_edge.alpha(light.island_edge.a * 0.5)
    );
}
