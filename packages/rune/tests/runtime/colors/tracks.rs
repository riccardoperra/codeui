use super::*;

#[test]
fn plane_adjusts_both_axes_and_announces_both_values() {
    let base = Hsva::new(220., 0.4, 0.6, 0.5);
    let mut rt = mount(Subject::Area(ColorPlane::SaturationBrightness), base);
    let [_, _, w, h] = rect(&rt, "control");
    assert!((w / h - 4. / 3.).abs() < 0.01, "plane {w}x{h}");
    assert!(rt.find_by_role("slider", "Mix").is_ok());
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Right);
    press(
        &mut rt,
        KeyEvent {
            key: Key::Up,
            mods: Mods::SHIFT,
        },
    );
    let next = rt.state.color.value();
    near(next.s, 0.41);
    near(next.v, 0.7);
    near(next.a, base.a);
    assert_eq!(
        a11y(&rt, "control")["value"],
        "Saturation 41%, brightness 70%"
    );
    numeric_value(&mut rt, "control", 83.);
    near(rt.state.color.value().s, 0.83);
    assert_eq!(rt.state.outcomes, [ColorOutcome::Commit; 3]);
    audit(&rt);
}

fn at(rt: &Runtime<App>, x: f32, y: f32) -> (f32, f32) {
    let [left, top, w, h] = rect(rt, "control");
    (left + w * x, top + h * y)
}

#[test]
fn every_drag_reverts_precisely_on_escape() {
    let original = Hsva::new(73.1234, 0.273_81, 0.448_17, 0.512);
    for subject in [
        Subject::Area(ColorPlane::SaturationBrightness),
        Subject::Area(ColorPlane::RedBlue),
        Subject::Wheel,
        Subject::Slider(ColorChannel::Alpha, Orientation::Horizontal),
        Subject::Slider(ColorChannel::Brightness, Orientation::Vertical),
    ] {
        let mut rt = mount(subject, original);
        let (x, y) = at(&rt, 0.9, 0.5);
        rt.pointer_down(x, y);
        rt.frame(0.);
        let (x, y) = at(&rt, 0.5, 0.1);
        rt.pointer_move(x, y);
        rt.frame(0.);
        assert_ne!(rt.state.color.value(), original, "{subject:?}");
        press(&mut rt, Key::Escape);
        assert_eq!(rt.state.color.value(), original, "{subject:?}");
        rt.pointer_up(x, y);
        rt.frame(0.);
        assert_eq!(rt.state.outcomes.last(), Some(&ColorOutcome::Cancel));
        assert!(!rt.state.outcomes.contains(&ColorOutcome::Commit));
    }
}

#[test]
fn rgb_plane_moves_two_components_and_preserves_blue_and_alpha() {
    let mut rt = mount(Subject::Area(ColorPlane::RedGreen), rgb("#4400bb55"));
    let (x, y) = at(&rt, 0.25, 0.25);
    rt.pointer_down(x, y);
    rt.pointer_up(x, y);
    rt.frame(0.);
    assert_eq!(rt.state.color.value().to_srgba8(), [64, 191, 187, 85]);
    assert_eq!(
        rt.state.outcomes,
        [ColorOutcome::Live, ColorOutcome::Commit]
    );
    assert_eq!(a11y(&rt, "control")["value"], "Red 64, green 191");
}

#[test]
fn wheel_uses_clockwise_angles_and_wraps_with_the_keyboard() {
    let base = Hsva::new(359., 0.87, 0.74, 0.3);
    let mut rt = mount(Subject::Wheel, base);
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Right);
    near(rt.state.color.value().h, 0.);
    press(&mut rt, Key::Left);
    near(rt.state.color.value().h, 359.);
    // Move the thumb off the target first. Grabbing a thumb preserves the pointer offset.
    numeric_value(&mut rt, "control", 180.);
    for (x, y, angle) in [
        (0.925, 0.5, 0.),
        (0.5, 0.925, 90.),
        (0.075, 0.5, 180.),
        (0.5, 0.075, 270.),
    ] {
        let (x, y) = at(&rt, x, y);
        rt.pointer_down(x, y);
        rt.pointer_up(x, y);
        rt.frame(0.);
        let value = rt.state.color.value();
        near(value.h, angle);
        near(value.s, base.s);
        near(value.v, base.v);
        near(value.a, base.a);
        assert_eq!(rt.state.outcomes.last(), Some(&ColorOutcome::Commit));
    }
    numeric_value(&mut rt, "control", 140.);
    assert_eq!(a11y(&rt, "control")["value"], "140°");
}

