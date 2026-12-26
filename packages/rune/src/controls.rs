use crate::{
    Density, LABEL, Theme, headless,
    motion::{self, FAST},
    tokens::*,
};
use rune::{
    Color, Cursor, El, IconSource, IntoPressHandler, Shape, TxHandler, el, icon, row, text,
};

/// Inkstone draws icons in controls at 16px.
const ICON_SIZE: f32 = SPACE_4;

impl Theme {
    pub fn button(&self, key: impl Into<String>, label: impl Into<String>) -> Button<'_> {
        Button {
            theme: self,
            key: key.into(),
            label: label.into(),
            glyph: None,
            primary: false,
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

    pub fn switch(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        checked: bool,
    ) -> Toggle<'_> {
        Toggle::new(self, key.into(), label.into(), checked, Kind::Switch)
    }

    pub fn checkbox(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        checked: bool,
    ) -> Toggle<'_> {
        Toggle::new(self, key.into(), label.into(), checked, Kind::Checkbox)
    }
}

#[must_use]
pub struct Button<'a> {
    theme: &'a Theme,
    key: String,
    label: String,
    glyph: Option<IconSource>,
    primary: bool,
    disabled: bool,
    press: Option<TxHandler>,
}

impl Button<'_> {
    pub fn primary(mut self) -> Self {
        self.primary = true;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn on_press<M>(mut self, handler: impl IntoPressHandler<M>) -> Self {
        self.press = Some(handler.into_tx_handler());
        self
    }

    pub fn build(self) -> El {
        let t = self.theme;
        let (fill, hover, active, ink) = if self.primary && !self.disabled {
            (t.brand, t.brand_hover, t.brand_active, t.on_brand)
        } else {
            (t.neutral, t.neutral_hover, t.neutral_active, t.on_neutral)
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
            if !self.disabled {
                return button.build().chain_on_press(motion::instant_activation());
            }
        }
        button.build()
    }
}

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

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn on_toggle<M>(mut self, handler: impl IntoPressHandler<M>) -> Self {
        self.toggle = Some(handler.into_tx_handler());
        self
    }

    pub fn build(self) -> El {
        let t = self.theme;
        let (mark, style) = match self.kind {
            Kind::Switch => (switch_track(t, self.checked), LABEL),
            Kind::Checkbox => (
                checkbox_mark(t, self.checked, self.disabled),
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
        let interactive = self.toggle.is_some() && !self.disabled;
        let control = match self.kind {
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
        };
        if interactive {
            control.chain_on_press(motion::instant_activation())
        } else {
            control
        }
    }
}

fn switch_track(t: &Theme, checked: bool) -> El {
    const WIDTH: f32 = 36.;
    const HEIGHT: f32 = SPACE_5 + SPACE_0_5;
    const THUMB: f32 = SPACE_4;
    let inset = (HEIGHT - THUMB) / 2.;
    let travel = if checked { WIDTH - HEIGHT } else { 0. };
    let thumb = el()
        .key("thumb")
        .size(THUMB, THUMB)
        .radius(THUMB / 2.)
        .absolute(inset, inset)
        .offset(travel, 0.)
        .offset_motion(FAST)
        .fill(t.on_brand)
        .shadow(1., 2., Color::BLACK.alpha(0.3));
    // Crossfade the on colour on the same timed curve as the thumb. Rune's
    // inherited fill animation accepts springs only.
    let active = el()
        .key("active")
        .absolute(0., 0.)
        .size(WIDTH, HEIGHT)
        .radius(HEIGHT / 2.)
        .fill(t.brand)
        .opacity(if checked { 1. } else { 0. })
        .opacity_motion(FAST);
    el().key("track")
        .size(WIDTH, HEIGHT)
        .radius(HEIGHT / 2.)
        .fill(t.track)
        .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
        .child(active)
        .child(thumb)
}

fn checkbox_mark(t: &Theme, checked: bool, disabled: bool) -> El {
    let radius = t.radius(RADIUS_MD * 0.6);
    let mut frame = el()
        .key("box")
        .size(SPACE_6, SPACE_6)
        .center()
        .radius(radius)
        .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus);
    let opacity = if checked { 1. } else { 0. };
    let mut border = el()
        .key("unchecked")
        .size(SPACE_6, SPACE_6)
        .absolute(0., 0.)
        .radius(radius)
        .border(2., t.muted)
        .opacity(1. - opacity)
        .opacity_motion(FAST);
    let mut fill = el()
        .key("checked")
        .size(SPACE_6, SPACE_6)
        .absolute(0., 0.)
        .radius(radius)
        .fill(t.brand)
        .scale(if checked { 1. } else { 0.5 })
        .scale_motion(FAST)
        .opacity(opacity)
        .opacity_motion(FAST);
    if !disabled && t.density != Density::Touch {
        frame = frame.hover_group_pointer();
        border = border.group_fill(t.field).group_motion(FAST, FAST);
        fill = fill.group_fill(t.brand_hover).group_motion(FAST, FAST);
    }
    let mark = Shape::new().stroke([[3., 8.], [6.5, 11.5], [13.5, 4.5]], 2., t.on_brand);
    frame.child(border).child(fill).child(
        el().key("check")
            .size(SPACE_4, SPACE_4)
            .shape(mark)
            .opacity(opacity)
            .opacity_motion(FAST),
    )
}
