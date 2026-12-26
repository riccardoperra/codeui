use super::{Hsv, Hsva};
use rune_headless::color_picker::{clamp_hue, clamp_unit};

/// Slider and numeric input channels. RGB uses sRGB bytes, hue uses degrees
/// and the remaining channels use percentages.
#[derive(Clone, Copy, Debug, Eq, PartialEq, Hash)]
pub enum ColorChannel {
    Hue,
    /// HSV saturation.
    Saturation,
    Brightness,
    /// HSL saturation.
    HslSaturation,
    Lightness,
    Red,
    Green,
    Blue,
    Alpha,
}

impl ColorChannel {
    /// Inclusive maximum. All channels start at zero.
    pub fn max(self) -> f32 {
        match self {
            Self::Hue => 360.,
            Self::Red | Self::Green | Self::Blue => 255.,
            _ => 100.,
        }
    }

    /// The unrounded channel value in display units.
    pub fn value(self, color: Hsva) -> f32 {
        match self {
            Self::Hue => color.h,
            Self::Saturation => color.s * 100.,
            Self::Brightness => color.v * 100.,
            Self::HslSaturation => hsl(color).0 * 100.,
            Self::Lightness => hsl(color).1 * 100.,
            Self::Red => color.hsv().to_srgb()[0] * 255.,
            Self::Green => color.hsv().to_srgb()[1] * 255.,
            Self::Blue => color.hsv().to_srgb()[2] * 255.,
            Self::Alpha => color.a * 100.,
        }
    }

    pub(super) fn formatted(self, color: Hsva) -> String {
        let n = self.value(color).round() as u16;
        match self {
            Self::Hue => format!("{n}°"),
            Self::Red | Self::Green | Self::Blue => n.to_string(),
            _ => format!("{n}%"),
        }
    }

    /// Replace this channel without quantizing the other channels.
    pub fn with_value(self, mut color: Hsva, value: f32) -> Hsva {
        let fraction = clamp_unit(value / self.max());
        match self {
            Self::Hue => color.h = clamp_hue(value),
            Self::Saturation => color.s = fraction,
            Self::Brightness => color.v = fraction,
            Self::Alpha => color.a = fraction,
            Self::Lightness => color = from_hsl(color, hsl(color).0, fraction),
            Self::HslSaturation => color = from_hsl(color, fraction, hsl(color).1),
            Self::Red | Self::Green | Self::Blue => {
                let mut rgb = color.hsv().to_srgb();
                let index = if self == Self::Red {
                    0
                } else if self == Self::Green {
                    1
                } else {
                    2
                };
                rgb[index] = fraction;
                color = Hsv::from_srgb(rgb).with_alpha(color.a).keep_hue(color);
            }
        }
        color
    }
}

fn hsl(color: Hsva) -> (f32, f32) {
    let lightness = color.v * (1. - color.s / 2.);
    let span = lightness.min(1. - lightness);
    let saturation = if span > 0. {
        clamp_unit((color.v - lightness) / span)
    } else {
        color.s
    };
    (saturation, lightness)
}

fn from_hsl(color: Hsva, saturation: f32, lightness: f32) -> Hsva {
    let v = lightness + saturation * lightness.min(1. - lightness);
    let s = if v > 0. {
        2. * (1. - lightness / v)
    } else {
        saturation
    };
    Hsva {
        s: clamp_unit(s),
        v: clamp_unit(v),
        ..color
    }
}

/// The horizontal and vertical channels of a [`super::ColorArea`].
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum ColorPlane {
    #[default]
    SaturationBrightness,
    SaturationLightness,
    RedGreen,
    RedBlue,
    GreenBlue,
}

impl ColorPlane {
    pub(super) fn axes(self) -> (ColorChannel, ColorChannel) {
        use ColorChannel::*;
        match self {
            Self::SaturationBrightness => (Saturation, Brightness),
            Self::SaturationLightness => (HslSaturation, Lightness),
            Self::RedGreen => (Red, Green),
            Self::RedBlue => (Red, Blue),
            Self::GreenBlue => (Green, Blue),
        }
    }

    pub(super) fn coordinates(self, color: Hsva) -> (f32, f32) {
        let (x, y) = self.axes();
        (x.value(color) / x.max(), y.value(color) / y.max())
    }

    pub(super) fn color(self, base: Hsva, x: f32, y: f32) -> Hsva {
        match self {
            Self::SaturationBrightness => Hsva { s: x, v: y, ..base },
            Self::SaturationLightness => from_hsl(base, x, y),
            _ => {
                let (r, g) = self.axes();
                g.with_value(r.with_value(base, x * 255.), y * 255.)
            }
        }
    }
}
