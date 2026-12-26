use crate::{
    Density, Theme,
    foundation::motion::{self, FAST, PANEL},
    parts::floating,
    tokens::*,
};
use rune::{El, Transition, Vec2, col, el};
use rune_headless::{Dialog, dialog_focus_shield};

impl Theme {
    /// Build the dialog into the overlay list passed to [`crate::root`].
    pub fn dialog(&self, key: impl Into<String>, label: impl Into<String>, content: El) -> Dialog {
        self.dialog_panel(Dialog::new(key), label, content)
    }

    /// Require an explicit response. Only Escape and the application's actions
    /// close the alert. Put the least destructive action first in focus order.
    pub fn alert_dialog(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        content: El,
    ) -> Dialog {
        self.dialog_panel(Dialog::alert(key), label, content)
    }

    fn dialog_panel(&self, dialog: Dialog, label: impl Into<String>, content: El) -> Dialog {
        let padding = match self.density {
            Density::Compact => SPACE_4,
            _ => SPACE_5,
        };
        let panel = self
            .floating(RADIUS_CARD, padding)
            .w_full()
            .max_w(480.)
            .child(dialog_focus_shield())
            .child(self.floating_target(content));
        dialog
            .label(label)
            .scrim(
                el().fill(self.scrim)
                    .transition(Transition::opacity())
                    .transition_motion(PANEL, FAST),
            )
            // Rune retains the removed layer for exit, so it owns the panel's motion.
            .layer_box(floating::pop(
                col().padding(SPACE_4).center(),
                Vec2::new(0.5, 0.5),
                PANEL,
            ))
            .content(motion::instant_keys(panel))
    }
}
