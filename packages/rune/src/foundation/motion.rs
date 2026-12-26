//! Inkstone §7. Rune owns the presentation tracks, including retargeting and Reduce Motion.
use crate::{
    Density, Theme,
    tokens::{EASE_OUT, MOTION_FAST, MOTION_NORMAL, MOTION_PANEL},
};
use rune::{Anim, Curve, El, KeyHandler, TxHandler};

// CSS shortens a reversal to the remaining distance. Additive tweens keep
// travelling briefly in the old direction when the user clicks twice.
pub(crate) const FAST: Anim = Curve::tween_proportional(MOTION_FAST, EASE_OUT);
pub(crate) const NORMAL: Anim = Curve::tween_proportional(MOTION_NORMAL, EASE_OUT);
pub(crate) const PANEL: Anim = Curve::tween_proportional(MOTION_PANEL, EASE_OUT);

// Mark the same transaction that Rune's roving focus and dismissal handlers will use.
// Returning false keeps all the headless keyboard behavior, including Escape.
pub(crate) fn instant_keys(element: El) -> El {
    element.chain_on_key_preview_handler(KeyHandler::any(|_, tx| {
        tx.instant();
        false
    }))
}

// A Space release or accessibility activation can fire outside key preview.
pub(crate) fn activation(handler: TxHandler) -> TxHandler {
    TxHandler::from_erased(move |state, tx| {
        if tx.by_keys() {
            tx.instant();
        }
        handler.call(state, tx);
    })
}

impl Theme {
    pub(crate) fn hover_fill(&self, face: El, color: rune::Color) -> El {
        if self.density == Density::Touch {
            face
        } else {
            face.hover_fill(color).hover_motion(FAST, FAST)
        }
    }
}
