use crate::{Theme, foundation::motion::instant_keys, parts::floating};
use rune::{El, HasPopup, PointerPress, Transition};
use rune_headless::{Dismiss, FloatingPlacement, Menu, MenuItem, Placement};

/// Window-space point captured on secondary activation, including Menu and Shift+F10.
#[derive(Clone, Copy, Debug, Default)]
pub struct ContextMenuState {
    point: Option<PointerPress>,
}
impl ContextMenuState {
    pub fn is_open(&self) -> bool {
        self.point.is_some()
    }
    pub fn close(&mut self) {
        self.point = None;
    }
}

#[must_use]
pub struct ContextMenu {
    theme: Theme,
    key: String,
    menu: Menu,
    trigger: El,
}

impl Theme {
    /// Keep the trigger's primary action. Rune supplies a position for mouse,
    /// long-press and keyboard activation through the same secondary handler.
    pub fn context_menu(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        trigger: El,
    ) -> ContextMenu {
        let key = key.into();
        ContextMenu {
            theme: *self,
            menu: Menu::new(&key).label(label),
            key,
            trigger,
        }
    }
}
impl ContextMenu {
    pub fn item(mut self, item: MenuItem) -> Self {
        self.menu = self.menu.item(item);
        self
    }
    pub fn items(mut self, items: impl IntoIterator<Item = MenuItem>) -> Self {
        self.menu = self.menu.items(items);
        self
    }
    pub fn build<S: 'static>(
        self,
        state: &ContextMenuState,
        access: fn(&mut S) -> &mut ContextMenuState,
        choose: impl Fn(&mut S, &str) + 'static,
        overlays: &mut Vec<El>,
    ) -> El {
        let key = &self.key;
        let mut trigger = self.trigger;
        if trigger.key_ref().is_none() {
            trigger = trigger.key(format!("{key}-trigger"));
        }
        let anchor = trigger.key_ref().unwrap_or(key).to_owned();
        trigger = instant_keys(trigger)
            .focusable(true)
            .has_popup(HasPopup::Menu)
            .expanded(state.is_open())
            .on_secondary_press(move |s: &mut S, point, _| access(s).point = Some(point));
        if let Some(point) = state.point {
            let surface = self
                .theme
                .styled_menu(self.menu)
                .on_choose(move |s: &mut S, _, id| {
                    access(s).close();
                    choose(s, id);
                })
                .build()
                .focus_return(&anchor);
            let surface =
                Dismiss::modal(format!("{key}-scrim"), move |s: &mut S| access(s).close())
                    .transition(Transition::none())
                    .mount_anchored(surface, &anchor, overlays);
            let pos = FloatingPlacement::new(Placement::BottomStart).gap(0.);
            let popup = pos.apply_rect(surface, [point.x, point.y, 0., 0.]);
            overlays.push(floating::anchored(popup));
            trigger = trigger.controls(format!("{key}-menu"));
        }
        trigger
    }
}
