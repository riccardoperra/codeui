//! Inkstone §7. Rune owns the presentation tracks, including retargeting and Reduce Motion.
use crate::{
    Density, Theme,
    tokens::{EASE_OUT, MOTION_FAST, MOTION_NORMAL, MOTION_PANEL},
};
use rune::{Align, Anim, Curve, El, KeyHandler, Side, Transition, TxHandler, Vec2, memo};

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
pub(crate) fn instant_activation() -> TxHandler {
    TxHandler::any(|tx| {
        if tx.by_keys() {
            tx.instant();
        }
    })
}

// Only the selected decoration moves, behind its label and outside layout.
pub(crate) fn indicator(el: El, id: &str) -> El {
    el.key("indicator")
        .a11y_hidden()
        .inert()
        .animated_changes()
        .matched(id)
        .matched_in_place()
        .matched_motion(NORMAL)
        .transition(Transition::none())
}

pub(crate) fn pop(el: El, origin: Vec2, enter: Anim, density: Density) -> El {
    // Rune transforms hit targets along with the panel. Keep 40pt targets
    // full size throughout the fade at touch density.
    let transition = if density == Density::Touch {
        Transition::opacity()
    } else {
        Transition::asymmetric(
            Transition::scale_anchor(0.96, origin),
            Transition::scale_anchor(0.98, origin),
        )
    };
    instant_keys(el)
        .transition(transition)
        .transition_motion(enter, FAST)
}

pub(crate) fn anchored(el: El, density: Density) -> El {
    // The resolved side accounts for collision flips. On the first layout the
    // headless builder has already attached the caller's requested placement.
    let placement = el.key_ref().and_then(memo::anchor_placement).or_else(|| {
        let anchor = el.cold.get()?.above.as_ref()?;
        Some((anchor.side, anchor.align))
    });
    pop(
        el,
        origin(placement.unwrap_or((Side::Bottom, Align::Start))),
        NORMAL,
        density,
    )
}

pub(crate) fn origin((side, align): (Side, Align)) -> Vec2 {
    let along = match align {
        Align::Start => 0.,
        Align::Center => 0.5,
        Align::End => 1.,
    };
    match side {
        Side::Top => Vec2::new(along, 1.),
        Side::Bottom => Vec2::new(along, 0.),
        Side::Left => Vec2::new(1., along),
        Side::Right => Vec2::new(0., along),
    }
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
