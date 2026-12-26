//! Shared swatch, gradient and thumb geometry. Only user colors and the
//! spectrum use chromatic fills. UI surfaces come from the active theme.
use super::{ColorChannel, ColorPlane, Hsv, Hsva};
use crate::{Theme, tokens::*};
use rune::{BlendMode, Color, El, Shape, canvas_with, el};
use std::f32::consts::FRAC_PI_2;

pub(super) fn layer() -> El {
    el().absolute(0., 0.).w_full().h_full().a11y_hidden()
}

/// Four-point squares in one canvas, independent of hit testing.
pub(super) fn checker(t: &Theme, radius: f32) -> El {
    let light = t.field_hover;
    let pattern = canvas_with(move |[w, h], _| {
        let cols = (w / SPACE_1).ceil() as usize;
        let rows = (h / SPACE_1).ceil() as usize;
        let mut shape = Shape::with_capacity(cols * rows / 2 + 1);
        for y in 0..rows {
            for x in (y % 2..cols).step_by(2) {
                shape = shape.rect(
                    [x as f32 * SPACE_1, y as f32 * SPACE_1, SPACE_1, SPACE_1],
                    light,
                );
            }
        }
        shape
    })
    .w_full()
    .h_full()
    .a11y_hidden();
    layer()
        .fill(t.field)
        .radius(radius)
        .clip_rounded(radius)
        .child(pattern)
}

pub(super) fn patch(t: &Theme, value: Hsva, radius: f32) -> El {
    let mut tile = el().radius(radius);
    if value.a < 1. {
        tile = tile.child(checker(t, radius).key("checker"));
    }
    tile.child(
        layer()
            .radius(radius)
            .fill(value.to_color())
            .border(1., t.text.alpha(0.20)),
    )
}

pub(super) fn thumb(t: &Theme, x: f32, y: f32, color: Hsva) -> El {
    let r = SPACE_2;
    // Pin the center to the channel coordinate, even at the edges.
    el().absolute_frac(x, y).size(0., 0.).child(
        patch(t, color, r)
            .absolute(-r, -r)
            .size(2. * r, 2. * r)
            .child(layer().radius(r).border(FOCUS_WIDTH, t.dialog))
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
            .a11y_hidden(),
    )
}

pub(super) fn hue_stops() -> [(f32, Color); 13] {
    stops(|x| Hsv::new(x * 360., 1., 1.).to_color())
}

// Twelve segments include each primary and secondary color, with an
// midpoint between neighboring hues, matching the web color wheel.
fn stops(sample: impl Fn(f32) -> Color) -> [(f32, Color); 13] {
    std::array::from_fn(|i| {
        let x = i as f32 / 12.;
        (x, sample(x))
    })
}

pub(super) fn strip(
    t: &Theme,
    value: Hsva,
    channel: ColorChannel,
    radius: f32,
    vertical: bool,
) -> El {
    let mut track = el().radius(radius);
    let stops = match channel {
        ColorChannel::Hue => hue_stops(),
        ColorChannel::Alpha => {
            track = track.child(checker(t, radius));
            stops(|x| value.to_color().alpha(x))
        }
        _ => stops(|x| {
            channel
                .with_value(value, channel.max() * x)
                .hsv()
                .to_color()
        }),
    };
    let angle = if vertical { 0. } else { FRAC_PI_2 };
    track.child(layer().radius(radius).linear_gradient(angle, stops))
}

pub(super) fn plane(t: &Theme, plane: ColorPlane, value: Hsva) -> El {
    let radius = (t.radius(RADIUS_CARD) - SPACE_4).max(SPACE_1);
    let mut base = el().radius(radius);
    let y_layer = layer().radius(radius);
    match plane {
        ColorPlane::SaturationBrightness | ColorPlane::SaturationLightness => {
            let hsl = plane == ColorPlane::SaturationLightness;
            let x_gradient = stops(|x| {
                plane
                    .color(value, x, if hsl { 0.5 } else { 1. })
                    .hsv()
                    .to_color()
            });
            let y_gradient = stops(|y| {
                if hsl && y > 0.5 {
                    Color::WHITE.alpha((y - 0.5) * 2.)
                } else {
                    let light = if hsl { y * 2. } else { y };
                    // Rune blends the gradient in display space. Applying an
                    // extra sRGB conversion here would darken 50% brightness to 21%.
                    Color::BLACK.alpha(1. - light)
                }
            });
            base = base.linear_gradient(FRAC_PI_2, x_gradient);
            base.child(y_layer.linear_gradient(0., y_gradient))
        }
        _ => {
            // Disjoint channels can be composited additively. Keep the third
            // channel constant in the base and only the Y channel in the overlay.
            let (_, y) = plane.axes();
            let x_gradient = stops(|x| plane.color(value, x, 0.).hsv().to_color());
            let y_gradient = stops(|p| y.with_value(Hsva::default(), p * 255.).hsv().to_color());
            base.linear_gradient(FRAC_PI_2, x_gradient).child(
                y_layer
                    .linear_gradient(0., y_gradient)
                    .blend_mode(BlendMode::PlusLighter),
            )
        }
    }
}
