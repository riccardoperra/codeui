use crate::{Theme, foundation::motion::PANEL, tokens::*};
use rune::{Anim, Curve, Edge, El, Transition, Tx, row};
use rune_headless::{Toast, ToastEffect, ToastEvent, ToastRegion, ToastStack, toast::VISIBLE};

const RISE: Anim = Curve::tween_proportional(MOTION_RISE, EASE_OUT);

impl Theme {
    /// Compose an individual status toast. The returned Rune builder owns
    /// live announcement, focus, hover and Escape handling.
    pub fn toast(&self, key: impl Into<String>, label: impl Into<String>, content: El) -> Toast {
        let panel = self
            .floating(RADIUS_CARD, SPACE_3)
            .fill(self.toast)
            .gap(SPACE_2)
            .child(content)
            .transition(Transition::move_edge(Edge::Bottom))
            .transition_motion(RISE, PANEL);
        Toast::new(key).label(label).content(panel)
    }
    /// Position a named group of notices above the bottom-right gutter.
    pub fn toast_region(&self, label: impl Into<String>) -> ToastRegion {
        ToastRegion::new()
            .label(label)
            .gap(SPACE_2)
            .pin(None, None, Some(SPACE_4), Some(SPACE_4))
    }
}

/// An app-owned queue of single-line notifications. Render with
/// [`Theme::toaster`] and call [`Toaster::poll`] from the app's poll hook.
#[derive(Default)]
pub struct Toaster {
    notices: ToastStack<String>,
    hovered: bool,
    focused: bool,
}

impl Toaster {
    /// Show or replace a keyed notice. `None` keeps it until explicitly dismissed.
    pub fn show(
        &mut self,
        key: impl Into<String>,
        message: impl Into<String>,
        seconds: Option<f64>,
        tx: &mut Tx,
    ) {
        self.event(
            ToastEvent::Shown {
                key: key.into(),
                options: message.into(),
                secs: seconds,
                now: tx.clock(),
            },
            tx,
        );
    }
    pub fn is_empty(&self) -> bool {
        self.notices.entries().is_empty()
    }
    pub fn len(&self) -> usize {
        self.notices.entries().len()
    }
    pub fn clear(&mut self, tx: &mut Tx) {
        self.event(
            ToastEvent::Dismissed {
                id: None,
                now: tx.clock(),
            },
            tx,
        );
    }

    /// Drive expiration from the runtime clock. A scheduled wake replaces per-frame ticks.
    pub fn poll(&mut self, tx: &mut Tx) -> bool {
        let now = tx.clock();
        if self.notices.next_due().is_some_and(|due| due <= now) {
            self.event(ToastEvent::Tick { now }, tx);
            true
        } else {
            false
        }
    }

    fn interaction(&mut self, tx: &mut Tx) {
        let now = tx.clock();
        self.event(
            if self.hovered || self.focused {
                ToastEvent::PointerOver { now }
            } else {
                ToastEvent::PointerLeft { now }
            },
            tx,
        );
    }
    fn event(&mut self, event: ToastEvent<String>, tx: &mut Tx) {
        for effect in self.notices.step(event) {
            if let ToastEffect::WakeAt(due) = effect {
                tx.wake_at(due);
            }
        }
        if self.is_empty() && (self.hovered || self.focused) {
            self.hovered = false;
            self.focused = false;
            drop(
                self.notices
                    .step(ToastEvent::PointerLeft { now: tx.clock() }),
            );
        }
    }
}

impl Theme {
    /// Stack the newest three toasts in the bottom corner. Hover and focus
    /// reveal the previous messages and pause the queue's countdown.
    pub fn toaster<S: 'static>(
        &self,
        key: &str,
        label: &str,
        viewport_width: f32,
        state: &Toaster,
        access: fn(&mut S) -> &mut Toaster,
        overlays: &mut Vec<El>,
    ) {
        if state.is_empty() {
            return;
        }
        let width = (viewport_width - 2. * SPACE_4).clamp(0., 360.);
        let height = self.control_height() + 2. * SPACE_3;
        let mut region = self
            .toast_region(label)
            .key(key)
            .on_hover_change(move |s: &mut S, hover, tx| {
                let queue = access(s);
                queue.hovered = hover;
                queue.interaction(tx);
            })
            .on_focus_within_change(move |s: &mut S, focus, tx| {
                let queue = access(s);
                queue.focused = focus;
                queue.interaction(tx);
            });
        let mut total = height;
        let entries = state.notices.entries();
        for entry in &entries[entries.len().saturating_sub(VISIBLE)..] {
            let id = entry.id;
            let Some(pos) = state.notices.place(id, |_| height) else {
                continue;
            };
            let dismiss = move |s: &mut S, tx: &mut Tx| {
                access(s).event(
                    ToastEvent::Dismissed {
                        id: Some(id),
                        now: tx.clock(),
                    },
                    tx,
                );
            };
            let content = if pos.content {
                let close = self
                    .icon_button(format!("{key}-{id}-close"), "Dismiss", &crate::icons::CLOSE)
                    .on_press(dismiss)
                    .build();
                row()
                    .center_y()
                    .gap(SPACE_2)
                    .child(
                        self.text(&entry.options)
                            .truncate()
                            .grow(1.)
                            .min_w(0.)
                            .color(self.on_toast)
                            .a11y_hidden(),
                    )
                    .child(close)
            } else {
                rune::el().a11y_hidden()
            };
            let mut toast = self
                .toast(format!("{key}-{id}"), &entry.options, content)
                .on_escape(dismiss)
                .build()
                .pin(Some(0.), None, Some(0.), Some(0.))
                .h(height)
                .origin(0.5, 0.)
                .scale(pos.scale)
                .scale_motion(RISE)
                .offset(0., -pos.lift)
                .offset_motion(RISE);
            if !pos.content {
                toast = toast
                    .fill(self.toast.mix(self.page, pos.index as f32 * 0.25))
                    .inert()
                    .a11y_hidden();
            }
            total = total.max(height + pos.lift);
            region = region.toast(toast);
        }
        overlays.push(region.build().w(width).h(total).hit());
    }
}
