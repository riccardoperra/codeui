use codeui_rune::{
    Density, Theme,
    rune::{
        Color, Cx, El, Env, Key, KeyEvent, PaintCommand, Runtime,
        a11y::Action,
        col,
        rune_json::{Value, json},
    },
};

const NAME: &str = "Preview padding";

struct Gallery {
    padding: f32,
    disabled: bool,
    density: Density,
    commits: Vec<f32>,
}

fn theme(s: &Gallery) -> Theme {
    Theme::light().with_density(s.density)
}

fn view(s: &Gallery, _: &mut Cx<Gallery>) -> El {
    let slider = theme(s)
        .slider("padding", NAME, s.padding, 16.0..=64.0)
        .disabled(s.disabled)
        .step(4.)
        .value_text(format!("{} px", s.padding))
        .on_change(|s: &mut Gallery, value, done| {
            s.padding = value;
            if done {
                s.commits.push(value);
            }
        })
        .build();
    col().padding(16.).child(slider)
}

fn mount(padding: f32, disabled: bool, density: Density) -> Runtime<Gallery> {
    let app = Gallery {
        padding,
        disabled,
        density,
        commits: Vec::new(),
    };
    let mut rt = Runtime::new(app, view, (400., 120.), Env::new(true, 1.));
    rt.enable_key_warnings();
    rt.set_tab_visits_controls(true);
    rt.frame(0.);
    super::support::assert_frame(&rt, if density == Density::Touch { 40. } else { 28. });
    rt
}

fn press(rt: &mut Runtime<Gallery>, key: Key) {
    rt.key(KeyEvent::from(key));
    assert!(!rt.frame(0.), "keyboard changes never animate");
}

fn control(rt: &Runtime<Gallery>) -> [f32; 4] {
    rt.find_by_role("slider", NAME).expect("named slider").rect
}

fn at_fraction(rt: &Runtime<Gallery>, frac: f32) -> (f32, f32) {
    let [x, y, w, h] = control(rt);
    (x + h / 2. + frac * (w - h), y + h / 2.)
}

fn a11y_node(rt: &Runtime<Gallery>) -> Value {
    fn find(v: &Value) -> Option<&Value> {
        if v["key"] == "padding" {
            return Some(v);
        }
        v["children"].as_array()?.iter().find_map(find)
    }
    find(&rt.accessibility_json())
        .cloned()
        .expect("slider node")
}

fn same(a: Color, b: Color) -> bool {
    [a.r - b.r, a.g - b.g, a.b - b.b, a.a - b.a]
        .iter()
        .all(|d| d.abs() < 1e-3)
}

#[derive(Debug, PartialEq)]
struct SliderRects {
    thumb: [f32; 4],
    fill: Option<[f32; 4]>,
}

fn slider_rects(rt: &mut Runtime<Gallery>) -> SliderRects {
    let t = theme(&rt.state);
    let frame = rt.frame_snapshot(0.);
    assert!(!frame.animating, "an idle slider asks for no frames");
    let fill = |color: Color| {
        frame.snapshot.commands.iter().find_map(|cmd| match cmd {
            PaintCommand::Fill {
                shape, color: c, ..
            } if same(*c, color) => Some(shape.rect),
            _ => None,
        })
    };
    SliderRects {
        thumb: fill(t.on_brand).expect("slider thumb"),
        fill: fill(t.brand),
    }
}

fn focus_rings(rt: &mut Runtime<Gallery>) -> Vec<[f32; 4]> {
    let focus = theme(&rt.state).focus;
    let frame = rt.frame_snapshot(0.);
    frame
        .snapshot
        .commands
        .iter()
        .filter_map(|cmd| match cmd {
            PaintCommand::Outline { shape, color, .. } if same(*color, focus) => Some(shape.rect),
            _ => None,
        })
        .collect()
}

#[test]
fn names_the_value_and_keeps_a_flexible_hit_target() {
    let rt = mount(32., false, Density::Comfortable);
    let slider = rt.find_by_role("slider", NAME).unwrap();
    assert_eq!(slider.key.as_deref(), Some("padding"));
    assert!(slider.focusable && !slider.disabled);
    assert_eq!(slider.rect[2], 400. - 32., "fills the width it is given");
    assert_eq!(slider.rect[3], 28.);
    let node = a11y_node(&rt);
    assert_eq!(node["value"], "32 px");
    assert_eq!(node["range"], json!([32.0, 16.0, 64.0, 4.0]));

    assert_eq!(control(&mount(32., false, Density::Compact))[3], 28.);
    assert_eq!(control(&mount(32., false, Density::Touch))[3], 40.);
}

