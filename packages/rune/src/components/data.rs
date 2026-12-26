//! Figures, progress through a sequence and keyboard-readable history.
mod figure;
mod lists;
mod steps;
mod tracker;
pub use figure::{FigureSize, Meter, Statistic};
pub use lists::{Datum, SegmentBar};
pub use tracker::{Check, CheckState, Tracker};

use crate::tokens::*;
use rune::TextStyle;

fn numeric(size: f32) -> TextStyle {
    TextStyle::new(size, WEIGHT_SEMIBOLD)
        .lh((size * LINE_SM).round())
        .features("'tnum' 1, 'cv02' 1, 'cv03' 1, 'cv04' 1, 'cv11' 1")
}

fn nonnegative(v: f32) -> f32 {
    if v.is_finite() { v.max(0.) } else { 0. }
}
