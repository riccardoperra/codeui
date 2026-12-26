//! Shared visual pieces used by more than one component.
pub(crate) mod floating;
pub mod icons;

use crate::foundation::motion::NORMAL;
use rune::{El, Transition};

// Only the selected decoration moves, behind its label and outside layout.
pub(crate) fn selection_indicator(el: El, id: &str) -> El {
    el.key("indicator")
        .a11y_hidden()
        .inert()
        .animated_changes()
        .matched(id)
        .matched_in_place()
        .matched_motion(NORMAL)
        .transition(Transition::none())
}
