use crate::{
    META, Theme,
    foundation::motion::{self, NORMAL},
    parts::floating,
    tokens::*,
};
use rune::{Align, BoolHandler, El, Side, memo, text};
use rune_headless::{Tooltip, tooltip_key};

impl Theme {
    /// Describe the trigger on hover and keyboard focus. The caller manages the open state and delay.
    pub fn tooltip(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        trigger: El,
    ) -> Tooltip {
        let key = key.into();
        let label = label.into();
        let body = text(&label).font(META).color(self.text).a11y_hidden();
        let tip = self.floating(RADIUS_SM, SPACE_1_5).px(SPACE_2).child(body);
        let placement =
            memo::anchor_placement(&tooltip_key(&key)).unwrap_or((Side::Bottom, Align::Center));
        // The first Tab has no focused key path for preview. Rune dispatches
        // focus changes separately, with by_keys cleared but the ring preserved.
        let trigger = trigger.chain_on_focus_within_change_handler(BoolHandler::any(|_, tx| {
            if tx.focus_visible() {
                tx.instant();
            }
        }));
        Tooltip::new(key)
            .label(label)
            .gap(SPACE_2)
            .trigger(motion::instant_keys(trigger))
            .content(floating::pop(
                tip,
                floating::origin(placement),
                NORMAL,
                self.density,
            ))
    }
}
