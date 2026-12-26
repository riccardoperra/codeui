use super::{action_size, field_box, field_icon, tabular};
use crate::{Theme, parts::icons, tokens::*};
use rune::{Align, El, InputMode, row, text_input};
use rune_headless::NumberField;

impl Theme {
    /// A spinbutton with decrement and increment targets. Edits, range constraints,
    /// formatting, exact decimal codecs and commits all run through Rune.
    pub fn number_field(&self, key: impl Into<String>, field: NumberField) -> El {
        self.build_number(key.into(), field, true)
    }

    /// The same spinbutton without stepper buttons for composite controls.
    /// Up and Down still step the value.
    pub fn number_input(&self, key: impl Into<String>, field: NumberField) -> El {
        self.build_number(key.into(), field, false)
    }

    fn build_number(&self, key: String, field: NumberField, steppers: bool) -> El {
        let placeholder = field.placeholder_text().map(str::to_owned);
        let wire = field.wiring();
        let ink = if wire.is_disabled() {
            self.disabled
        } else if wire.is_invalid() {
            self.error
        } else {
            self.text
        };
        let mut input = text_input(wire.display_edit(), tabular(self.input_style()))
            .key(&key)
            .single_line()
            .input_mode(InputMode::Decimal)
            .grow(1.)
            .shrink()
            .min_w(0.)
            .h(self.control_height())
            .align_y(Align::Center)
            .px(SPACE_3)
            .color(ink)
            .no_focus_ring();
        if let Some(placeholder) = placeholder {
            input = input.placeholder(placeholder, self.muted);
        }
        let mut group = field_box(self);
        if wire.scrub_active() {
            let handle = row()
                .key(format!("{key}-scrub"))
                .size(action_size(self), self.control_height())
                .center()
                .child(self.text("↔").unselectable().a11y_hidden());
            group = group.child(wire.bind_scrub(handle));
        }
        group = group.child(wire.bind_input(input));
        if steppers {
            let minus = field_icon(self, &icons::MINUS, wire.decrement_disabled())
                .key(format!("{key}-decrement"));
            let plus = field_icon(self, &icons::PLUS, wire.increment_disabled())
                .key(format!("{key}-increment"));
            group = group
                .pr((self.control_height() - action_size(self)) / 2.)
                .child(wire.bind_decrement(minus))
                .child(wire.bind_increment(plus));
        }
        wire.bind_scrub_observer(group)
    }
}
