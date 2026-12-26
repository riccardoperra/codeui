use super::target;
use crate::{Density, Theme, stack, tokens::*};
use rune::{Cursor, Direction, El, Icon, Key, KeyHandler, Orientation, PointerEvent, el, icon};
use rune_headless::{Notify, RadioGroup, RadioItem};
use std::rc::Rc;

// Reuse the web Rating's 24-unit star with the same 1.75-unit stroke.
macro_rules! star {
    ($name:literal, $fill:literal) => {
        Icon {
            name: $name,
            view: 24.,
            body: concat!(
                r#"<path fill=""#, $fill,
                r#"" stroke="currentColor" stroke-width="1.75" d="M11.48 3.5a.56.56 0 0 1 1.04 0l2.12 5.11a.56.56 0 0 0 .48.35l5.52.44c.5.04.7.66.32.99l-4.2 3.6a.56.56 0 0 0-.18.56l1.28 5.38a.56.56 0 0 1-.84.61l-4.73-2.89a.56.56 0 0 0-.58 0l-4.73 2.89a.56.56 0 0 1-.84-.61l1.28-5.38a.56.56 0 0 0-.18-.56l-4.2-3.6a.56.56 0 0 1 .32-.99l5.52-.44a.56.56 0 0 0 .48-.35z"/>"#
            ),
        }
    };
}
static OUTLINE: Icon = star!("codeui-star", "none");
static FILLED: Icon = star!("codeui-star-filled", "currentColor");

type Hover = Box<dyn Fn(El, u8, bool, Orientation) -> El>;

/// A single roving radio group. The chosen radio announces a fractional
/// value when half-star input is enabled.
#[must_use]
pub struct Rating<'a> {
    theme: &'a Theme,
    key: String,
    label: String,
    value: f32,
    count: u8,
    half: bool,
    disabled: bool,
    read_only: bool,
    orientation: Orientation,
    label_item: Box<dyn Fn(f32) -> String>,
    change: Option<Notify<f32>>,
    hover: Option<Hover>,
    preview: Option<f32>,
}

impl Theme {
    /// Start a five-star rating. Use zero for an unrated item.
    pub fn rating(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        value: f32,
    ) -> Rating<'_> {
        Rating {
            theme: self,
            key: key.into(),
            label: label.into(),
            value,
            count: 5,
            half: false,
            disabled: false,
            read_only: false,
            orientation: Orientation::Horizontal,
            label_item: Box::new(|n| format!("{n} {}", if n == 1. { "star" } else { "stars" })),
            change: None,
            preview: None,
            hover: None,
        }
    }
}

fn rating_at(index: u8, half: bool, orientation: Orientation, point: Option<PointerEvent>) -> f32 {
    let first_half = point.is_some_and(|p| match orientation {
        Orientation::Horizontal => p.x < p.w / 2.,
        Orientation::Vertical => p.y < p.h / 2.,
    });
    f32::from(index) - if half && first_half { 0.5 } else { 0. }
}

