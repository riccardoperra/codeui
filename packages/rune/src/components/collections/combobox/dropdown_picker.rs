use crate::{
    Theme,
    foundation::{motion, typography::QUERY},
    parts::{floating, icons},
    tokens::*,
};
use rune::{
    Align, AutoComplete, Cursor, El, InputMode, Transition, Tx, icon, row, text, text_input,
};
use rune_headless::{Popover, combobox_search_label, dialog_focus_shield};
use std::rc::Rc;

use super::Combobox;

impl Theme {
    /// A button with a searchable, non-modal picker. Focus moves to the
    /// search field in the dialog and returns to the button on close.
    pub fn dropdown_picker<S: 'static>(
        &self,
        mut combo: Combobox<'_, S>,
        overlays: &mut Vec<El>,
    ) -> El {
        let t = *self;
        let enabled = !combo.disabled && !combo.read_only;
        combo.bindings.popup = true;
        let open = enabled && combo.state.is_open();
        let selected = combo.selected_label();
        let fallback = if combo.placeholder.is_empty() {
            &combo.label
        } else {
            &combo.placeholder
        };
        let ink = if combo.disabled {
            t.disabled
        } else if selected.is_some() {
            t.text
        } else {
            t.muted
        };
        let shown = text(selected.unwrap_or(fallback))
            .font(t.input_style())
            .color(ink)
            .grow(1.)
            .truncate()
            .a11y_hidden();
        let mut trigger = row()
            .key(format!("{}-value-trigger", combo.bindings.key))
            .role("combobox")
            .label(&combo.label)
            .disabled(combo.disabled)
            .focusable(!combo.disabled)
            .read_only(combo.read_only)
            .invalid(combo.invalid)
            .w_full()
            .h(t.control_height())
            .center_y()
            .gap(SPACE_2)
            .px(SPACE_3)
            .radius(t.radius(RADIUS_MD))
            .fill(t.field)
            .required(combo.required)
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus);
        if let Some(value) = selected {
            trigger = trigger.a11y_value(value);
        }
        if let Some(description) = combo.description {
            trigger = trigger.description(description);
        }
        trigger = match combo.indicator {
            Some(indicator) => trigger.child(indicator.a11y_hidden()).child(shown),
            None => trigger
                .child(shown)
                .child(icon(&icons::DOWN, SPACE_4).color(ink).a11y_hidden()),
        };
        let binding = Rc::new(combo.bindings);
        let access = binding.access;
        if enabled {
            let (click, key) = (binding.clone(), binding.clone());
            trigger = t
                .hover_fill(trigger, t.field_hover)
                .cursor(Cursor::Pointer)
                .press_on_return()
                .on_press(move |s: &mut S, tx: &mut Tx| click.toggle_popup(s, tx))
                .on_key(move |s: &mut S, ev, tx| !access(s).is_open() && key.handle_key(s, ev, tx));
        }

        let picker = Popover::new(&binding.key)
            .label(&combo.label)
            .open(open)
            .modal(false)
            .floating(combo.floating)
            .trigger(motion::instant_keys(trigger))
            .on_close(move |s: &mut S| access(s).close())
            .transition(Transition::none())
            .wrap_anchored(floating::anchored);
        if !open {
            return picker.build(overlays);
        }
        let search = text_input(combo.state.search(), QUERY)
            .key(format!("{}-search", binding.key))
            .label(combobox_search_label(&combo.label, None))
            .auto_complete(AutoComplete::List)
            .single_line()
            .input_mode(InputMode::Search)
            .autofocus()
            .align_y(Align::Center)
            .h(t.control_height() + SPACE_1)
            .w_full()
            .px(SPACE_3)
            .radius(t.radius(RADIUS_NAV))
            .color(t.text)
            .fill(t.dialog)
            .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
            .placeholder(&combo.label, t.muted);
        let (search, rows) = binding.suggestions(
            self,
            combo.state,
            &combo.label,
            binding.wire(search),
            combo.empty,
            combo.render,
        );
        let content = t
            .floating(RADIUS_CARD, SPACE_1_5)
            .w(360.)
            .gap(SPACE_1)
            .child(dialog_focus_shield())
            .child(t.floating_target(search))
            .child(rows);
        picker.content(content).build(overlays)
    }
}
