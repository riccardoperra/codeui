use crate::{Density, Theme, headless, tokens::*};
use rune::{Color, Cursor, El, Shadow, el, row};
use std::ops::RangeInclusive;

const THUMB: f32 = SPACE_4;
const BORDER_STRONG: f32 = 2.0;
const DISABLED_OPACITY: f32 = 0.4;

impl Theme {
    /// Start a slider with an app-owned value and an inclusive range.
    pub fn slider(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        value: f32,
        range: RangeInclusive<f32>,
    ) -> Slider<'_> {
        Slider {
            theme: self,
            control: headless::Slider::new(key, value).range(range).label(label),
            disabled: false,
        }
    }
}

/// A single-value slider with a pointer target spanning the track.
#[must_use]
pub struct Slider<'a> {
    theme: &'a Theme,
    control: headless::Slider,
    disabled: bool,
}

impl Slider<'_> {
    /// Prevent pointer and keyboard changes while retaining the current value.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Set the increment used for dragging and keyboard adjustments.
    pub fn step(mut self, step: f32) -> Self {
        self.control = self.control.step(step);
        self
    }

    /// Announce a formatted value such as a measurement with units.
    pub fn value_text(mut self, text: impl Into<String>) -> Self {
        self.control = self.control.value_text(text);
        self
    }

    /// The last argument is false during a drag and true when the interaction ends.
    pub fn on_change<S: 'static>(mut self, change: impl Fn(&mut S, f32, bool) + 'static) -> Self {
        self.control = self.control.on_change(change);
        self
    }

    /// Build the labelled track, fill and thumb.
    pub fn build(self) -> El {
        let t = self.theme;
        let hit = match t.density {
            Density::Touch => t.control_height(),
            _ => HEIGHT_XS,
        };
        let slider = self.control.knob_size(hit).disabled(self.disabled);
        let spec = slider.spec();
        let frac = spec.frac(spec.value);

        let line = el()
            .grow(1.)
            .h(SPACE_0_5)
            .radius(SPACE_0_5 / 2.)
            .fill(t.track)
            .child(
                el().w_frac(frac)
                    .h_full()
                    .radius(SPACE_0_5 / 2.)
                    .fill(t.brand),
            );
        let knob = el()
            .size(THUMB, THUMB)
            .radius(THUMB / 2.)
            .fill(t.on_brand)
            .border(BORDER_STRONG, t.brand)
            .box_shadow(Shadow {
                x: 0.,
                y: 1.,
                blur: 2.,
                spread: 0.,
                color: Color::srgba(0x0000004d),
                inset: false,
            })
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus);

        let mut control = row()
            .w_full()
            .h(hit)
            .center_y()
            .instant_changes()
            .child(
                row()
                    .absolute(0., 0.)
                    .w_full()
                    .h(hit)
                    .px(hit / 2.)
                    .center_y()
                    .child(line),
            )
            .child(el().grow(frac))
            .child(el().size(hit, hit).center().child(knob))
            .child(el().grow(1. - frac));
        control = if self.disabled {
            control.layer_opacity(DISABLED_OPACITY)
        } else {
            control.cursor(Cursor::Pointer)
        };
        slider.content(control).build()
    }
}