#[test]
fn slider_respects_keyboard_bounds_and_numeric_accessibility_actions() {
    use ColorChannel::*;
    for channel in [
        Red,
        Green,
        Blue,
        Hue,
        Alpha,
        Saturation,
        Brightness,
        HslSaturation,
        Lightness,
    ] {
        let base = Hsva::new(120., 0.3, 0.7, 0.5);
        let mut rt = mount(Subject::Slider(channel, Orientation::Horizontal), base);
        press(&mut rt, Key::Tab);
        press(&mut rt, Key::Home);
        near(channel.value(rt.state.color.value()), 0.);
        press(
            &mut rt,
            KeyEvent {
                key: Key::Right,
                mods: Mods::SHIFT,
            },
        );
        near(channel.value(rt.state.color.value()), 10.);
        numeric_value(&mut rt, "control", 42.);
        near(channel.value(rt.state.color.value()), 42.);
        press(&mut rt, Key::End);
        near(channel.value(rt.state.color.value()), channel.max());
        if channel != Alpha {
            near(rt.state.color.value().a, base.a);
        }
    }
}

#[test]
fn vertical_alpha_increases_upward_without_changing_rgb() {
    let base = rgb("#12345605");
    let mut rt = mount(
        Subject::Slider(ColorChannel::Alpha, Orientation::Vertical),
        base,
    );
    let (x, y) = at(&rt, 0.5, 0.25);
    rt.pointer_down(x, y);
    rt.pointer_up(x, y);
    rt.frame(0.);
    near(rt.state.color.value().a, 0.75);
    assert_eq!(rt.state.color.value().hex_rgb(), base.hex_rgb());
    assert_eq!(a11y(&rt, "control")["value"], "75%");
}

#[test]
fn keyboard_draws_one_ring_on_the_actual_thumb_and_never_tweens() {
    use codeui_rune::rune::PaintCommand;
    for subject in [
        Subject::Area(ColorPlane::SaturationBrightness),
        Subject::Slider(ColorChannel::Hue, Orientation::Horizontal),
        Subject::Slider(ColorChannel::Alpha, Orientation::Vertical),
        Subject::Wheel,
    ] {
        let mut rt = mount(subject, Hsva::new(54., 0.6, 0.7, 0.9));
        press(&mut rt, Key::Tab);
        press(&mut rt, Key::Right);
        let frame = rt.frame_snapshot(0.);
        let focus = rt.state.theme.focus;
        let rings = frame
            .snapshot
            .commands
            .iter()
            .filter_map(|command| {
                if let PaintCommand::Outline { shape, color, .. } = command
                    && *color == focus
                {
                    Some(shape.rect)
                } else {
                    None
                }
            })
            .collect::<Vec<_>>();
        assert_eq!(rings.len(), 1, "{subject:?} {rings:?}");
        assert_eq!(rings[0][2], 16.);
        assert_eq!(rings[0][3], 16.);
        assert!(!frame.animating, "{subject:?}");
    }
}

#[test]
fn the_plane_displays_the_color_that_a_pointer_would_pick() {
    // At 50% brightness sRGB should land around 128, even though Rune's
    // Color channels themselves are linear. Sample away from the thumb.
    for (plane, expected) in [
        (
            ColorPlane::SaturationBrightness,
            Hsva::new(214., 0.25, 0.5, 1.).to_srgba8(),
        ),
        (
            ColorPlane::SaturationLightness,
            Hsva::new(214., 0.4, 0.3125, 1.).to_srgba8(),
        ),
        (ColorPlane::RedGreen, [64, 128, 179, 255]),
    ] {
        let mut rt = mount(Subject::Area(plane), Hsva::new(214., 0.6, 0.7, 1.));
        let capture = rt.capture_subtree_pixels("control").unwrap();
        let (w, h) = capture.size();
        let y = if plane == ColorPlane::SaturationLightness {
            h * 3 / 4
        } else {
            h / 2
        };
        let offset = ((y * w + w / 4) * 4) as usize;
        let pixels = capture.rgba();
        let sample = &pixels[offset..offset + 4];
        assert!(
            sample
                .iter()
                .zip(expected)
                .all(|(&a, b)| a.abs_diff(b) <= 2),
            "{plane:?} painted {sample:?} instead of {expected:?}"
        );
    }
}

#[test]
fn keyboard_preserves_the_other_axis_and_uses_bytes_for_rgb() {
    let original = Hsva::new(45.12, 0.4214, 0.6345, 0.9876);
    let mut rt = mount(Subject::Area(ColorPlane::SaturationBrightness), original);
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Right);
    assert_eq!(rt.state.color.value().v, original.v);
    let mut rt = mount(Subject::Area(ColorPlane::RedBlue), rgb("#33558880"));
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Right);
    press(&mut rt, Key::Up);
    assert_eq!(rt.state.color.value().hex(), "#34558980");
    numeric_value(&mut rt, "control", 176.);
    assert_eq!(rt.state.color.value().hex(), "#b0558980");
}

#[test]
fn the_unpainted_wheel_center_and_corners_leave_the_color_alone() {
    let original = rgb("#123456");
    let mut rt = mount(Subject::Wheel, original);
    for (x, y) in [(0.5, 0.5), (0.6, 0.4), (0.05, 0.05)] {
        let (x, y) = at(&rt, x, y);
        rt.pointer_down(x, y);
        rt.pointer_up(x, y);
        rt.frame(0.);
    }
    assert_eq!(rt.state.color.value(), original);
    assert!(rt.state.outcomes.is_empty());
}
