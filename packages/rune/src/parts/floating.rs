//! Shared surface, placement and presence for floating controls.
use crate::{
    Density, Theme,
    foundation::motion::{FAST, NORMAL, instant_keys},
    tokens::SPACE_48,
};
use rune::{Align, Anim, El, Side, Transition, Vec2, col, memo};

pub(crate) const ROWS_MAX_HEIGHT: f32 = 2. * SPACE_48;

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
