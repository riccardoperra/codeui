use crate::{
    LABEL, Theme,
    foundation::motion::{self, FAST},
    stack,
    tokens::*,
};
use rune::{Cursor, El, IntoPressHandler, Orientation, TxHandler, row, text};
use rune_headless::{Segmented, Toggle};

/// A controlled pressed button. The label stays constant in both states.
#[must_use]
pub struct ToggleButton<'a> {
    theme: &'a Theme,
    key: String,
    label: String,
    pressed: bool,
    disabled: bool,
    toggle: Option<TxHandler>,
}

impl Theme {
    pub fn toggle_button(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        pressed: bool,
    ) -> ToggleButton<'_> {
        ToggleButton {
            theme: self,
            key: key.into(),
            label: label.into(),
            pressed,
            disabled: false,
            toggle: None,
        }
    }

    /// A row of pressed buttons. Per-item selection supports multiple values.
    /// Set `selected_id` on the group to use a single value.
    pub fn toggle_group(&self, key: impl Into<String>, label: impl Into<String>) -> Segmented {
        self.toggle_group_oriented(key, label, Orientation::Horizontal)
    }

    /// Arrow navigation moves focus only. Space, Return and pointer presses
    /// use the group's `on_select` handler.
    pub fn toggle_group_oriented(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        orientation: Orientation,
    ) -> Segmented {
        let t = *self;
        let key = key.into();
        let mut container = stack(orientation)
            .gap(SPACE_1)
            .padding(SPACE_1)
            .radius(t.radius(RADIUS_CARD))
            .fill(t.island);
        if orientation == Orientation::Horizontal {
            container = container.flex_wrap().w_fit();
        }
        Segmented::new(&key)
            .as_toggle()
            .label(label)
            .orientation(orientation)
            .container(motion::instant_keys(container))
            .render_item(move |state| {
                t.toggle_face(
                    state.label,
                    state.selected,
                    state.disabled || state.aria_disabled,
                )
                .key(format!("{key}-item-{}", state.id))
                .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
            })
    }

    fn toggle_face(&self, label: &str, pressed: bool, disabled: bool) -> El {
        let ink = if disabled {
            self.disabled
        } else if pressed {
            self.on_brand_soft
        } else {
            self.text
        };
        let face = row()
            .min_h(self.control_height())
            .center()
            .px(SPACE_3)
            .radius(self.radius(RADIUS_MD))
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, self.focus)
            .fill(if pressed { self.brand_soft } else { self.field })
            .child(text(label).font(LABEL).color(ink).a11y_hidden());
        if disabled {
            return face;
        }
        let face = face
            .cursor(Cursor::Pointer)
            .press_scale(0.97)
            .press_motion(FAST, FAST);
        if pressed {
            face
        } else {
            self.hover_fill(face, self.field_hover)
        }
    }
}

impl ToggleButton<'_> {
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn on_toggle<M>(mut self, handler: impl IntoPressHandler<M>) -> Self {
        self.toggle = Some(motion::activation(handler.into_tx_handler()));
        self
    }

    pub fn build(self) -> El {
        let face = self
            .theme
            .toggle_face(&self.label, self.pressed, self.disabled)
            .key(self.key)
            .w_fit();
        let mut toggle = Toggle::new(self.pressed, face)
            .label(self.label)
            .disabled(self.disabled);
        if let Some(handler) = self.toggle {
            toggle = toggle.on_toggle_handler(handler);
        }
        toggle.build()
    }
}
