use super::{
    inspect::{a11y, has_state, rect},
    support::{assert_frame, focused, press, tap},
};
use codeui_rune::{
    Density, Theme,
    colors::{ColorChannel, ColorFormat, ColorOutcome, ColorPlane, ColorState, Hsva, Swatch},
    root,
    rune::{
        Cx, El, Env, Key, KeyEvent, Mods, Orientation, Runtime,
        a11y::{Action, ActionData},
        col,
    },
};

mod editors;
mod palette;
mod tracks;

#[derive(Clone, Copy, Debug)]
enum Subject {
    Area(ColorPlane),
    Slider(ColorChannel, Orientation),
    Wheel,
    Hex,
    Numeric(ColorChannel),
    Picker,
    Sample(bool),
    Palette(bool),
    Stars(bool),
}

struct App {
    subject: Subject,
    theme: Theme,
    color: ColorState,
    outcomes: Vec<ColorOutcome>,
    openings: Vec<bool>,
    presses: usize,
    disabled: bool,
    read_only: bool,
    rating: f32,
    preview: Option<f32>,
}

fn color(app: &mut App) -> &mut ColorState {
    &mut app.color
}
fn changed(app: &mut App, value: Hsva, event: ColorOutcome) {
    app.color.set_value(value);
    app.outcomes.push(event);
}
fn edited(app: &mut App, value: Hsva, event: ColorOutcome) {
    assert_eq!(app.color.value(), value);
    app.outcomes.push(event);
}
fn rgb(code: &str) -> Hsva {
    Hsva::from_hex(code).unwrap()
}

fn view(app: &App, _: &mut Cx<App>) -> El {
    let t = app.theme;
    let value = app.color.value();
    let mut overlays = Vec::new();
    let component = match app.subject {
        Subject::Area(plane) => t
            .color_area("control", "Mix", value)
            .plane(plane)
            .disabled(app.disabled)
            .on_change(changed)
            .build(),
        Subject::Slider(channel, orientation) => t
            .color_slider("control", "Channel", value, channel)
            .orientation(orientation)
            .disabled(app.disabled)
            .on_change(changed)
            .build(),
        Subject::Wheel => t
            .color_wheel("control", "Hue", value)
            .disabled(app.disabled)
            .on_change(changed)
            .build(),
        Subject::Hex => t
            .color_field("control", "Hex input", &app.color, color)
            .read_only(app.read_only)
            .disabled(app.disabled)
            .on_change(edited)
            .build(),
        Subject::Numeric(channel) => t
            .color_channel_field("control", "Numeric", channel, &app.color, color)
            .read_only(app.read_only)
            .disabled(app.disabled)
            .on_change(edited)
            .build(),
        Subject::Picker => t
            .color_picker("control", "Ink", &app.color, color)
            .disabled(app.disabled)
            .on_change(edited)
            .on_open_change(|s, open| s.openings.push(open))
            .eyedropper(|s: &mut App| s.color.set_value(rgb("#ff0099")))
            .build(&mut overlays),
        Subject::Sample(interactive) => {
            let swatch = t
                .color_swatch("control", "Sample", value)
                .disabled(app.disabled);
            if interactive {
                swatch.on_press(|s: &mut App| s.presses += 1).build()
            } else {
                swatch.build()
            }
        }
        Subject::Palette(stack) => t
            .color_swatch_picker("control", "Palette", value)
            .stack(stack)
            .read_only(app.read_only)
            .disabled(app.disabled)
            .swatch("Red", rgb("#f00"))
            .item(Swatch::new("Unavailable", rgb("#00f")).disabled(true))
            .swatch("Green", rgb("#0f0"))
            .swatch("Translucent", rgb("#00ff0080"))
            .swatch("Black", rgb("#000"))
            .swatch("White", rgb("#fff"))
            .on_change(changed)
            .build()
            .w(104.),
        Subject::Stars(half) => t
            .rating("control", "Overall score", app.rating)
            .allow_half(half)
            .read_only(app.read_only)
            .disabled(app.disabled)
            .preview(app.preview, |s: &mut App, next| s.preview = next)
            .on_change(|s: &mut App, next| {
                s.rating = next;
                s.presses += 1;
            })
            .build(),
    };
    root(
        col()
            .padding(16.)
            .gap(16.)
            .w(340.)
            .child(component)
            .child(t.button("next", "Next").build()),
        overlays,
    )
}

fn mount(subject: Subject, value: Hsva) -> Runtime<App> {
    configured(subject, value, Theme::dark(), (390., 844.), false)
}

fn configured(
    subject: Subject,
    value: Hsva,
    theme: Theme,
    size: (f32, f32),
    disabled: bool,
) -> Runtime<App> {
    let app = App {
        subject,
        theme,
        color: ColorState::new(value),
        outcomes: Vec::new(),
        openings: Vec::new(),
        presses: 0,
        disabled,
        read_only: false,
        rating: 2.,
        preview: None,
    };
    let mut rt = Runtime::new(app, view, size, Env::new(true, 1.));
    rt.enable_key_warnings();
    rt.set_tab_visits_controls(true);
    rt.frame(0.);
    audit(&rt);
    rt
}

fn audit(rt: &Runtime<App>) {
    assert_frame(
        rt,
        if rt.state.theme.density == Density::Touch {
            40.
        } else {
            28.
        },
    );
}

fn numeric_value(rt: &mut Runtime<App>, key: &str, value: f64) {
    assert!(rt.accessibility_action(key, Action::SetValue, Some(ActionData::NumericValue(value))));
    rt.frame(0.);
}

fn near(a: f32, b: f32) {
    assert!((a - b).abs() < 0.001, "expected {b}, got {a}");
}

const COMPONENTS: [Subject; 9] = [
    Subject::Area(ColorPlane::SaturationBrightness),
    Subject::Slider(ColorChannel::Hue, Orientation::Horizontal),
    Subject::Wheel,
    Subject::Hex,
    Subject::Numeric(ColorChannel::Red),
    Subject::Picker,
    Subject::Sample(true),
    Subject::Palette(false),
    Subject::Stars(true),
];

#[test]
fn disabled_controls_skip_tab_and_ignore_press() {
    for subject in COMPONENTS {
        let mut rt = configured(subject, rgb("#ff000080"), Theme::dark(), (390., 844.), true);
        let id = match subject {
            Subject::Palette(_) => "control-item-0",
            Subject::Stars(_) => "control-1",
            _ => "control",
        };
        assert!(has_state(&a11y(&rt, id), "disabled"), "{subject:?}");
        press(&mut rt, Key::Tab);
        assert_eq!(focused(&rt).as_deref(), Some("next"), "{subject:?}");
        tap(&mut rt, id);
        rt.frame(0.);
        assert!(rt.state.outcomes.is_empty());
        assert_eq!(rt.state.presses, 0);
        assert!(!rt.state.color.is_open());
    }
}

#[test]
fn both_schemes_keep_hit_targets_and_labels_at_each_density() {
    for (density, size) in [
        (Density::Compact, (1024., 768.)),
        (Density::Comfortable, (1440., 900.)),
        (Density::Touch, (390., 844.)),
    ] {
        for theme in [Theme::dark(), Theme::light()] {
            for subject in COMPONENTS {
                let mut rt = configured(
                    subject,
                    rgb("#ff000080"),
                    theme.with_density(density),
                    size,
                    false,
                );
                press(&mut rt, Key::Tab);
                audit(&rt);
                assert!(focused(&rt).is_some());
                if matches!(subject, Subject::Picker) {
                    press(&mut rt, Key::Enter);
                    audit(&rt);
                }
            }
        }
    }
}
