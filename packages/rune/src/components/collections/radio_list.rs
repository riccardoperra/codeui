use crate::{
    Density, LABEL, Theme,
    foundation::motion::{self, NORMAL},
    stack,
    tokens::*,
};
use rune::{Cursor, El, Orientation, col, el, row, text};
use rune_headless::{RadioGroup, RadioItemState};

impl Theme {
    /// A labelled, wrapping row of radios. Add Rune `RadioItem`s and set
    /// `selected_id` and `on_select` on the returned group.
    pub fn radio_list(&self, key: impl Into<String>, label: impl Into<String>) -> RadioGroup {
        self.radio_list_oriented(key, label, Orientation::Horizontal)
    }

    /// The orientation sets both layout and accessibility metadata. All four
    /// arrows still move selection, including in right-to-left layouts.
    pub fn radio_list_oriented(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        orientation: Orientation,
    ) -> RadioGroup {
        let t = *self;
        let key = key.into();
        let container = match orientation {
            Orientation::Horizontal => stack(orientation).gap(SPACE_4).flex_wrap(),
            Orientation::Vertical => stack(orientation),
        };
        RadioGroup::new(&key)
            .label(label)
            .orientation(orientation)
            .container(motion::instant_keys(container))
            .render_item(move |state| t.radio_item(state).key(format!("{key}-item-{}", state.id)))
    }

    fn radio_item(&self, state: RadioItemState<'_>) -> El {
        let disabled = state.disabled || state.aria_disabled;
        let selected = state.checked;
        let ink = if disabled { self.disabled } else { self.text };
        let mut mark = el()
            .size(SPACE_5, SPACE_5)
            .center()
            .radius(SPACE_5)
            .border(FOCUS_WIDTH, if selected { self.brand } else { self.muted })
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, self.focus)
            .child(
                el().key("dot")
                    .size(SPACE_2_5, SPACE_2_5)
                    .radius(SPACE_2_5)
                    .fill(self.on_brand)
                    .opacity(if selected { 1. } else { 0. })
                    .scale(if selected { 1. } else { 0.5 })
                    .opacity_motion(NORMAL)
                    .scale_motion(NORMAL),
            );
        if selected {
            mark = mark.fill(self.brand);
        }
        if disabled {
            mark = mark.layer_opacity(0.4);
        }
        let mut caption = col()
            .min_w(0.)
            .gap(SPACE_0_5)
            .child(text(state.label).font(LABEL).color(ink));
        if let Some(detail) = state.description {
            caption = caption.child(self.description(detail));
        }
        let target = if self.density == Density::Touch {
            self.control_height()
        } else {
            HEIGHT_XS
        };
        let item = row()
            .w_fit()
            .center_y()
            .min_h(target)
            .gap(SPACE_3)
            .child(mark.animated_changes().a11y_hidden())
            .child(caption.a11y_hidden());
        if disabled {
            item
        } else {
            item.cursor(Cursor::Pointer)
        }
    }
}
