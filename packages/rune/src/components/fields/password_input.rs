use super::{action_size, field_box, field_icon};
use crate::{Theme, parts::icons, tokens::*};
use rune::{Align, Autofill, El, SecretInput, Tx, secret_input};
use rune_headless::{Button, TextField};

impl Theme {
    /// A password editor backed by Rune's protected [SecretInput].
    /// The visibility button masks the value again when focus leaves the group.
    pub fn password_input<S: 'static>(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        secret: &SecretInput,
        access: fn(&mut S) -> &mut SecretInput,
    ) -> PasswordInput<'_, S> {
        let key = key.into();
        let editor = secret_input(secret, self.input_style())
            .align_y(Align::Center)
            .grow(1.)
            .shrink()
            .min_w(0.)
            .h(self.control_height())
            .px(SPACE_3)
            .no_focus_ring();
        PasswordInput {
            theme: self,
            input: TextField::wrap(editor).single_line().key(&key).label(label),
            key,
            access,
            revealed: secret.is_revealed(),
            disabled: false,
            autofill: Autofill::CurrentPassword,
            visibility_label: "Show password".into(),
        }
    }
}

/// A single-line password with a keyboard-accessible visibility toggle.
/// Submit from the app state with [SecretInput::expose_secret] or [SecretInput::take_secret].
#[must_use]
pub struct PasswordInput<'a, S> {
    theme: &'a Theme,
    input: TextField,
    key: String,
    access: fn(&mut S) -> &mut SecretInput,
    revealed: bool,
    disabled: bool,
    autofill: Autofill,
    visibility_label: String,
}

impl<S: 'static> PasswordInput<'_, S> {
    /// Set the localized accessible name of the visibility toggle.
    pub fn visibility_label(mut self, name: impl Into<String>) -> Self {
        self.visibility_label = name.into();
        self
    }

    pub fn placeholder(mut self, placeholder: impl Into<String>) -> Self {
        self.input = self.input.placeholder(placeholder, self.theme.muted);
        self
    }

    pub fn description(mut self, description: impl Into<String>) -> Self {
        self.input = self.input.description(description);
        self
    }

    pub fn autofill(mut self, hint: Autofill) -> Self {
        self.autofill = hint;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn read_only(mut self, read_only: bool) -> Self {
        self.input = self.input.read_only(read_only);
        self
    }

    pub fn required(mut self, required: bool) -> Self {
        self.input = self.input.required(required);
        self
    }

    pub fn invalid(mut self, invalid: bool) -> Self {
        self.input = self.input.invalid(invalid);
        self
    }

    pub fn on_change(mut self, change: impl Fn(&mut S, &mut Tx) + 'static) -> Self {
        self.input = self.input.on_change(change);
        self
    }

    pub fn on_submit(mut self, submit: impl Fn(&mut S, &mut Tx) + 'static) -> Self {
        self.input = self.input.on_submit(submit);
        self
    }

    pub fn build(self) -> El {
        let t = self.theme;
        let access = self.access;
        let toggle_key = format!("{}-visibility", self.key);
        let glyph = if self.revealed {
            &icons::EYE_OFF
        } else {
            &icons::EYE
        };
        let face = field_icon(t, glyph, self.disabled)
            .key(&toggle_key)
            .preserve_focus_on_press(true);
        let toggle = Button::new(face)
            .label(self.visibility_label)
            .controls(self.key)
            .pressed(self.revealed)
            .disabled(self.disabled)
            .on_press(move |s: &mut S| {
                access(s).toggle_visibility();
            })
            .build();

        let mut input = self
            .input
            .disabled(self.disabled)
            .build()
            .color(if self.disabled { t.disabled } else { t.text })
            .autofill(self.autofill);
        let mut group = field_box(t)
            .focus_within_ring_except(toggle_key)
            .pr((t.control_height() - action_size(t)) / 2.);
        if !self.disabled {
            input = input.on_secret_edit(access);
            group = group.on_focus_within_change(move |s: &mut S, focused, _| {
                if !focused {
                    access(s).set_revealed(false);
                }
            });
        }
        group.child(input).child(toggle)
    }
}
