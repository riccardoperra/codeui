#![doc = include_str!("../../docs/colors.md")]

mod channel;
mod editor;
mod paint;
mod picker;
mod rating;
mod swatch;
mod tracks;

pub use channel::{ColorChannel, ColorPlane};
pub use editor::{ColorChannelField, ColorField, ColorState};
pub use picker::ColorPicker;
pub use rating::Rating;
pub use rune_headless::{ColorFormat, ColorOutcome, Hsv, Hsva};
pub use swatch::{ColorSwatch, ColorSwatchPicker, Swatch};
pub use tracks::{ColorArea, ColorSlider, ColorWheel};

use crate::{Density, Theme, tokens::HEIGHT_XS};
use rune::{StateAccess, Tx};
use std::rc::Rc;

type Change = Rc<dyn Fn(StateAccess<'_>, Hsva, ColorOutcome, &mut Tx)>;

fn change<S: 'static>(f: impl Fn(&mut S, Hsva, ColorOutcome) + 'static) -> Change {
    Rc::new(move |s, value, outcome, _| f(s.downcast::<S>(), value, outcome))
}

fn target(theme: &Theme) -> f32 {
    if theme.density == Density::Touch {
        theme.control_height()
    } else {
        HEIGHT_XS
    }
}

fn hex(color: Hsva) -> String {
    if color.a == 1. {
        color.hex_rgb()
    } else {
        color.hex()
    }
}