#[test]
fn keyboard_steps_by_four_within_bounds_and_rings_the_thumb() {
    let mut rt = mount(32., false, Density::Comfortable);
    assert!(focus_rings(&mut rt).is_empty());
    press(&mut rt, Key::Tab);
    let rings = focus_rings(&mut rt);
    let knob = slider_rects(&mut rt).thumb;
    assert_eq!(rings, [knob], "one ring, on the visible thumb");

    for (key, padding) in [
        (Key::Right, 36.),
        (Key::Up, 40.),
        (Key::PageUp, 64.),
        (Key::Right, 64.),
        (Key::Left, 60.),
        (Key::Home, 16.),
        (Key::Down, 16.),
        (Key::End, 64.),
    ] {
        press(&mut rt, key.clone());
        assert_eq!(rt.state.padding, padding, "after {key:?}");
    }
    assert_eq!(rt.state.commits, [36., 40., 64., 60., 16., 64.]);
    assert_eq!(a11y_node(&rt)["value"], "64 px");

    assert!(rt.accessibility_action("padding", Action::Decrement, None));
    rt.frame(0.);
    assert_eq!(rt.state.padding, 60.);
}

#[test]
fn pointer_jumps_and_drags_on_the_step_and_escape_restores() {
    let mut rt = mount(32., false, Density::Comfortable);
    let (x, y) = at_fraction(&rt, 0.5);
    rt.pointer_down(x, y);
    rt.frame(0.);
    assert_eq!(rt.state.padding, 40.);
    let (x, y) = at_fraction(&rt, 0.74);
    rt.pointer_move(x, y);
    rt.frame(0.);
    assert_eq!(rt.state.padding, 52.);
    rt.pointer_up(x, y);
    rt.frame(0.);
    assert_eq!(rt.state.commits, [52.]);

    let (x, y) = at_fraction(&rt, 1.);
    rt.pointer_down(x, y);
    rt.frame(0.);
    assert_eq!(rt.state.padding, 64.);
    press(&mut rt, Key::Escape);
    assert_eq!(rt.state.padding, 52.);
    rt.pointer_up(x, y);
    rt.frame(0.);
    assert_eq!(rt.state.padding, 52.);
}

#[test]
fn warm_updates_paint_the_thumb_where_a_cold_start_does() {
    let mut cold = mount(48., false, Density::Comfortable);
    let mut warm = mount(16., false, Density::Comfortable);
    let at_min = slider_rects(&mut warm);
    warm.update(|s, _| s.padding = 48.);
    warm.frame(0.);
    let updated = slider_rects(&mut warm);
    assert_eq!(updated, slider_rects(&mut cold));
    let knob = updated.thumb;
    assert_ne!(knob, at_min.thumb);

    let [x, _, w, h] = control(&cold);
    let centre = |r: [f32; 4]| r[0] + r[2] / 2.;
    assert_eq!(knob[2], 16.);
    assert_eq!(centre(at_min.thumb), x + h / 2.);
    assert!((centre(knob) - (x + h / 2. + (w - h) * 2. / 3.)).abs() < 0.5);
    assert_eq!(at_min.fill, None);
    let fill = updated.fill.unwrap();
    assert!(
        (fill[0] + fill[2] - centre(knob)).abs() < 0.5,
        "fill ends under the thumb"
    );
}

#[test]
fn disabled_slider_is_dimmed_and_inert() {
    let mut rt = mount(32., true, Density::Comfortable);
    let slider = rt.find_by_role("slider", NAME).unwrap();
    assert!(slider.disabled && !slider.focusable);
    assert_eq!(slider.layer_opacity, 0.4);

    press(&mut rt, Key::Tab);
    assert!(rt.elements().iter().all(|e| !e.focused));
    press(&mut rt, Key::End);
    let (x, y) = at_fraction(&rt, 1.);
    rt.pointer_down(x, y);
    rt.frame(0.);
    rt.pointer_up(x, y);
    rt.frame(0.);
    assert!(!rt.accessibility_action("padding", Action::Increment, None));
    rt.frame(0.);
    assert_eq!(rt.state.padding, 32.);
    assert!(rt.state.commits.is_empty());

    rt.update(|s, _| s.disabled = false);
    rt.frame(0.);
    let enabled = rt.find_by_role("slider", NAME).unwrap();
    assert!(enabled.focusable);
    assert_eq!(enabled.layer_opacity, 1.);
}
