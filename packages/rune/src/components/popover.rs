use crate::{Theme, parts::floating, tokens::*};
use rune::{El, Transition};
use rune_headless::Popover;

impl Theme {
    pub fn popover(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        content: El,
    ) -> Popover {
        let density = self.density;
        Popover::new(key)
            .label(label)
            .gap(SPACE_2)
            .transition(Transition::none())
            .wrap_anchored(move |surface| floating::anchored(surface, density))
            .content(self.floating(RADIUS_CARD, SPACE_4).w(360.).child(content))
    }
}
