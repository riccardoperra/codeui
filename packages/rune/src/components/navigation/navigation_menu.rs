use crate::{LABEL, Theme, foundation::motion::instant_keys, icons, parts::floating, tokens::*};
use rune::{Current, El, Key, Transition, Tx, icon, row, text};
use rune_headless::{Placement, Popover};

#[derive(Default, Debug, Clone)]
pub struct NavigationState {
    open: Option<String>,
}
impl NavigationState {
    pub fn open_panel(&self) -> Option<&str> {
        self.open.as_deref()
    }
    pub fn close(&mut self) {
        self.open = None;
    }
}

enum Entry {
    Link {
        link: El,
        current: bool,
    },
    Panel {
        id: String,
        label: String,
        content: El,
    },
}

/// Navigation destinations stay ordinary links. Related actions and links
/// can be exposed in a named disclosure alongside them.
#[must_use]
pub struct NavigationMenu {
    theme: Theme,
    key: String,
    label: String,
    entries: Vec<Entry>,
}
impl Theme {
    pub fn navigation_menu(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
    ) -> NavigationMenu {
        NavigationMenu {
            theme: *self,
            key: key.into(),
            label: label.into(),
            entries: Vec::new(),
        }
    }
}
impl NavigationMenu {
    pub fn link(mut self, link: El, current: bool) -> Self {
        self.entries.push(Entry::Link { link, current });
        self
    }
    pub fn panel(mut self, id: impl Into<String>, label: impl Into<String>, content: El) -> Self {
        self.entries.push(Entry::Panel {
            id: id.into(),
            label: label.into(),
            content,
        });
        self
    }
    pub fn build<S: 'static>(
        self,
        state: &NavigationState,
        access: fn(&mut S) -> &mut NavigationState,
        overlays: &mut Vec<El>,
    ) -> El {
        let t = self.theme;
        let mut nav = row()
            .key(&self.key)
            .role("navigation")
            .label(self.label)
            .center_y()
            .gap(SPACE_2);
        for entry in self.entries {
            let view = match entry {
                Entry::Link { link, current } => {
                    let link = link.px(SPACE_2).radius(t.radius(RADIUS_NAV));
                    if current {
                        link.current(Current::Page).fill(t.field)
                    } else {
                        link
                    }
                }
                Entry::Panel { id, label, content } => {
                    let key = format!("{}-{id}", self.key);
                    let active = state.open_panel() == Some(&id);
                    let down = id.clone();
                    let panel_key = format!("{key}-content");
                    let trigger = row()
                        .key(&key)
                        .role("button")
                        .label(&label)
                        .focusable(true)
                        .min_w(t.control_height())
                        .h(t.control_height())
                        .center_y()
                        .gap(SPACE_1)
                        .px(SPACE_2)
                        .radius(t.radius(RADIUS_NAV))
                        .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
                        .press_on_return()
                        .child(text(&label).font(LABEL).color(t.text).a11y_hidden())
                        .child(icon(&icons::DOWN, SPACE_4).color(t.muted).a11y_hidden())
                        .on_press(move |s: &mut S| access(s).open = (!active).then(|| id.clone()))
                        .on_key(move |s: &mut S, ev, tx: &mut Tx| {
                            if ev.key != Key::Down || !ev.mods.is_empty() {
                                return false;
                            }
                            access(s).open = Some(down.clone());
                            tx.focus_next_in(&panel_key, true);
                            true
                        });
                    let surface = t
                        .floating(RADIUS_CARD, SPACE_3)
                        .w(280.)
                        .child(t.floating_target(content));
                    Popover::new(key)
                        .label(label)
                        .role("dialog")
                        .open(active)
                        .trigger(t.hover_fill(trigger, t.field_hover))
                        .placement(Placement::BottomStart)
                        .gap(SPACE_1_5)
                        .transition(Transition::none())
                        .wrap_anchored(floating::anchored)
                        .on_close(move |s: &mut S| access(s).close())
                        .content(surface)
                        .build(overlays)
                }
            };
            nav = nav.child(view);
        }
        instant_keys(nav)
    }
}
