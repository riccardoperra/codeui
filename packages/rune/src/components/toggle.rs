//! Shared controlled state, label, and hit target for binary controls.
mod checkbox;
mod switch;

use crate::{Density, LABEL, Theme, foundation::motion, headless, tokens::*};
use rune::{Cursor, El, IntoPressHandler, TxHandler, row, text};

enum Kind {
    Switch,
    Checkbox,
}

/// The value is supplied by the app. A toggle reports activation without mutating it.
#[must_use]
pub struct Toggle<'a> {
    theme: &'a Theme,
    key: String,
    label: String,
    checked: bool,
    kind: Kind,
    disabled: bool,
    toggle: Option<TxHandler>,
}

impl<'a> Toggle<'a> {
    fn new(theme: &'a Theme, key: String, label: String, checked: bool, kind: Kind) -> Self {
        Self {
            theme,
            key,
            label,
            checked,
            kind,
            disabled: false,
            toggle: None,
        }
    }

    /// Keep the current value visible while preventing activation.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Update the value in your app state when the user activates the control.
    pub fn on_toggle<M>(mut self, handler: impl IntoPressHandler<M>) -> Self {
        self.toggle = Some(motion::activation(handler.into_tx_handler()));
        self
    }

    /// Build the control with the mark and label in a single hit target.
    pub fn build(self) -> El {
        let t = self.theme;
        let (mark, style) = match self.kind {
            Kind::Switch => (switch::track(t, self.checked), LABEL),
            Kind::Checkbox => (
                checkbox::mark(t, self.checked, self.disabled),
                rune::TextStyle {
                    weight: WEIGHT_NORMAL,
                    ..LABEL
                },
            ),
        };
        let target = match t.density {
            Density::Touch => t.control_height(),
            _ => HEIGHT_XS,
        };
        let content = row()
            .key(self.key)
            .w_fit()
            .min_h(target)
            .center_y()
            .gap(SPACE_2)
            .child(mark.animated_changes().a11y_hidden())
            .child(text(&self.label).font(style).color(t.text).a11y_hidden());
        let content = if self.disabled {
            content.layer_opacity(0.4)
        } else {
            content.cursor(Cursor::Pointer)
        };
        match self.kind {
            Kind::Switch => {
                let mut control = headless::Switch::new(self.checked, content)
                    .label(self.label)
                    .disabled(self.disabled);
                if let Some(handler) = self.toggle {
                    control = control.on_toggle_handler(handler);
                }
                control.build()
            }
            Kind::Checkbox => {
                let mut control = headless::Checkbox::new(self.checked, content)
                    .label(self.label)
                    .disabled(self.disabled);
                if let Some(handler) = self.toggle {
                    control = control.on_toggle_handler(handler);
                }
                control.build()
            }
        }
    }
}
