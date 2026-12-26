use crate::{
    META, Theme,
    foundation::motion::{self, NORMAL},
    parts::floating,
    tokens::*,
};
use rune::{Align, El, Side, memo, text};
use rune_headless::{Tooltip, tooltip_key};

impl Theme {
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
