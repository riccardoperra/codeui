use crate::{
    LABEL, Theme,
    foundation::motion::{self, FAST},
    headless,
    tokens::*,
};
use rune::{Cursor, El, IconSource, IntoPressHandler, TxHandler, icon, row, text};

/// Inkstone draws icons in controls at 16px.
const ICON_SIZE: f32 = SPACE_4;

impl Theme {
    /// Start a button with a visible label and a stable key.
    pub fn button(&self, key: impl Into<String>, label: impl Into<String>) -> Button<'_> {
        Button {
            theme: self,
            key: key.into(),
            label: label.into(),
            glyph: None,
            intent: Intent::Neutral,
            disabled: false,
            press: None,
        }
    }

    /// A square button that shows `glyph` and is announced by `label`.
    /// Wrap the built button in [`Theme::tooltip`] with the same label so pointer users can read it.
    pub fn icon_button(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        glyph: impl Into<IconSource>,
    ) -> Button<'_> {
        Button {
            glyph: Some(glyph.into()),
            ..self.button(key, label)
        }
    }
}

enum Intent {
    Neutral,
    Primary,
    Destructive,
}

/// A text or icon button built with [`Theme::button`] or [`Theme::icon_button`].
#[must_use]
pub struct Button<'a> {
    theme: &'a Theme,
    key: String,
    label: String,
    glyph: Option<IconSource>,
    intent: Intent,
    disabled: bool,
    press: Option<TxHandler>,
}

impl Button<'_> {
    /// Use the brand colour for the primary action.
    pub fn primary(mut self) -> Self {
        self.intent = Intent::Primary;
        self
    }

    /// Confirm a destructive action inside an alert dialog.
    pub fn destructive(mut self) -> Self {
        self.intent = Intent::Destructive;
        self
    }

    /// Keep the action visible and prevent activation when disabled.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Handle pointer, keyboard and accessibility activation.
    pub fn on_press<M>(mut self, handler: impl IntoPressHandler<M>) -> Self {
        self.press = Some(motion::activation(handler.into_tx_handler()));
        self
    }

    /// Build the labelled button with the configured interaction handlers.
    pub fn build(self) -> El {
        let t = self.theme;
        let (fill, hover, active, ink) = match self.intent {
            Intent::Primary if !self.disabled => {
                (t.brand, t.brand_hover, t.brand_active, t.on_brand)
            }
            Intent::Destructive if !self.disabled => {
                (t.danger, t.danger_hover, t.danger_active, t.on_danger)
            }
            _ => (t.neutral, t.neutral_hover, t.neutral_active, t.on_neutral),
        };
        let height = t.control_height();
        let face = row()
            .key(self.key)
            .h(height)
            .center()
            .radius(t.radius(RADIUS_MD))
            .fill(fill)
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus);
        let face = match self.glyph {
            Some(glyph) => face
                .w(height)
                .child(icon(glyph, ICON_SIZE).key("glyph").color(ink).a11y_hidden()),
            None => face
                .w_fit()
                .px(SPACE_4)
                .child(text(&self.label).font(LABEL).color(ink).a11y_hidden()),
        };
        let face = if self.disabled {
            face.layer_opacity(0.5)
        } else {
            let face = face
                .cursor(Cursor::Pointer)
                .press_fill(active)
                .press_scale(0.97)
                .press_motion(FAST, FAST);
            t.hover_fill(face, hover)
        };
        let mut button = headless::Button::new(face)
            .label(self.label)
            .disabled(self.disabled);
        if let Some(handler) = self.press {
            button = button.on_press(handler);
        }
        button.build()
    }
}
