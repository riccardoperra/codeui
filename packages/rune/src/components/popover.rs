use crate::{Theme, parts::floating, tokens::*};
use rune::{El, Transition};
use rune_headless::{Placement, Popover};

impl Theme {
    /// Anchor a floating panel to a trigger and build it into the overlays passed to [`crate::root`].
    pub fn popover(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        content: El,
    ) -> Popover {
        Popover::new(key)
            .label(label)
            .placement(Placement::Bottom)
            .gap(SPACE_1_5)
            .transition(Transition::none())
            .wrap_anchored(floating::anchored)
            .content(
                self.floating(RADIUS_CARD, SPACE_4)
                    .w(360.)
                    .child(self.floating_target(content)),
            )
    }
}
