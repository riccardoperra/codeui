use crate::{
    Theme,
    foundation::motion::{NORMAL, instant_keys},
    parts::floating,
    tokens::*,
};
use rune::{Align, El, Side, memo};
use rune_headless::{HoverCard, hover_card_key};
impl Theme {
    /// A named preview. Drive the open state from both trigger hover and
    /// keyboard focus. Rune keeps focus-within while moving into the card.
    pub fn hover_card(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        trigger: El,
        content: El,
    ) -> HoverCard {
        let key = key.into();
        let placement =
            memo::anchor_placement(&hover_card_key(&key)).unwrap_or((Side::Bottom, Align::Center));
        let surface = self
            .floating(RADIUS_CARD, SPACE_4)
            .w(320.)
            .child(self.floating_target(content));
        HoverCard::new(key)
            .label(label)
            .role("region")
            .described_by(true)
            .trigger(instant_keys(trigger))
            .gap(SPACE_1_5)
            .content(floating::pop(surface, floating::origin(placement), NORMAL))
    }
}
