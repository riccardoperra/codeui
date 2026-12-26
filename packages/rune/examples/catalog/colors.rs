use super::Catalog;
use codeui_rune::{
    BODY, Theme,
    colors::{ColorChannel, ColorOutcome, ColorState, Hsva},
    rune::{Color, El, Span, col, el, row, text},
    tokens::*,
};

// Sample syntax colors, independent of the catalog's own chrome.
const PALETTE: [(&str, u32); 6] = [
    ("Lavender", 0xc4b5fd),
    ("Sky", 0x7dd3fc),
    ("Mint", 0x86efac),
    ("Lemon", 0xfde68a),
    ("Peach", 0xfdba74),
    ("Rose", 0xfda4af),
];

pub(super) struct State {
    keyword: ColorState,
    string: ColorState,
    rating: f32,
    preview: Option<f32>,
}

fn sample(rgb: u32) -> Hsva {
    Hsva::from_color(Color::srgb(rgb))
}

impl Default for State {
    fn default() -> Self {
        Self {
            keyword: ColorState::new(sample(PALETTE[0].1)),
            string: ColorState::new(sample(PALETTE[2].1)),
            rating: 3.5,
            preview: None,
        }
    }
}

fn keyword(s: &mut Catalog) -> &mut ColorState {
    &mut s.colors.keyword
}

fn adjust_keyword(s: &mut Catalog, value: Hsva, _: ColorOutcome) {
    keyword(s).set_value(value);
}

fn field(t: &Theme, label: &str, body: El) -> El {
    col()
        .gap(SPACE_2)
        .child(t.text(label).a11y_hidden())
        .child(body)
}

