use crate::{
    LABEL, Theme,
    foundation::motion::{self, PANEL},
    icons,
    tokens::*,
};
use rune::{Cursor, El, IntoPressHandler, KeyHandler, TxHandler, col, icon, row, text};
use rune_headless::{Disclosure, RovingFocus, RovingOutcome};
use std::rc::Rc;

/// A single controlled disclosure. Keep the key stable to reverse a moving panel.
#[must_use]
pub struct Collapsible {
    theme: Theme,
    key: String,
    label: String,
    open: bool,
    disabled: bool,
    content: El,
    change: Option<TxHandler>,
}

/// A set of disclosures. The application chooses single or multiple expansion
/// by updating one or more items from their toggle handlers.
#[must_use]
pub struct Accordion {
    key: String,
    label: String,
    items: Vec<Collapsible>,
}
impl Theme {
    pub fn collapsible(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        open: bool,
        content: El,
    ) -> Collapsible {
        Collapsible {
            theme: *self,
            key: key.into(),
            label: label.into(),
            open,
            content,
            disabled: false,
            change: None,
        }
    }

    pub fn accordion(&self, key: impl Into<String>, label: impl Into<String>) -> Accordion {
        Accordion {
            key: key.into(),
            label: label.into(),
            items: Vec::new(),
        }
    }
}
impl Collapsible {
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    pub fn on_toggle<M>(mut self, handler: impl IntoPressHandler<M>) -> Self {
        self.change = Some(motion::activation(handler.into_tx_handler()));
        self
    }
    pub fn build(self) -> El {
        self.view(None)
    }
    fn view(self, nav: Option<KeyHandler>) -> El {
        let t = self.theme;
        let ink = if self.disabled { t.disabled } else { t.text };
        let angle = if self.open {
            std::f32::consts::FRAC_PI_2
        } else {
            0.
        };
        let chevron = icon(&icons::RIGHT, SPACE_4)
            .key("chevron")
            .color(ink)
            .rotate(angle)
            .rotate_motion(PANEL)
            .a11y_hidden();
        let mut face = row()
            .h(t.control_height())
            .center_y()
            .w_full()
            .gap(SPACE_2)
            .px(SPACE_2)
            .radius(t.radius(RADIUS_SM))
            .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
            .child(chevron)
            .child(
                text(&self.label)
                    .truncate()
                    .grow(1.)
                    .font(LABEL)
                    .color(ink)
                    .a11y_hidden(),
            );
        if !self.disabled {
            face = t.hover_fill(face.cursor(Cursor::Pointer), t.field_hover);
        }
        let mut control = Disclosure::new(&self.key, self.open)
            .label(&self.label)
            .disabled(self.disabled)
            .trigger(motion::instant_keys(face));
        if let Some(handler) = self.change {
            control = control.on_toggle_handler(handler);
        }
        let (mut trigger, region) = control.build_parts();
        if let Some(nav) = nav {
            trigger = trigger.on_key_handler(nav);
        }
        // Maintain identity while the layout interpolates intrinsic height.
        // Remove input, focus and accessibility immediately when collapsing.
        let panel = region
            .unwrap_or_else(|| {
                col()
                    .key(format!("{}-content", self.key))
                    .inert()
                    .a11y_hidden()
            })
            .animated_height_auto(self.open, PANEL)
            .opacity(if self.open { 1. } else { 0. })
            .opacity_motion(PANEL)
            .child(self.content);
        col()
            .role("group")
            .key(self.key)
            .child(trigger)
            .child(panel)
    }
}
impl Accordion {
    pub fn item(mut self, item: Collapsible) -> Self {
        self.items.push(item);
        self
    }
    pub fn build(self) -> El {
        let targets: Rc<[_]> = self
            .items
            .iter()
            .map(|item| (format!("{}-trigger", item.key), item.disabled))
            .collect();
        let mut root = col().role("group").key(self.key).label(self.label);
        for (index, item) in self.items.into_iter().enumerate() {
            let targets = Rc::clone(&targets);
            let nav = KeyHandler::any(move |event, tx| {
                let mut nav = RovingFocus::vertical()
                    .active(Some(index))
                    .type_ahead_enabled(false);
                if let RovingOutcome::Moved(i) = nav.handle_key(
                    event,
                    tx.key_direction(),
                    tx.clock(),
                    targets.len(),
                    |_| "",
                    |i| targets[i].1,
                ) {
                    tx.focus(&targets[i].0, true);
                    true
                } else {
                    false
                }
            });
            root = root.child(item.view(Some(nav)));
        }
        root
    }
}
