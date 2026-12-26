use super::{Kind, Toggle};
use crate::{Theme, foundation::motion::FAST, tokens::*};
use rune::{Color, El, el};

impl Theme {
    /// Start a labelled switch for an immediately applied setting.
    pub fn switch(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        checked: bool,
    ) -> Toggle<'_> {
        Toggle::new(self, key.into(), label.into(), checked, Kind::Switch)
    }
}

pub(super) fn track(t: &Theme, checked: bool) -> El {
    const WIDTH: f32 = 36.;
    const HEIGHT: f32 = SPACE_5 + SPACE_0_5;
    const THUMB: f32 = SPACE_4;
    let inset = (HEIGHT - THUMB) / 2.;
    let travel = if checked { WIDTH - HEIGHT } else { 0. };
    let thumb = el()
        .key("thumb")
        .size(THUMB, THUMB)
        .radius(THUMB / 2.)
        .absolute(inset, inset)
        .offset(travel, 0.)
        .offset_motion(FAST)
        .fill(t.on_brand)
        .shadow(1., 2., Color::BLACK.alpha(0.3));
    // Crossfade the on colour on the same timed curve as the thumb. Rune's
    // inherited fill animation accepts springs only.
    let active = el()
        .key("active")
        .absolute(0., 0.)
        .size(WIDTH, HEIGHT)
        .radius(HEIGHT / 2.)
        .fill(t.brand)
        .opacity(if checked { 1. } else { 0. })
        .opacity_motion(FAST);
    el().key("track")
        .size(WIDTH, HEIGHT)
        .radius(HEIGHT / 2.)
        .fill(t.track)
        .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
        .child(active)
        .child(thumb)
}
