use std::rc::Rc;

use super::Combobox;
use crate::{
    Theme,
    foundation::motion,
    parts::{floating, icons},
    tokens::*,
};
use rune::{
    Align, AutoComplete, Cursor, El, HasPopup, InputMode, TextEdit, Tx, icon, memo, row, text_input,
};
use rune_headless::trigger_key;

impl Theme {
    /// An editable combobox with a listbox anchored outside the page layout.
    /// The editor retains keyboard focus during navigation and selection.
    pub fn combobox<S: 'static>(&self, mut combo: Combobox<'_, S>, overlays: &mut Vec<El>) -> El {
        let enabled = !combo.disabled && !combo.read_only;
        let open = enabled && combo.state.is_open();
        let key = &combo.bindings.key;
        let anchor = format!("{key}-control");
        // The idle view presents the selected label without starting a query.
        let query = combo.state.search();
        let display = if !open && query.text.is_empty() && query.preedit().is_none() {
            combo.selected_label().map(TextEdit::new)
        } else {
            None
        };
        let mut input = text_input(display.as_ref().unwrap_or(query), self.input_style())
            .key(trigger_key(key))
            .single_line()
            .align_y(Align::Center)
            .no_focus_ring()
            .role("combobox")
            .label(&combo.label)
            .auto_complete(AutoComplete::List)
            .has_popup(HasPopup::Listbox)
            .expanded(open)
            .disabled(combo.disabled)
            .read_only(combo.read_only)
            .invalid(combo.invalid)
            .required(combo.required)
            .placeholder(&combo.placeholder, self.muted)
            .grow(1.)
            .min_w(0.)
            .h(self.control_height())
            .color(if combo.disabled {
                self.disabled
            } else {
                self.text
            });
        if let Some(help) = combo.description.take() {
            input = input.description(help);
        }
        let bindings = Rc::new(combo.bindings);
        if enabled {
            input = bindings.wire(input);
        }
        if open {
            let (field, list) = bindings.suggestions(
                self,
                combo.state,
                &combo.label,
                input,
                combo.empty,
                combo.render,
            );
            input = field;
            let mut surface = self
                .floating(RADIUS_CARD, SPACE_1_5)
                .key(format!("{}-content", bindings.key))
                .preserve_focus_on_press(true)
                .child(rune_headless::dialog_focus_shield())
                .child(list);
            if let Some(width) = memo::layout_with(&anchor, |rect| rect[2]) {
                surface = surface.w(width);
            }
            overlays.push(floating::anchored(combo.floating.apply(surface, &anchor)));
        }

        let mut control = row()
            .key(anchor)
            .w_full()
            .h(self.control_height())
            .center_y()
            .fill(self.field)
            .radius(self.radius(RADIUS_MD))
            .pl(SPACE_3)
            .gap(SPACE_1)
            .focus_visible_within_ring(FOCUS_WIDTH, FOCUS_OFFSET, self.focus);
        if let Some(indicator) = combo.indicator {
            control = control
                .child(indicator.a11y_hidden())
                .child(input.input_mode(InputMode::Search))
                .pr(SPACE_3);
        } else {
            let side = self.control_height();
            let mut trigger = row()
                .key(format!("{}-toggle", bindings.key))
                .role("button")
                .label(&combo.label)
                .has_popup(HasPopup::Listbox)
                .expanded(open)
                .disabled(!enabled)
                .focusable(false)
                .preserve_focus_on_press(true)
                .size(side, side)
                .center()
                .child(icon(&icons::DOWN, SPACE_4).color(self.muted).a11y_hidden());
            if enabled {
                trigger =
                    trigger
                        .cursor(Cursor::Pointer)
                        .on_press(move |s: &mut S, tx: &mut Tx| {
                            tx.focus(trigger_key(&bindings.key), false);
                            if (bindings.access)(s).is_open() {
                                bindings.close(s, true, bindings.current.as_deref(), tx);
                            } else {
                                bindings.open((bindings.access)(s), false, tx);
                            }
                        });
            }
            control = control.child(input).child(trigger);
        }
        motion::instant_keys(control)
    }
}
