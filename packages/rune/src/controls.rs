use crate::{Density, LABEL, Theme, headless, tokens::*};
use rune::{
    Color, Cursor, Curve, El, IconSource, IntoPressHandler, Shape, Spring, TxHandler, el, icon,
    row, text,
};

const FAST: Curve = Curve::tween(MOTION_FAST, EASE_OUT);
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
            face.cursor(Cursor::Pointer)
                .hover_fill(hover)
                .press_fill(active)
                .press_scale(0.97)
                .hover_motion(FAST, FAST)
                .press_motion(FAST, FAST)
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
            .child(mark.a11y_hidden())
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
                    if !self.disabled {
                        return control.build().chain_on_press(TxHandler::any(|tx| {
                            if tx.by_keys() {
                                tx.instant();
                            }
                        }));
                    }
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
    el().key("track")
        .size(WIDTH, HEIGHT)
        .radius(HEIGHT / 2.)
        .fill(if checked { t.brand } else { t.track })
        .motion(Spring::new(MOTION_FAST, 0.))
        .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
        .child(thumb)
}

fn checkbox_mark(t: &Theme, checked: bool, disabled: bool) -> El {
    let frame = el()
        .key("box")
        .size(SPACE_6, SPACE_6)
        .center()
        .radius(t.radius(RADIUS_MD * 0.6))
        .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus);
    let (frame, hover) = if checked {
        let mark = Shape::new().stroke([[3., 8.], [6.5, 11.5], [13.5, 4.5]], 2., t.on_brand);
        (
            frame
                .fill(t.brand)
                .child(el().size(SPACE_4, SPACE_4).shape(mark)),
            t.brand_hover,
        )
    } else {
        (frame.border(2., t.muted), t.field)
    };
    if disabled {
        frame
    } else {
        frame.hover_fill(hover).hover_motion(FAST, FAST)
    }
}
