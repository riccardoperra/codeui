use crate::{Theme, tokens::*};
use rune::{Cursor, Direction, El, Key, Orientation, Phase, col, el, row};
use std::ops::RangeInclusive;

/// The first pane's extent in logical points. Preserve the last open size when
/// Enter collapses the pane and restore it on the next Enter.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct PaneSize {
    extent: f32,
    restore: Option<f32>,
}
impl PaneSize {
    pub fn new(extent: f32) -> Self {
        Self {
            extent: extent.max(0.),
            restore: None,
        }
    }
    pub fn extent(self) -> f32 {
        self.extent
    }
    fn toggle(self, min: f32, max: f32) -> Self {
        if let Some(previous) = self.restore {
            Self::new(previous.clamp(min, max))
        } else if self.extent <= min {
            Self::new(max)
        } else {
            Self {
                extent: min,
                restore: Some(self.extent),
            }
        }
    }
}

/// A two-pane split. Nest splits to support more than two panes.
#[must_use]
pub struct Resizable {
    theme: Theme,
    key: String,
    label: String,
    axis: Orientation,
    size: PaneSize,
    min: f32,
    max: f32,
    step: f32,
}
impl Theme {
    /// Set an inclusive range that leaves room for the second pane and the handle.
    /// The axis is the direction in which the user moves the separator.
    pub fn resizable(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        axis: Orientation,
        size: PaneSize,
        range: RangeInclusive<f32>,
    ) -> Resizable {
        let min = if range.start().is_finite() {
            range.start().max(0.)
        } else {
            0.
        };
        let max = if range.end().is_finite() {
            range.end().max(min)
        } else {
            min
        };
        let size = PaneSize {
            extent: size.extent.clamp(min, max),
            ..size
        };
        Resizable {
            theme: *self,
            key: key.into(),
            label: label.into(),
            axis,
            size,
            min,
            max,
            step: SPACE_2,
        }
    }
}
impl Resizable {
    pub fn step(mut self, step: f32) -> Self {
        if step.is_finite() && step > 0. {
            self.step = step;
        }
        self
    }
    /// The callback's last argument is true when the change is committed.
    pub fn build<S: 'static>(
        self,
        first: El,
        second: El,
        change: impl Fn(&mut S, PaneSize, bool) + Copy + 'static,
    ) -> El {
        let t = self.theme;
        let (size, min, max, step) = (self.size, self.min, self.max, self.step);
        let horizontal = self.axis == Orientation::Horizontal;
        let (mut panes, handle, orientation) = if horizontal {
            (
                row(),
                row()
                    .w(t.control_height())
                    .h_full()
                    .cursor(Cursor::ResizeColumn),
                Orientation::Vertical,
            )
        } else {
            (
                col(),
                col()
                    .h(t.control_height())
                    .w_full()
                    .cursor(Cursor::ResizeRow),
                Orientation::Horizontal,
            )
        };
        let grip = if horizontal {
            el().size(SPACE_1, SPACE_6)
        } else {
            el().size(SPACE_6, SPACE_1)
        };
        let primary = format!("{}-primary", self.key);
        let handle = handle
            .key(format!("{}-handle", self.key))
            .role("separator")
            .label(self.label)
            .orientation(orientation)
            .focusable(true)
            .hit()
            .center()
            .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
            .focus_ring_radius(t.radius(RADIUS_SM))
            .range_value(size.extent.into(), min.into(), max.into())
            .range_step(step.into())
            .a11y_value(format!("{:.0} pt", size.extent))
            .child(grip.radius(SPACE_0_5).fill(t.muted).a11y_hidden())
            .on_key(move |s: &mut S, e, tx| {
                if !e.mods.is_empty() {
                    return false;
                }
                let delta = if horizontal && tx.key_direction() == Direction::Rtl {
                    -step
                } else {
                    step
                };
                let value = match e.key {
                    Key::Home => min,
                    Key::End => max,
                    Key::Left if horizontal => size.extent - delta,
                    Key::Right if horizontal => size.extent + delta,
                    Key::Down if !horizontal => size.extent + delta,
                    Key::Up if !horizontal => size.extent - delta,
                    // Rune's default step handler treats both axes as a slider.
                    // A splitter must only move on its own axis.
                    Key::Left | Key::Right | Key::Up | Key::Down => {
                        tx.live_only();
                        return true;
                    }
                    Key::Enter => {
                        if !tx.key_repeat() {
                            change(s, size.toggle(min, max), true);
                        }
                        return true;
                    }
                    _ => return false,
                };
                change(s, PaneSize::new(value.clamp(min, max)), true);
                true
            })
            .on_step(move |s: &mut S, delta, _| {
                let value = size.extent + step * delta as f32;
                change(s, PaneSize::new(value.clamp(min, max)), true);
            })
            .on_set_value(move |s: &mut S, v, _| {
                if v.is_finite() {
                    change(s, PaneSize::new((v as f32).clamp(min, max)), true)
                }
            })
            .on_drag(move |s: &mut S, drag, tx| {
                if drag.phase == Phase::Down {
                    drag.data = size.extent;
                    return;
                }
                tx.instant();
                let delta = if drag.cancelled() {
                    0.
                } else if !horizontal {
                    drag.dy
                } else if tx.key_direction() == Direction::Rtl {
                    -drag.dx
                } else {
                    drag.dx
                };
                change(
                    s,
                    PaneSize::new((drag.data + delta).clamp(min, max)),
                    drag.phase == Phase::Up,
                );
            });
        let handle = if size.extent > 0. {
            handle.controls(&primary)
        } else {
            handle
        };
        let mut a = col().key(primary).role("group").clip_soft(0.);
        let b = col()
            .key(format!("{}-secondary", self.key))
            .grow(1.)
            .min_w(0.)
            .min_h(0.)
            .clip_soft(0.)
            .child(second);
        if size.extent == 0. {
            a = a.inert().a11y_hidden();
        } else {
            a = a.child(first);
        }
        a = if horizontal {
            a.w(size.extent).h_full()
        } else {
            a.h(size.extent).w_full()
        };
        panes = panes
            .key(self.key)
            .child(a)
            .child(t.hover_fill(handle, t.field_hover));
        panes.child(b)
    }
}
