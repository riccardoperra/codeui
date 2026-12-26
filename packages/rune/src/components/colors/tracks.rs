use super::{Change, ColorChannel, ColorOutcome, ColorPlane, Hsva, change, paint, target};
use crate::{Theme, tokens::*};
use rune::{Cursor, Drag, DragHandler, El, Key, KeyHandler, Orientation, Phase, StepHandler, el};
use rune_headless::{ColorPicker, Slider, color_picker::clamp_unit, slider::SliderChangePhase};
use std::f32::consts::FRAC_PI_2;
use std::rc::Rc;

// The wheel matches the 40-unit track and 30% band in ColorWheel.css.
const DIAMETER: f32 = SPACE_1 * 40.;
const BAND: f32 = 0.30;

/// A two-channel color plane. Left/Right move X, Up/Down move Y.
#[must_use]
pub struct ColorArea<'a> {
    control: Control<'a>,
    plane: ColorPlane,
}

/// A horizontal or vertical single-channel gradient.
#[must_use]
pub struct ColorSlider<'a> {
    control: Control<'a>,
    channel: ColorChannel,
    orientation: Orientation,
}

/// A circular hue slider. Red is on the right and hue increases clockwise.
#[must_use]
pub struct ColorWheel<'a> {
    control: Control<'a>,
    diameter: f32,
}

struct Control<'a> {
    theme: &'a Theme,
    key: String,
    label: String,
    value: Hsva,
    disabled: bool,
    change: Option<Change>,
}

impl Theme {
    /// Start a saturation/brightness area. Use [`ColorArea::plane`] for HSL or RGB.
    pub fn color_area(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        value: Hsva,
    ) -> ColorArea<'_> {
        ColorArea {
            control: Control::new(self, key, label, value),
            plane: ColorPlane::default(),
        }
    }

    /// Start a slider that holds every other channel constant.
    pub fn color_slider(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        value: Hsva,
        channel: ColorChannel,
    ) -> ColorSlider<'_> {
        ColorSlider {
            control: Control::new(self, key, label, value),
            channel,
            orientation: Orientation::Horizontal,
        }
    }

    /// Start a hue wheel that wraps at red when stepped.
    pub fn color_wheel(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        value: Hsva,
    ) -> ColorWheel<'_> {
        ColorWheel {
            control: Control::new(self, key, label, value),
            diameter: DIAMETER,
        }
    }
}

impl<'a> Control<'a> {
    fn new(
        theme: &'a Theme,
        key: impl Into<String>,
        label: impl Into<String>,
        value: Hsva,
    ) -> Self {
        Self {
            theme,
            key: key.into(),
            label: label.into(),
            value: Hsva::from_hsv(value.hsv(), value.a),
            disabled: false,
            change: None,
        }
    }

    fn face(&self, body: El) -> El {
        let body = body.instant_changes().key(&self.key);
        if self.disabled {
            body.layer_opacity(0.4)
        } else {
            body.cursor(Cursor::Pointer)
        }
    }

    // Expose the actual channel range to assistive technology, including
    // byte precision on the RGB planes.
    fn slider(&self, face: El, channel: ColorChannel) -> El {
        let base = self.value;
        let value = channel.value(base);
        let mut slider = Slider::new(&self.key, value.round())
            .label(&self.label)
            .value_text(channel.formatted(base))
            .range(0.0..=channel.max())
            .step(1.)
            .disabled(self.disabled)
            .content(face);
        if let Some(change) = self.change.clone() {
            slider = slider.on_change_phase_handler(Rc::new(move |s, value, phase, tx| {
                let kind = match phase {
                    SliderChangePhase::Live => ColorOutcome::Live,
                    SliderChangePhase::Commit => ColorOutcome::Commit,
                    SliderChangePhase::Cancel => ColorOutcome::Cancel,
                };
                change(s, channel.with_value(base, value as f32), kind, tx);
            }));
        }
        slider.build()
    }

