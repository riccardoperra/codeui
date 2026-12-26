use super::{Kind, Toggle};
use crate::{Density, Theme, foundation::motion::FAST, tokens::*};
use rune::{El, Shape, el};

impl Theme {
    /// Start a labelled checkbox with the current value from your app state.
    pub fn checkbox(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        checked: bool,
    ) -> Toggle<'_> {
        Toggle::new(self, key.into(), label.into(), checked, Kind::Checkbox)
    }
}

pub(super) fn mark(t: &Theme, checked: bool, disabled: bool) -> El {
    let radius = t.radius(RADIUS_MD * 0.6);
    let mut frame = el()
        .key("box")
        .size(SPACE_6, SPACE_6)
        .center()
        .radius(radius)
        .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus);
    let opacity = if checked { 1. } else { 0. };
    let mut border = el()
        .key("unchecked")
        .size(SPACE_6, SPACE_6)
        .absolute(0., 0.)
        .radius(radius)
        .border(2., t.muted)
        .opacity(1. - opacity)
        .opacity_motion(FAST);
    let mut fill = el()
        .key("checked")
        .size(SPACE_6, SPACE_6)
        .absolute(0., 0.)
        .radius(radius)
        .fill(t.brand)
        .scale(if checked { 1. } else { 0.5 })
        .scale_motion(FAST)
        .opacity(opacity)
        .opacity_motion(FAST);
    if !disabled && t.density != Density::Touch {
        frame = frame.hover_group_pointer();
        border = border.group_fill(t.field).group_motion(FAST, FAST);
        fill = fill.group_fill(t.brand_hover).group_motion(FAST, FAST);
    }
    let mark = Shape::new().stroke([[3., 8.], [6.5, 11.5], [13.5, 4.5]], 2., t.on_brand);
    frame.child(border).child(fill).child(
        el().key("check")
            .size(SPACE_4, SPACE_4)
            .shape(mark)
            .opacity(opacity)
            .opacity_motion(FAST),
    )
}
