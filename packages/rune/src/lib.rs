#![doc = include_str!("../README.md")]

pub use rune;
pub use rune_headless as headless;

mod command_menu;
mod controls;
mod menu;
mod motion;
mod overlay;
mod primitives;
mod select;
mod slider;
mod tabs;
mod theme;
pub mod tokens;

pub use controls::{Button, Toggle};
pub use primitives::{BODY, LABEL, META, MICRO, SECTION, TITLE, divider, stack};
pub use slider::Slider;
pub use theme::{Density, Scheme, Theme};

/// Mount Inkstone content and overlays with motion opt-in for the page.
/// Custom animated subtrees can opt in with [`rune::El::animated_changes`].
pub fn root(base: rune::El, overlays: impl IntoIterator<Item = rune::El>) -> rune::El {
    let base = base
        .instant_changes()
        .hover_motion_within(motion::FAST, motion::FAST);
    motion::instant_keys(headless::root(base, overlays)).motion(rune::Spring::NONE)
}
