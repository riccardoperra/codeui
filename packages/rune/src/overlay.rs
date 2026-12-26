use crate::{Density, META, Theme, tokens::*};
use rune::{El, col, el, text};
use rune_headless::{Dialog, Popover, Tooltip, dialog_focus_shield};

impl Theme {
    pub(crate) fn floating(&self, radius: f32, padding: f32) -> El {
        let surface = col()
            .fill(self.dialog)
            .radius(self.radius(radius))
            .padding(padding);
        self.shadow
            .iter()
            .fold(surface, |el, &shadow| el.box_shadow(shadow))
    }

    /// Build the dialog into the overlay list passed to [`rune_headless::root`].
    pub fn dialog(&self, key: impl Into<String>, label: impl Into<String>, content: El) -> Dialog {
        let padding = match self.density {
            Density::Compact => SPACE_4,
            _ => SPACE_5,
        };
        Dialog::new(key)
            .label(label)
            .scrim(el().fill(self.scrim))
            .layer_box(col().padding(SPACE_4).center())
            .content(
                self.floating(RADIUS_CARD, padding)
                    .w_full()
                    .max_w(480.)
                    .child(dialog_focus_shield())
                    .child(content),
            )
    }

    pub fn popover(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        content: El,
    ) -> Popover {
        Popover::new(key)
            .label(label)
            .gap(SPACE_2)
            .content(self.floating(RADIUS_CARD, SPACE_4).w(360.).child(content))
    }

    pub fn tooltip(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        trigger: El,
    ) -> Tooltip {
        let label = label.into();
        let body = text(&label).font(META).color(self.text).a11y_hidden();
        Tooltip::new(key)
            .label(label)
            .gap(SPACE_2)
            .trigger(trigger)
            .content(self.floating(RADIUS_SM, SPACE_1_5).px(SPACE_2).child(body))
    }
}