impl Rating<'_> {
    /// Change the number of items, with a minimum of one.
    pub fn count(mut self, count: u8) -> Self {
        self.count = count.max(1);
        self
    }

    /// Allow half-star pointer and keyboard increments.
    pub fn allow_half(mut self, allow: bool) -> Self {
        self.half = allow;
        self
    }

    /// Stack the stars vertically or horizontally.
    pub fn orientation(mut self, orientation: Orientation) -> Self {
        self.orientation = orientation;
        self
    }

    /// Override the accessible name of each star.
    pub fn item_label(mut self, label: impl Fn(f32) -> String + 'static) -> Self {
        self.label_item = Box::new(label);
        self
    }

    /// Keep a displayed score focusable without changing it.
    pub fn read_only(mut self, read_only: bool) -> Self {
        self.read_only = read_only;
        self
    }

    /// Remove the entire group from Tab order.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Store the value selected by pointer, keyboard or an assistive action.
    pub fn on_change<S: 'static>(mut self, f: impl Fn(&mut S, f32) + 'static) -> Self {
        self.change = Some(Rc::new(move |s, next, _| f(s.downcast::<S>(), next)));
        self
    }

    /// Preview the hovered range using app-owned state. The callback receives
    /// `None` on leave and never changes the committed radio selection.
    pub fn preview<S: 'static>(
        mut self,
        value: Option<f32>,
        f: impl Fn(&mut S, Option<f32>) + 'static,
    ) -> Self {
        self.preview = value;
        let f = Rc::new(f);
        self.hover = Some(Box::new(move |el, n, half, orientation| {
            let enter = f.clone();
            let leave = f.clone();
            el.on_pointer_move_local(move |s: &mut S, point, _| {
                if !point.touch() {
                    enter(s, Some(rating_at(n, half, orientation, Some(point))));
                }
            })
            .on_hover_change(move |s: &mut S, over, _| {
                if !over {
                    leave(s, None);
                }
            })
        }));
        self
    }

    fn item(&self, n: u8, score: f32, interactive: bool) -> El {
        let t = self.theme;
        let hit = target(t);
        let mut face = el()
            .size(hit, hit)
            .center()
            .key(format!("{}-{n}", self.key))
            .radius(t.radius(RADIUS_BADGE))
            .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus);
        let fraction = (score + 1. - f32::from(n)).clamp(0., 1.);
        let mut mark = el()
            .size(SPACE_5, SPACE_5)
            .a11y_hidden()
            .child(icon(&OUTLINE, SPACE_5).color(t.track));
        let fill = icon(&FILLED, SPACE_5).color(t.brand);
        if fraction > 0. {
            mark = mark.child(
                el().key("fill")
                    .absolute(0., 0.)
                    .size(SPACE_5 * fraction, SPACE_5)
                    .clip_x()
                    .child(fill.absolute(0., 0.)),
            );
        }
        if interactive {
            face = face.cursor(Cursor::Pointer);
            if t.density != Density::Touch {
                if let Some(hover) = &self.hover {
                    face = hover(face, n, self.half, self.orientation);
                } else {
                    face = face.hover_group_pointer();
                    mark = mark.child(
                        icon(&FILLED, SPACE_5)
                            .color(t.brand)
                            .absolute(0., 0.)
                            .group_opacity(0., 1.),
                    );
                }
            }
        }
        face.child(mark)
    }

    /// Build the rating. Home and End reach the first and last star.
    pub fn build(self) -> El {
        let step = if self.half { 0.5 } else { 1. };
        let maximum = f32::from(self.count);
        let score = |value: f32| (value.max(0.).min(maximum) / step).round() * step;
        let current = score(self.value);
        let checked = (current.ceil() as usize).checked_sub(1);
        let interactive = !self.read_only && !self.disabled;
        let visible = if interactive && self.theme.density != Density::Touch {
            score(self.preview.unwrap_or(current))
        } else {
            current
        };
        let items = (1..=self.count).map(|n| {
            let selected = checked == Some(usize::from(n - 1));
            let label = (self.label_item)(if selected { current } else { f32::from(n) });
            RadioItem::new(n.to_string(), label).visual(self.item(n, visible, interactive))
        });
        let mut group = RadioGroup::new(&self.key)
            .label(&self.label)
            .orientation(self.orientation)
            .container(
                stack(self.orientation)
                    .gap(SPACE_0_5)
                    .w_fit()
                    .instant_changes(),
            )
            .items(items)
            .selected_opt(checked)
            .wrap(false)
            .disabled(self.disabled);
        let Some(change) = self.change.filter(|_| interactive) else {
            let group = group.build().read_only(self.read_only);
            return if self.disabled {
                group.layer_opacity(0.4)
            } else {
                group
            };
        };
        let (orientation, half) = (self.orientation, self.half);
        let activate = change.clone();
        group = group.on_select_handler(Rc::new(move |s, i, _, tx| {
            // Space on the selected radio confirms its announced score. A
            // pointer can still choose the other half of the same star.
            if tx.press_point().is_none() && checked == Some(i) {
                return;
            }
            let next = rating_at(i as u8 + 1, half, orientation, tx.press_point());
            tx.instant();
            activate(s, next, tx);
        }));
        let key = self.key;
        group
            .build()
            .on_key_preview_handler(KeyHandler::from_erased(move |s, ev, tx| {
                if ev.mods.cmd || ev.mods.ctrl || ev.mods.alt {
                    return false;
                }
                let rtl = tx.key_direction() == Direction::Rtl;
                let next = match ev.key {
                    Key::Home => 1.,
                    Key::End => maximum,
                    Key::Up => current - step,
                    Key::Down => current + step,
                    Key::Left | Key::Right if (ev.key == Key::Left) != rtl => current - step,
                    Key::Left | Key::Right => current + step,
                    _ => return false,
                }
                .clamp(0., maximum);
                tx.instant();
                tx.focus(format!("{key}-{}", next.ceil().max(1.)), true);
                if next != current {
                    change(s, next, tx);
                }
                true
            }))
    }
}
