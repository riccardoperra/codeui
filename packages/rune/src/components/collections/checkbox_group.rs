use std::{collections::HashSet, rc::Rc};

use crate::{Theme, stack, tokens::*};
use rune::{El, Orientation, StateAccess, Tx, TxHandler, col};
use rune_headless::ComboboxOption;

type Check = Rc<dyn Fn(StateAccess<'_>, &str, bool, &mut Tx)>;

/// An accessible group of independently tabbable checkboxes.
/// Each option's `detail` becomes its visible and accessible hint.
#[must_use]
pub struct CheckboxGroup<'a> {
    theme: &'a Theme,
    key: String,
    label: String,
    description: Option<String>,
    options: Vec<ComboboxOption>,
    selected: HashSet<String>,
    orientation: Orientation,
    disabled: bool,
    toggle: Option<Check>,
}

impl Theme {
    pub fn checkbox_group(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
    ) -> CheckboxGroup<'_> {
        CheckboxGroup {
            theme: self,
            key: key.into(),
            label: label.into(),
            description: None,
            options: Vec::new(),
            selected: HashSet::new(),
            orientation: Orientation::Vertical,
            disabled: false,
            toggle: None,
        }
    }
}

impl CheckboxGroup<'_> {
    pub fn description(mut self, text: impl Into<String>) -> Self {
        self.description = Some(text.into());
        self
    }

    pub fn options(mut self, items: impl IntoIterator<Item = ComboboxOption>) -> Self {
        self.options.extend(items);
        self
    }

    pub fn selected(mut self, values: impl IntoIterator<Item = impl AsRef<str>>) -> Self {
        self.selected = values
            .into_iter()
            .map(|value| value.as_ref().to_owned())
            .collect();
        self
    }

    pub fn orientation(mut self, orientation: Orientation) -> Self {
        self.orientation = orientation;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Receives the activated option's ID and requested next checked state.
    pub fn on_toggle<S: 'static>(
        mut self,
        handler: impl Fn(&mut S, &str, bool, &mut Tx) + 'static,
    ) -> Self {
        self.toggle = Some(Rc::new(move |s, id, value, tx| {
            handler(s.downcast::<S>(), id, value, tx)
        }));
        self
    }

    pub fn build(self) -> El {
        let mut group = stack(self.orientation)
            .key(&self.key)
            .role("group")
            .label(self.label)
            .disabled(self.disabled);
        if let Some(description) = self.description {
            group = group.description(description);
        }
        if self.orientation == Orientation::Horizontal {
            group = group.gap(SPACE_4).flex_wrap();
        }
        for option in self.options {
            let id = option.id;
            let checked = self.selected.contains(&id);
            let mut item = self
                .theme
                .checkbox(format!("{}-item-{id}", self.key), option.label, checked)
                .disabled(self.disabled || option.disabled);
            if let Some(handler) = self.toggle.clone() {
                item = item.on_toggle(TxHandler::from_erased(move |s, tx| {
                    handler(s, &id, !checked, tx)
                }));
            }
            let check = item.build();
            group = group.child(if option.detail.is_empty() {
                check
            } else {
                col()
                    .gap(SPACE_0_5)
                    .child(check.description(&option.detail))
                    .child(
                        self.theme
                            .description(option.detail)
                            .pl(SPACE_8)
                            .a11y_hidden(),
                    )
            });
        }
        group
    }
}
