use crate::{
    Theme,
    foundation::motion::{PANEL, instant_keys},
    tokens::*,
};
use rune::{Anim, Curve, El, Key, Phase, SwipeEdge, Transition, col, el, row};
use rune_headless::{
    Dialog, DrawerEvent, DrawerState, SheetDetent, SheetEvent, SheetMetrics, SheetState,
    dialog_focus_shield,
};

const SLIDE: Anim = Curve::tween_proportional(MOTION_SLOW, EASE_DRAWER);

fn sliding_layer(offset: [f32; 2], travel: [f32; 2]) -> El {
    // The full-window layer owns exit. Move it by the panel's size only.
    col()
        .offset(offset[0], offset[1])
        .offset_motion(PANEL)
        .transition(Transition::offset(travel[0], travel[1]))
        .transition_motion(SLIDE, PANEL)
}

impl Theme {
    fn sliding_scrim(&self, opacity: f32) -> El {
        el().fill(self.scrim)
            .opacity(opacity)
            .transition(Transition::opacity())
            .transition_motion(SLIDE, PANEL)
    }

    /// A modal side drawer with a grab area on the inner edge. The headless
    /// model resolves width, side, drag progress, overscroll and release velocity.
    /// Call `.focus_return(...).build(overlays)` like [`Theme::dialog`].
    pub fn drawer<S: 'static>(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        width: f32,
        state: &DrawerState,
        access: fn(&mut S) -> &mut DrawerState,
        content: El,
    ) -> Dialog {
        let key = key.into();
        let config = state.config();
        let w = config.panel_width(width);
        let left = config.effective_edge() == SwipeEdge::Left;
        let hit = self.control_height();
        let grip = row()
            .key(format!("{key}-drag"))
            .h_full()
            .w(hit)
            .center()
            .a11y_hidden()
            .child(
                el().size(SPACE_1, SPACE_8)
                    .radius(SPACE_0_5)
                    .fill(self.muted),
            )
            .on_drag(move |s: &mut S, d, tx| {
                let now = d.time();
                let event = match d.phase {
                    Phase::Down => DrawerEvent::DragStart {
                        opening: false,
                        now,
                    },
                    Phase::Move => DrawerEvent::DragMove {
                        dx: d.dx,
                        panel_width: w,
                        now,
                    },
                    Phase::Up if d.cancelled() => DrawerEvent::DragCancel,
                    Phase::Up => DrawerEvent::DragEnd {
                        dx: d.dx,
                        panel_width: w,
                        now,
                        velocity_x: Some(d.velocity()[0]),
                    },
                };
                if d.phase != Phase::Up {
                    tx.instant();
                }
                drop(access(s).step(event));
            });
        let inner = row().w_full().h_full();
        let body = col().min_w(0.).grow(1.).padding(SPACE_4).child(content);
        let inner = if left {
            inner.child(body).child(grip)
        } else {
            inner.child(grip).child(body)
        };
        let panel = self
            .floating(RADIUS_CARD, 0.)
            .w(w)
            .h_full()
            .pin(
                left.then_some(0.),
                Some(0.),
                (!left).then_some(0.),
                Some(0.),
            )
            .child(dialog_focus_shield())
            .child(inner);
        Dialog::new(key)
            .label(label)
            .open(state.is_visible())
            .scrim(self.sliding_scrim(state.scrim_opacity()))
            .layer_box(sliding_layer(
                [state.visual_offset_x(w), 0.],
                [state.closed_offset_x(w), 0.],
            ))
            .on_close(move |s: &mut S| drop(access(s).close()))
            .content(instant_keys(panel))
    }

    /// A bottom sheet with medium and large stops. Arrow keys, Enter and
    /// assistive activation on the handle change the stop. Escape closes it.
    pub fn sheet<S: 'static>(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        metrics: SheetMetrics,
        state: &SheetState,
        access: fn(&mut S) -> &mut SheetState,
        content: El,
    ) -> Dialog {
        let key = key.into();
        let layout = metrics.layout(state.detent(), state.config());
        let adjustable = state.config().has_both_detents();
        let dismissible = state.config().dismissible;
        let grip = row()
            .key(format!("{key}-drag"))
            .w_full()
            .h(self.control_height())
            .center()
            .child(
                el().size(SPACE_8, SPACE_1)
                    .radius(SPACE_0_5)
                    .fill(self.muted)
                    .a11y_hidden(),
            )
            .on_drag(move |s: &mut S, d, tx| {
                let now = d.time();
                let event = match d.phase {
                    Phase::Down => SheetEvent::DragStart { metrics, now },
                    Phase::Move => SheetEvent::DragMove {
                        dy: d.dy,
                        metrics,
                        now,
                    },
                    Phase::Up if d.cancelled() => SheetEvent::DragCancel,
                    Phase::Up => SheetEvent::DragEnd {
                        dy: d.dy,
                        metrics,
                        now,
                    },
                };
                if d.phase != Phase::Up {
                    tx.instant();
                }
                drop(access(s).step(event));
            });
        let grip = if adjustable {
            grip.role("button")
                .label("Resize sheet")
                .focusable(true)
                .press_on_return()
                .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, self.focus)
                .expanded(state.detent() == SheetDetent::Large)
                .on_press(move |s: &mut S| drop(access(s).toggle_detent()))
                .on_key(move |s: &mut S, event, _| {
                    if !event.mods.is_empty() {
                        return false;
                    }
                    let detent = match event.key {
                        Key::Up | Key::End => SheetDetent::Large,
                        Key::Down | Key::Home => SheetDetent::Medium,
                        _ => return false,
                    };
                    drop(access(s).set_detent(detent));
                    true
                })
        } else {
            grip.a11y_hidden()
        };
        // Grow from the bottom when pulled up. Translating a fixed-height
        // surface would leave a hole beneath it on the way to the large stop.
        let drag = state.visual_drag_dy(metrics);
        let body = col()
            .grow(1.)
            .min_h(0.)
            .pl(SPACE_4 + layout.content_left_padding)
            .pr(SPACE_4 + layout.content_right_padding)
            .pb(layout.content_bottom_padding)
            .child(content);
        let panel = self
            .floating(RADIUS_CARD, 0.)
            .pin(Some(0.), None, Some(0.), Some(layout.bottom_offset))
            .h(layout.height - drag.min(0.))
            .frame_motion(PANEL)
            .clip_rounded(self.radius(RADIUS_CARD))
            .child(dialog_focus_shield())
            .child(grip)
            .child(body);
        Dialog::new(key)
            .label(label)
            .open(state.is_open())
            .close_disabled(!dismissible)
            .scrim(self.sliding_scrim(state.scrim_opacity(metrics)))
            .layer_box(sliding_layer(
                [0., drag.max(0.)],
                [0., layout.height + layout.bottom_offset],
            ))
            .on_close(move |s: &mut S| drop(access(s).close()))
            .content(instant_keys(panel))
    }
}
