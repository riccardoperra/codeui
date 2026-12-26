//! A select-only combobox with a persistent, multiple-selection listbox.
use crate::{Theme, foundation::motion, parts::floating, tokens::*};
use rune::{El, HasPopup, Key, ScrollSpec, Transition, Tx};
use rune_headless::{
    ListboxItem, Placement, Popover, SelectOption, SelectState, content_key, trigger_key,
};
use std::collections::HashSet;

/// Keep selected IDs in the app, in the same way as [super::CheckboxGroup].
#[must_use]
pub struct MultiSelect<'a> {
    theme: &'a Theme,
    key: String,
    label: String,
    options: Vec<SelectOption>,
    selected: HashSet<String>,
    placeholder: Option<String>,
    disabled: bool,
}

impl Theme {
    /// Select several values without typing a query. Use [Self::dropdown_picker]
    /// with [super::Combobox::selected] for a searchable picker.
    pub fn multi_select(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
    ) -> MultiSelect<'_> {
        MultiSelect {
            theme: self,
            key: key.into(),
            label: label.into(),
            options: vec![],
            selected: HashSet::new(),
            placeholder: None,
            disabled: false,
        }
    }
}

impl MultiSelect<'_> {
    pub fn options(mut self, options: impl IntoIterator<Item = impl Into<SelectOption>>) -> Self {
        self.options.extend(options.into_iter().map(Into::into));
        self
    }

    pub fn selected(mut self, ids: impl IntoIterator<Item = impl AsRef<str>>) -> Self {
        self.selected = ids.into_iter().map(|id| id.as_ref().to_owned()).collect();
        self
    }

    pub fn placeholder(mut self, placeholder: impl Into<String>) -> Self {
        self.placeholder = Some(placeholder.into());
        self
    }

    pub fn disabled(mut self, value: bool) -> Self {
        self.disabled = value;
        self
    }

    /// The callback toggles one ID at a time. Space and Return leave the list
    /// open. Escape or an outside press closes it without losing the selection.
    pub fn build<S: 'static>(
        self,
        state: &SelectState,
        access: fn(&mut S) -> &mut SelectState,
        choose: impl Fn(&mut S, &str, &mut Tx) + 'static,
        overlays: &mut Vec<El>,
    ) -> El {
        let t = self.theme;
        let disabled = self.disabled || self.options.iter().all(SelectOption::is_disabled);
        let open = !disabled && state.is_open();
        let value = self
            .options
            .iter()
            .filter(|o| self.selected.contains(o.id()))
            .map(SelectOption::label)
            .collect::<Vec<_>>()
            .join(", ");
        let placeholder = self.placeholder.as_ref().unwrap_or(&self.label);
        let mut trigger = t
            .select_trigger(
                if value.is_empty() {
                    placeholder
                } else {
                    &value
                },
                value.is_empty(),
                disabled,
            )
            .key(format!("{}-value", self.key))
            .role("combobox")
            .label(&self.label)
            .a11y_value(value)
            .focusable(!disabled)
            .disabled(disabled);
        if !disabled {
            trigger = trigger
                .press_on_return()
                .on_press(move |s: &mut S, tx: &mut Tx| {
                    if !tx.key_repeat() {
                        access(s).toggle();
                    }
                })
                .on_key(move |s: &mut S, event, _| {
                    if !event.mods.is_empty() || !matches!(event.key, Key::Up | Key::Down) {
                        return false;
                    }
                    access(s).open();
                    true
                });
        }
        let anchor = trigger_key(&self.key);
        let mut popup = Popover::new(&self.key)
            .placement(Placement::Bottom)
            .gap(SPACE_2)
            .label(&self.label)
            .role("listbox")
            .has_popup(Some(HasPopup::Listbox))
            .open(open)
            .trigger(trigger)
            .transition(Transition::none())
            .wrap_anchored(move |surface| {
                let surface = floating::anchored(surface);
                match rune::memo::layout_with(&anchor, |rect| rect[2]) {
                    Some(w) => surface.w(w),
                    None => surface,
                }
            })
            .on_close(move |s: &mut S| access(s).close());
        if open {
            let surface = t
                .floating(RADIUS_CARD, SPACE_1_5)
                .min_h(0.)
                .max_h(floating::ROWS_MAX_HEIGHT)
                .scroll(ScrollSpec::default());
            let t = *t;
            let mut list = rune_headless::Listbox::new(content_key(&self.key))
                .label(&self.label)
                .multiselectable(true)
                .container(motion::instant_keys(surface))
                .on_choose_tx(move |s: &mut S, _, id, tx| {
                    if !tx.key_repeat() {
                        choose(s, id, tx);
                    }
                });
            for option in &self.options {
                let mut row = ListboxItem::new(option.id(), option.label())
                    .selected(self.selected.contains(option.id()))
                    .disabled(option.is_disabled());
                if let Some(detail) = option.detail_text() {
                    row = row.description(detail);
                }
                list = list.item(row);
            }
            popup = popup.content(
                list.render_item(move |item| {
                    let detail = self.options[item.index].detail_text().unwrap_or_default();
                    t.floating_target(t.list_item(item, detail))
                })
                .build(),
            );
        }
        popup.build(overlays).w_full()
    }
}
