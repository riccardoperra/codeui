use crate::{LABEL, Theme, foundation::motion::instant_keys, parts::floating, tokens::*};
use rune::{El, HasPopup, Key, Transition, row, text};
use rune_headless::{
    Dismiss, FloatingPlacement, Listbox, Menu, MenuItem, Placement, RovingFocus, RovingOutcome,
};

/// Active top-level menu and optional controlled row within the popup.
#[derive(Clone, Debug, Default)]
pub struct MenubarState {
    open: Option<String>,
    active: Option<usize>,
}
impl MenubarState {
    pub fn open_menu(&self) -> Option<&str> {
        self.open.as_deref()
    }
    pub fn close(&mut self) {
        *self = Self::default();
    }
    fn show(&mut self, id: &str, active: Option<usize>) {
        self.open = Some(id.to_owned());
        self.active = active;
    }
}

pub struct MenuSection {
    id: String,
    label: String,
    items: Vec<MenuItem>,
    disabled: bool,
}
impl MenuSection {
    pub fn new(
        id: impl Into<String>,
        label: impl Into<String>,
        items: impl IntoIterator<Item = MenuItem>,
    ) -> Self {
        Self {
            id: id.into(),
            label: label.into(),
            items: items.into_iter().collect(),
            disabled: false,
        }
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

#[must_use]
pub struct Menubar {
    theme: Theme,
    key: String,
    label: String,
    sections: Vec<MenuSection>,
}
impl Theme {
    /// An application command strip. Top-level entries use Rune's horizontal
    /// roving focus group. An open section owns a separate vertical menu.
    pub fn menubar(&self, key: impl Into<String>, label: impl Into<String>) -> Menubar {
        Menubar {
            theme: *self,
            key: key.into(),
            label: label.into(),
            sections: Vec::new(),
        }
    }
}
impl Menubar {
    pub fn section(mut self, section: MenuSection) -> Self {
        self.sections.push(section);
        self
    }
    pub fn build<S: 'static>(
        self,
        state: &MenubarState,
        access: fn(&mut S) -> &mut MenubarState,
        choose: impl Fn(&mut S, &str, &str) + 'static,
        overlays: &mut Vec<El>,
    ) -> El {
        let t = self.theme;
        let mut bar = Listbox::new(&self.key)
            .as_menubar()
            .label(self.label)
            .container(row().gap(SPACE_1).center_y())
            .on_choose(move |s: &mut S, _, id| access(s).show(id, None));
        let sections: Vec<_> = self
            .sections
            .iter()
            .map(|section| {
                (
                    section.id.clone(),
                    section.disabled || section.items.is_empty(),
                )
            })
            .collect();
        let mut current = None;
        for (index, section) in self.sections.into_iter().enumerate() {
            let disabled = sections[index].1;
            let open = !disabled && state.open_menu() == Some(&section.id);
            let id = section.id.clone();
            let last = section.items.len().checked_sub(1);
            let mut trigger = row()
                .min_w(t.control_height())
                .h(t.control_height())
                .px(SPACE_2)
                .radius(t.radius(RADIUS_NAV))
                .center()
                .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
                .child(
                    text(&section.label)
                        .font(LABEL)
                        .color(if disabled { t.disabled } else { t.text })
                        .a11y_hidden(),
                );
            if !disabled {
                trigger = t
                    .hover_fill(trigger, t.field_hover)
                    .on_key(move |s: &mut S, ev, _| {
                        if !ev.mods.is_empty() || !matches!(ev.key, Key::Up | Key::Down) {
                            return false;
                        }
                        access(s).show(&id, if ev.key == Key::Up { last } else { None });
                        true
                    });
            }
            if open {
                trigger = trigger.fill(t.field);
            }
            let mut item = MenuItem::new(&section.id, &section.label)
                .disabled(disabled)
                .has_popup(HasPopup::Menu)
                .expanded(open)
                .visual(trigger);
            if open {
                item = item.controls(format!("{}-{}-menu", self.key, section.id));
                current = Some((index, section));
            }
            bar = bar.item(item);
        }
        if let Some((index, section)) = current {
            let key = format!("{}-{}", self.key, section.id);
            let anchor = format!("{}-item-{}", self.key, section.id);
            let menu = Menu::new(&key)
                .label(section.label)
                .items(section.items)
                .active(state.active)
                .on_active(move |s: &mut S, i| access(s).active = Some(i))
                .on_choose(move |s: &mut S, _, id| {
                    access(s).close();
                    choose(s, &section.id, id);
                });
            let menu = t
                .styled_menu(menu)
                .build()
                .focus_return(&anchor)
                .on_key_preview(move |s: &mut S, ev, tx| {
                    if !matches!(ev.key, Key::Left | Key::Right) {
                        return false;
                    }
                    let mut nav = RovingFocus::horizontal().active(Some(index));
                    if let RovingOutcome::Moved(i) = nav.handle_key(
                        ev,
                        tx.key_direction(),
                        tx.clock(),
                        sections.len(),
                        |i| &sections[i].0,
                        |i| sections[i].1,
                    ) {
                        access(s).show(&sections[i].0, None);
                        return true;
                    }
                    false
                });
            let popup = Dismiss::modal(format!("{key}-scrim"), move |s: &mut S| access(s).close())
                .transition(Transition::none())
                .mount_anchored(menu, &anchor, overlays);
            let popup = FloatingPlacement::new(Placement::BottomStart)
                .gap(SPACE_1_5)
                .apply(popup, &anchor);
            overlays.push(floating::anchored(popup));
        }
        instant_keys(bar.build())
    }
}
