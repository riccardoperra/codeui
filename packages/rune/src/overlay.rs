use crate::{
    Density, META, Theme,
    motion::{self, FAST, NORMAL, PANEL},
    tokens::*,
};
use rune::{Align, El, Side, Transition, Vec2, col, el, memo, text};
use rune_headless::{Dialog, Popover, Tooltip, dialog_focus_shield, tooltip_key};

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
        let panel = self
            .floating(RADIUS_CARD, padding)
            .w_full()
            .max_w(480.)
            .child(dialog_focus_shield())
            .child(content);
        Dialog::new(key)
            .label(label)
            .scrim(
                el().fill(self.scrim)
                    .transition(Transition::opacity())
                    .transition_motion(PANEL, FAST),
            )
            // Rune retains the removed layer for exit, so it owns the panel's motion.
            .layer_box(motion::pop(
                col().padding(SPACE_4).center(),
                Vec2::new(0.5, 0.5),
                PANEL,
                self.density,
            ))
            .content(motion::instant_keys(panel))
    }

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
            .wrap_anchored(move |surface| motion::anchored(surface, density))
            .content(self.floating(RADIUS_CARD, SPACE_4).w(360.).child(content))
    }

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
            .content(motion::pop(
                tip,
                motion::origin(placement),
                NORMAL,
                self.density,
            ))
    }
}
