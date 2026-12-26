use super::{action_size, field_box, field_icon, tabular};
use crate::{Theme, parts::icons, tokens::*};
use rune::{El, col, el, row, text};
use rune_headless::{DateField, DateSegment, SegmentState, TimeField, TimeSeparator};

impl Theme {
    /// Segmented local date. Use [Self::date_picker] to add a calendar trigger.
    pub fn date_field(&self, field: DateField) -> El {
        self.style_date(field, false).build_parts().0
    }

    /// Editable date with an anchored calendar. Pass the overlays to [crate::root].
    /// The field and calendar share constraints, selected value, commit and focus.
    pub fn date_picker(&self, field: DateField, overlays: &mut Vec<El>) -> El {
        let (input, spec) = self.style_date(field, true).build_parts();
        let Some(mut spec) = spec else {
            return input;
        };
        let mut input = input.focus_within_ring_except(spec.picker_button_key());
        // Rune fe9b5cf sets aria-controls even when the calendar is unmounted.
        // Keep the relationship on the actual trigger only while the panel exists.
        if !spec.is_open()
            && let Some(trigger) = input
                .children
                .iter_mut()
                .find(|child| child.key_ref() == Some(spec.picker_button_key()))
        {
            trigger.cold_mut().a11y.more().controls = None;
        }
        let calendar = spec.take_picker().map(|picker| self.calendar(picker));
        let content = col().w_full().items_center().children(calendar);
        let mut popup = self
            .popover(spec.popover_key(), spec.label(), content)
            .modal(false)
            .placement(spec.placement())
            .open(spec.is_open())
            .trigger(input);
        if let Some(close) = spec.close_tx_handler() {
            popup = popup.on_close_handler(close);
        }
        popup.build(overlays).w_full()
    }

    fn style_date(&self, field: DateField, picker: bool) -> DateField {
        let t = *self;
        let inset = if picker {
            (t.control_height() - action_size(&t)) / 2.
        } else {
            SPACE_3
        };
        field
            .show_picker(picker)
            .container(field_box(self).pl(SPACE_3).pr(inset))
            .segments_container(row().grow(1.).center_y())
            .render_segment(move |state| {
                let year = state.segment == DateSegment::Year;
                t.segment(state, year)
            })
            .render_separator_str(move |sep| t.date_separator(sep))
            .render_picker_button(move |btn| {
                field_icon(&t, &icons::CALENDAR, btn.disabled).press_on_return()
            })
    }

    /// Segmented local time. Rune handles hour cycles, digit entry, min/max and stepping.
    pub fn time_field(&self, field: TimeField) -> El {
        let t = *self;
        field
            .container(field_box(self).px(SPACE_3))
            .segments_container(row().grow(1.).center_y())
            .render_segment(move |state| t.segment(state, false))
            .render_separator(move |sep| match sep {
                TimeSeparator::Colon => t.date_separator(":"),
                TimeSeparator::Space => el().w(SPACE_1).a11y_hidden(),
            })
            .build()
    }

    fn date_separator(&self, sep: &str) -> El {
        text(sep.to_owned())
            .font(self.input_style())
            .color(self.muted)
            .unselectable()
            .a11y_hidden()
    }

    fn segment<S: Copy + Eq>(&self, state: SegmentState<'_, S>, year: bool) -> El {
        let ink = if state.disabled {
            self.disabled
        } else if state.invalid {
            self.error
        } else if state.active {
            self.on_brand_soft
        } else if state.placeholder {
            self.muted
        } else {
            self.text
        };
        let size = action_size(self);
        let width = if year { size + SPACE_4 } else { size };
        let face = row()
            .min_w(width)
            .h(size)
            .px(SPACE_0_5)
            .center()
            .radius(self.radius(RADIUS_BADGE))
            .no_focus_ring()
            .child(
                text(state.display.to_owned())
                    .font(tabular(self.input_style()))
                    .color(ink)
                    .unselectable()
                    .a11y_hidden(),
            );
        if state.active {
            face.fill(self.brand_soft)
        } else if state.disabled || state.read_only {
            face
        } else {
            self.hover_fill(face, self.field_hover)
        }
    }
}