fn preview(s: &State, t: &Theme, overlays: &mut Vec<El>) -> El {
    let code = Theme::dark();
    let line = text(r#"let name = "Tide";"#)
        .key("syntax-preview")
        .font(BODY.mono())
        .color(code.text)
        .spans([
            Span::new(0, 3).color(s.keyword.value().to_color()),
            Span::new(11, 17).color(s.string.value().to_color()),
        ]);
    let picker = t
        .color_picker(
            "string-color",
            "String literals",
            &s.string,
            |app: &mut Catalog| &mut app.colors.string,
        )
        .build(overlays);
    t.card()
        .label("Syntax highlighting")
        .child(t.heading("Syntax highlighting"))
        .child(
            el().w_full()
                .fill(code.group)
                .radius(t.radius(RADIUS_MD))
                .padding(SPACE_4)
                .child(line),
        )
        .child(
            row()
                .w_full()
                .center_y()
                .gap(SPACE_2)
                .child(t.text("String literals").grow(1.))
                .child(picker),
        )
}

fn controls(s: &State, t: &Theme, width: f32) -> El {
    let value = s.keyword.value();
    let mut swatches = t.color_swatch_picker("keyword-presets", "Keyword presets", value);
    for (name, rgb) in PALETTE {
        swatches = swatches.swatch(name, sample(rgb));
    }
    let area = field(
        t,
        "Saturation and brightness",
        t.color_area("keyword-area", "Keyword saturation and brightness", value)
            .on_change(adjust_keyword)
            .build(),
    );
    let wheel = field(
        t,
        "Hue",
        t.color_wheel("keyword-wheel", "Keyword hue", value)
            .on_change(adjust_keyword)
            .build(),
    );
    let hex = field(
        t,
        "Hex",
        t.color_field("keyword-hex", "Keyword hex", &s.keyword, keyword)
            .build(),
    );
    let red = field(
        t,
        "Red channel",
        t.color_channel_field(
            "keyword-red",
            "Keyword red channel",
            ColorChannel::Red,
            &s.keyword,
            keyword,
        )
        .build(),
    );
    let (pickers, numbers) = if width >= 480. {
        (
            row()
                .w_full()
                .gap(SPACE_6)
                .child(area.w(0.).grow(1.).max_w(360.))
                .child(wheel.w_fit()),
            row()
                .w_full()
                .gap(SPACE_4)
                .child(hex.w(0.).grow(1.))
                .child(red.w(0.).grow(1.)),
        )
    } else {
        (
            col().w_full().gap(SPACE_4).child(area).child(wheel),
            col().w_full().gap(SPACE_4).child(hex).child(red),
        )
    };
    let opacity = t
        .color_slider(
            "keyword-opacity",
            "Keyword opacity",
            value,
            ColorChannel::Alpha,
        )
        .on_change(adjust_keyword)
        .build();
    t.card()
        .label("Keyword color")
        .child(
            row()
                .center_y()
                .gap(SPACE_2)
                .child(
                    t.color_swatch("keyword-current", "Current keyword color", value)
                        .build(),
                )
                .child(t.heading("Keyword color").grow(1.))
                .child(
                    t.button("keyword-reset", "Reset")
                        .on_press(|app: &mut Catalog| keyword(app).set_value(sample(PALETTE[0].1)))
                        .build(),
                ),
        )
        .child(field(
            t,
            "Presets",
            swatches.on_change(adjust_keyword).build(),
        ))
        .child(pickers)
        .child(field(t, "Opacity", opacity))
        .child(numbers)
}

pub(super) fn view(s: &Catalog, t: &Theme, width: f32, overlays: &mut Vec<El>) -> El {
    let s = &s.colors;
    let rating = t
        .rating("syntax-rating", "Theme rating", s.rating)
        .allow_half(true)
        .preview(s.preview, |app: &mut Catalog, preview| {
            app.colors.preview = preview
        })
        .on_change(|app: &mut Catalog, rating| app.colors.rating = rating)
        .build();
    let score = t
        .description(format!("{} / 5", s.preview.unwrap_or(s.rating)))
        .font(codeui_rune::META.features("'tnum' 1"))
        .a11y_hidden();
    col()
        .w(width)
        .gap(SPACE_4)
        .child(preview(s, t, overlays))
        .child(controls(s, t, width))
        .child(
            t.card()
                .label("Theme rating")
                .child(t.heading("Theme rating"))
                .child(row().center_y().gap(SPACE_4).child(rating).child(score)),
        )
}

#[cfg(test)]
mod tests {
    use crate::{
        Catalog, PAGES,
        support::{assert_frame, focused, press},
        view,
    };
    use codeui_rune::{
        rune::{Env, Key, Runtime},
        tokens::BREAKPOINT_MD,
    };

    #[test]
    fn edit_a_string_literal_from_the_catalog_and_restore_focus() {
        let page = PAGES.iter().position(|(id, _, _)| *id == "colors").unwrap();
        for (w, h) in [
            (1440., 900.),
            (1024., 768.),
            (800., 640.),
            (390., 844.),
            (360., 480.),
        ] {
            for dark in [true, false] {
                let app = Catalog {
                    page,
                    dark: Some(dark),
                    ..Catalog::default()
                };
                let hit = if w <= BREAKPOINT_MD { 40. } else { 28. };
                let mut rt = Runtime::new(app, view, (w, h), Env::new(dark, 1.));
                rt.enable_key_warnings();
                rt.set_tab_visits_controls(true);
                rt.frame(0.);
                assert_frame(&rt, hit);
                let initial = rt.state.colors.string.value();
                let trigger = rt.presented("string-color").unwrap().0;
                rt.click("string-color");
                // Measure final hit targets once the pointer Pop reaches full scale.
                rt.frame(f64::from(codeui_rune::tokens::MOTION_NORMAL));
                assert_eq!(focused(&rt).as_deref(), Some("string-color-area"));
                assert_eq!(trigger, rt.presented("string-color").unwrap().0);
                let [x, y, bw, bh] = rt.presented("string-color-content").unwrap().0;
                assert!(
                    x >= 0. && y >= 0. && x + bw <= w && y + bh <= h,
                    "panel {x} {y} {bw} {bh} in {w} {h}"
                );
                assert_frame(&rt, hit);
                press(&mut rt, Key::Left);
                assert_ne!(rt.state.colors.string.value(), initial);
                for _ in 0..3 {
                    press(&mut rt, Key::Tab);
                }
                assert_eq!(focused(&rt).as_deref(), Some("string-color-hex"));
                press(&mut rt, Key::Command('a'));
                press(&mut rt, Key::Text("#ffcc88".into()));
                press(&mut rt, Key::Enter);
                assert_eq!(rt.state.colors.string.value().hex_rgb(), "#ffcc88");
                assert_frame(&rt, hit);
                press(&mut rt, Key::Escape);
                assert!(!rt.state.colors.string.is_open());
                assert_eq!(focused(&rt).as_deref(), Some("string-color"));
                assert_frame(&rt, hit);
            }
        }
    }
}