    // Rune's headless plane normally packs two floats into a single scratch
    // value. Preserve all four channels so cancelling any gesture restores the
    // exact original HSVA, even after an intermediate gray or black frame.
    fn drag(
        &self,
        body: El,
        thumb: (f32, f32),
        accepts: impl Fn(&Drag) -> bool + 'static,
        sample: impl Fn(Hsva, f32, f32) -> Hsva + 'static,
    ) -> El {
        let value = self.value;
        let Some(change) = self.change.clone().filter(|_| !self.disabled) else {
            return body;
        };
        body.on_drag_handler(DragHandler::from_erased(move |s, drag: &mut Drag, tx| {
            if !accepts(drag) {
                return;
            }
            if drag.phase == Phase::Down {
                drag.set_data_rect([value.h, value.s, value.v, value.a]);
                let dx = drag.x - thumb.0 * drag.w;
                let dy = drag.y - thumb.1 * drag.h;
                if dx.hypot(dy) <= SPACE_2 {
                    drag.set_data_xy([dx, dy]);
                }
            }
            let [h, sat, v, a] = drag.data_rect();
            let start = Hsva { h, s: sat, v, a };
            let [dx, dy] = drag.data_xy();
            let next = sample(
                start,
                clamp_unit((drag.x - dx) / drag.w),
                clamp_unit((drag.y - dy) / drag.h),
            );
            let (next, outcome) = match drag.phase {
                Phase::Up if drag.cancelled() => (start, ColorOutcome::Cancel),
                Phase::Up => (next, ColorOutcome::Commit),
                _ => (next, ColorOutcome::Live),
            };
            tx.instant();
            change(s, next, outcome, tx);
        }))
    }
}

macro_rules! track_options {
    () => {
        /// Make the track unavailable to pointer, keyboard and accessibility actions.
        pub fn disabled(mut self, disabled: bool) -> Self {
            self.control.disabled = disabled;
            self
        }

        /// Store the supplied value on every event, including cancellation.
        /// Use [`ColorOutcome::Commit`] to record an undo step.
        pub fn on_change<S: 'static>(
            mut self,
            f: impl Fn(&mut S, Hsva, ColorOutcome) + 'static,
        ) -> Self {
            self.control.change = Some(change(f));
            self
        }
    };
}

impl ColorArea<'_> {
    track_options!();

    /// Choose a channel pair. X increases to the right, Y increases upward.
    pub fn plane(mut self, plane: ColorPlane) -> Self {
        self.plane = plane;
        self
    }

    /// Build a fluid 4:3 control with one focus stop and both values announced.
    pub fn build(self) -> El {
        let Self { control: c, plane } = self;
        let (x, y) = plane.coordinates(c.value);
        let thumb = (x, 1. - y);
        let face = c.face(
            paint::plane(c.theme, plane, c.value)
                .w_full()
                .aspect_ratio(4. / 3.)
                .min_h(target(c.theme))
                .child(paint::thumb(c.theme, thumb.0, thumb.1, c.value)),
        );
        let base = c.value;
        let (a, b) = plane.axes();
        let mut area = if plane == ColorPlane::SaturationBrightness {
            let mut picker = ColorPicker::with_alpha(base).disabled(c.disabled);
            if let Some(change) = c.change.clone() {
                picker = picker.on_hsv_event(move |s, next, outcome, tx| {
                    change(s, next.with_alpha(base.a), outcome, tx);
                });
            }
            picker.wire_plane(face).label(&c.label)
        } else {
            let labels = match plane {
                ColorPlane::RedGreen => ("Red", "green"),
                ColorPlane::RedBlue => ("Red", "blue"),
                ColorPlane::GreenBlue => ("Green", "blue"),
                _ => ("Saturation", "lightness"),
            };
            c.slider(face, a).a11y_value(format!(
                "{} {}, {} {}",
                labels.0,
                a.formatted(base),
                labels.1,
                b.formatted(base)
            ))
        };
        // Rune's default plane snaps both axes to whole percentages. Preserve
        // untouched channels, e.g. brightness after editing an exact hex code.
        if let Some(change) = c.change.clone().filter(|_| !c.disabled) {
            let live = std::cell::Cell::new(base);
            area = area.on_key_handler(KeyHandler::from_erased(move |s, event, tx| {
                if event.mods.cmd || event.mods.ctrl || event.mods.alt {
                    return false;
                }
                let step = if event.mods.shift { 10. } else { 1. };
                let (channel, delta) = match event.key {
                    Key::Left => (a, -step),
                    Key::Right => (a, step),
                    Key::Up => (b, step),
                    Key::Down => (b, -step),
                    Key::PageUp => (b, 10.),
                    Key::PageDown => (b, -10.),
                    _ => return false,
                };
                let current = live.get();
                let next = channel.with_value(current, channel.value(current).round() + delta);
                live.set(next);
                change(s, next, ColorOutcome::Commit, tx);
                true
            }));
        }
        c.drag(
            area,
            thumb,
            |_| true,
            move |v, x, y| plane.color(v, x, 1. - y),
        )
    }
}

