use crate::{Theme, tokens::*};
use rune::{Direction, El, Key, PointerEvent, Tx, col, el, row};

/// Colour and height encode the state independently.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum CheckState {
    Ok,
    Warning,
    Failed,
    Missing,
}

pub struct Check {
    pub state: CheckState,
    pub label: String,
}
impl Check {
    /// Include the date and state, for example "Friday, check failed".
    pub fn new(state: CheckState, label: impl Into<String>) -> Self {
        Self {
            state,
            label: label.into(),
        }
    }
}

#[must_use]
pub struct Tracker {
    theme: Theme,
    key: String,
    label: String,
    summary: String,
    items: Vec<Check>,
    active: Option<usize>,
}

impl Theme {
    /// Read-only history. The caller owns the optional inspected index.
    pub fn tracker(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        summary: impl Into<String>,
        items: impl IntoIterator<Item = Check>,
    ) -> Tracker {
        Tracker {
            theme: *self,
            key: key.into(),
            label: label.into(),
            summary: summary.into(),
            items: items.into_iter().collect(),
            active: None,
        }
    }
}
impl Tracker {
    pub fn inspected(mut self, index: Option<usize>) -> Self {
        self.active = index.filter(|&i| i < self.items.len());
        self
    }
    /// Report pointer, keyboard and assistive inspection. Escape restores the summary
    /// and is consumed only while a mark is being inspected.
    pub fn on_inspect<S: 'static>(
        self,
        change: impl Fn(&mut S, Option<usize>) + Copy + 'static,
    ) -> El {
        let t = self.theme;
        let active = self.active;
        let len = self.items.len();
        let value = active.map_or(self.summary.as_str(), |i| self.items[i].label.as_str());
        let header = row()
            .center_y()
            .gap(SPACE_2)
            .child(t.text(&self.label).truncate().grow(1.))
            .child(t.description(value));
        if len == 0 {
            return header;
        }
        let last = len - 1;
        let inspect = move |s: &mut S, point: PointerEvent, tx: &mut Tx| {
            if point.w <= 0. {
                return;
            }
            let fraction = (point.x / point.w).clamp(0., 1.);
            let fraction = if tx.key_direction() == Direction::Rtl {
                1. - fraction
            } else {
                fraction
            };
            let i = ((fraction * len as f32) as usize).min(last);
            if active != Some(i) {
                change(s, Some(i));
            } else {
                tx.live_only();
            }
        };
        let mut marks = row()
            .key(self.key)
            .role("slider")
            .label(self.label)
            .range_value((active.unwrap_or(last) + 1) as f64, 1., len as f64)
            .range_step(1.)
            .a11y_value(value)
            .focusable(true)
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
            .focus_ring_radius(t.radius(RADIUS_SM))
            .h(t.control_height())
            .w_full()
            .center_y()
            .on_key(move |s: &mut S, ev, tx| {
                if !ev.mods.is_empty() {
                    return false;
                }
                let (prev, next) = if tx.key_direction() == Direction::Rtl {
                    (Key::Right, Key::Left)
                } else {
                    (Key::Left, Key::Right)
                };
                let index = match &ev.key {
                    Key::Home => Some(0),
                    Key::End => Some(last),
                    Key::Escape if active.is_some() => None,
                    k if *k == prev || *k == Key::Down => {
                        Some(active.unwrap_or(len).saturating_sub(1))
                    }
                    k if *k == next || *k == Key::Up => {
                        Some((active.unwrap_or(last) + 1).min(last))
                    }
                    _ => return false,
                };
                change(s, index);
                true
            })
            // The inspected index is adjustable. The underlying data stays read-only.
            .on_set_value(move |s: &mut S, value, _| {
                if value.is_finite() {
                    change(s, Some(value.round().clamp(1., len as f64) as usize - 1));
                }
            })
            .on_step(move |s: &mut S, delta, _| {
                let i = active.unwrap_or(len).saturating_add_signed(delta as isize);
                change(s, Some(i.min(last)));
            })
            .on_pointer_move_local(inspect)
            .on_press(move |s: &mut S, tx: &mut Tx| {
                if let Some(point) = tx.press_point() {
                    inspect(s, point, tx);
                } else {
                    change(s, Some(active.unwrap_or(last)));
                }
            })
            .on_hover_change(move |s: &mut S, over, _| {
                if !over {
                    change(s, None);
                }
            })
            .on_focus_change(move |s: &mut S, focus, _| {
                if !focus {
                    change(s, None);
                }
            });
        for (i, item) in self.items.iter().enumerate() {
            let (ink, h) = match item.state {
                CheckState::Failed => (t.error, SPACE_6),
                CheckState::Warning => (t.caution, SPACE_5),
                CheckState::Ok => (t.text, SPACE_4),
                CheckState::Missing => (t.track, SPACE_2),
            };
            let mark = el().w_full().h(h).radius(t.radius(RADIUS_BADGE)).fill(ink);
            let mark = if active.is_none_or(|a| a == i) {
                mark
            } else {
                mark.opacity(0.55)
            };
            marks = marks.child(
                row()
                    .key(i.to_string())
                    .grow(1.)
                    .min_w(0.)
                    .w(0.)
                    .center()
                    .child(mark.w_frac(0.8))
                    .a11y_hidden(),
            );
        }
        col().gap(SPACE_1).child(header.a11y_hidden()).child(marks)
    }
}
