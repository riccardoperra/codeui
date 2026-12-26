use super::motion;
use crate::{Theme, headless, tokens::*};
use rune::{El, Orientation, Spring, col, row};

/// Mount Inkstone content and overlays with motion opt-in for the page.
/// Custom animated subtrees can opt in with [`rune::El::animated_changes`].
pub fn root(base: El, overlays: impl IntoIterator<Item = El>) -> El {
    let base = base
        .instant_changes()
        .hover_motion_within(motion::FAST, motion::FAST);
    motion::instant_keys(headless::root(base, overlays)).motion(Spring::NONE)
}

/// Arrange children along one axis with the standard control gap.
pub fn stack(direction: Orientation) -> El {
    match direction {
        Orientation::Horizontal => row(),
        Orientation::Vertical => col(),
    }
    .gap(SPACE_2)
}

/// A semantic break with space for an optional label.
pub fn divider(direction: Orientation) -> El {
    let separator = stack(direction).role("separator").orientation(direction);
    match direction {
        Orientation::Horizontal => separator.min_h(SPACE_2).center_y(),
        Orientation::Vertical => separator.min_w(SPACE_2).items_center(),
    }
}

impl Theme {
    /// A padded outer surface for a group of related sections.
    pub fn island(&self) -> El {
        col()
            .padding(SPACE_4)
            .gap(SPACE_4)
            .radius(self.radius(RADIUS_COMMAND))
            .fill(self.island)
            .border(1.0, self.island_edge)
    }

    /// A compact vertical group of related controls inside an island.
    pub fn group(&self) -> El {
        stack(Orientation::Vertical)
            .padding(SPACE_3)
            .radius(self.radius(RADIUS_CARD))
            .fill(self.group)
    }
}