impl ColorSlider<'_> {
    track_options!();

    /// Vertical tracks increase from bottom to top.
    pub fn orientation(mut self, orientation: Orientation) -> Self {
        self.orientation = orientation;
        self
    }

    /// Build the gradient, checkerboard for alpha and adjustable thumb.
    pub fn build(self) -> El {
        let Self {
            control: c,
            channel,
            orientation,
        } = self;
        let base = c.value;
        let hit = target(c.theme);
        let value = channel.value(base);
        let frac = value / channel.max();
        let vertical = orientation == Orientation::Vertical;
        let thumb = if vertical {
            (0.5, 1. - frac)
        } else {
            (frac, 0.5)
        };
        let strip = paint::strip(c.theme, base, channel, hit / 2., vertical);
        let strip = if vertical {
            strip.size(hit, SPACE_8 * 4.)
        } else {
            strip.w_full().h(hit)
        };
        let face = c.face(strip.child(paint::thumb(c.theme, thumb.0, thumb.1, base)));
        let slider = c.slider(face.orientation(orientation), channel);
        let slider = shift_arrows(&c, slider, channel, false);
        c.drag(
            slider,
            thumb,
            |_| true,
            move |v, x, y| {
                let position = if vertical { 1. - y } else { x };
                channel.with_value(v, position * channel.max())
            },
        )
    }
}

impl ColorWheel<'_> {
    track_options!();

    /// Change the circular track diameter in logical points.
    pub fn diameter(mut self, diameter: f32) -> Self {
        if diameter.is_finite() {
            self.diameter = diameter.max(target(self.control.theme) * 2.);
        }
        self
    }

    /// Build the circular gradient and a thumb on its centerline.
    pub fn build(self) -> El {
        let Self {
            control: c,
            diameter,
        } = self;
        let base = c.value;
        let radius = diameter / 2.;
        let inner = radius * (1. - BAND);
        let (sin, cos) = base.h.to_radians().sin_cos();
        let offset = (1. - BAND / 2.) / 2.;
        let thumb = (0.5 + cos * offset, 0.5 + sin * offset);
        let spectrum = paint::layer()
            .radius(radius)
            .conic_gradient([0.5, 0.5], FRAC_PI_2, paint::hue_stops())
            .cutout_circle([radius, radius], inner, inner);
        let face = c.face(
            el().size(diameter, diameter)
                .radius(radius)
                .child(spectrum)
                .child(paint::thumb(c.theme, thumb.0, thumb.1, base)),
        );
        let mut picker = ColorPicker::with_alpha(base).disabled(c.disabled);
        if let Some(change) = c.change.clone() {
            picker = picker.on_hsv_event(move |s, next, outcome, tx| {
                change(s, next.with_alpha(base.a), outcome, tx);
            });
        }
        let mut wheel = picker.wire_hue(face).label(&c.label);
        if let Some(change) = c.change.clone().filter(|_| !c.disabled) {
            let live = picker.live_hsv();
            wheel = wheel.on_step_handler(StepHandler::from_erased(move |s, delta, tx| {
                let mut next = live.get();
                next.h = (next.h.round() + delta as f32).rem_euclid(360.);
                live.set(next);
                change(s, next.with_alpha(base.a), ColorOutcome::Commit, tx);
            }));
        }
        let wheel = shift_arrows(&c, wheel, ColorChannel::Hue, true);
        // Avoid activating a wheel from its empty center or corners. Once
        // grabbed, keep tracking the angle even outside the painted band.
        let inner_hit = inner.min(radius - target(c.theme)).max(radius / 4.);
        let on_ring = move |d: &Drag| {
            let distance = (d.start_x - radius).hypot(d.start_y - radius);
            (inner_hit..=radius).contains(&distance)
        };
        c.drag(wheel, thumb, on_ring, move |v, x, y| {
            if x == 0.5 && y == 0.5 {
                return v;
            }
            let h = (y - 0.5).atan2(x - 0.5).to_degrees().rem_euclid(360.);
            Hsva { h, ..v }
        })
    }
}

fn shift_arrows(c: &Control<'_>, body: El, channel: ColorChannel, wrap: bool) -> El {
    let Some(change) = c.change.clone().filter(|_| !c.disabled) else {
        return body;
    };
    let base = c.value;
    body.on_key_handler(KeyHandler::from_erased(move |s, event, tx| {
        if !event.mods.shift || event.mods.cmd || event.mods.alt || event.mods.ctrl {
            return false;
        }
        let delta = match event.key {
            Key::Left | Key::Down => -10.,
            Key::Right | Key::Up => 10.,
            _ => return false,
        };
        let next = channel.value(base).round() + delta;
        let next = if wrap {
            next.rem_euclid(channel.max())
        } else {
            next
        };
        change(s, channel.with_value(base, next), ColorOutcome::Commit, tx);
        true
    }))
}
