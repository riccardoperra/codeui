use crate::{
    Theme,
    foundation::motion::{self, FAST},
    parts::floating::{self, ROWS_MAX_HEIGHT},
    tokens::*,
};
use rune::{Cursor, El, ScrollSpec, TextStyle, Transition, el, row, text};
use rune_headless::{FloatingPlacement, ListboxItemState, Menu, Placement};

const INSET: f32 = SPACE_1_5;

/// Start a dropdown menu with the web kit's six-point gutter.
/// Pass the configured builder to [`Theme::menu`]. A later `.placement(...)`
/// keeps the gutter and changes the edge used for the pop.
pub fn menu_config(key: impl Into<String>) -> Menu {
    Menu::new(key).floating(FloatingPlacement::new(Placement::BottomStart).gap(SPACE_1_5))
}

impl Theme {
    /// Builds `trigger` in place and the open menu in the overlays passed to [`crate::root`].
    ///
    /// The app owns the open state. The trigger toggles it, and the menu's `on_choose` and
    /// `on_close` clear it. Closing returns focus to `trigger`.
    pub fn menu(&self, menu: Menu, trigger: El, overlays: &mut Vec<El>) -> El {
        let start = overlays.len();
        let trigger = self
            .styled_menu(menu)
            .trigger(motion::instant_keys(trigger.press_on_return()))
            .build_anchored(overlays);
        // Menu mounts its anchored surface last, after its optional dismiss target.
        if let Some((surface, targets)) = overlays[start..].split_last_mut() {
            for target in targets {
                *target = std::mem::replace(target, el()).transition(Transition::none());
            }
            *surface = floating::anchored(std::mem::replace(surface, el()));
        }
        trigger
    }

    pub(super) fn styled_menu(&self, menu: Menu) -> Menu {
        let t = *self;
        let style = t.input_style();
        let surface = t
            .floating(RADIUS_CARD, INSET)
            .gap(SPACE_1)
            .min_w(SPACE_48)
            .max_h(ROWS_MAX_HEIGHT + 2. * INSET)
            .scroll(ScrollSpec::default());
        menu.container(surface)
            .render_item(move |item| t.menu_item(item, style))
    }

    fn menu_item(&self, item: ListboxItemState<'_>, style: TextStyle) -> El {
        let ink = if item.disabled {
            self.disabled
        } else {
            self.text
        };
        let label = text(item.label)
            .font(style)
            .color(ink)
            .truncate()
            .a11y_hidden();
        let row = row()
            .w_full()
            .screen_box(self.density == crate::Density::Touch)
            .min_h(self.control_height())
            .px(SPACE_2)
            .py(SPACE_1)
            .center_y()
            .radius(self.radius(RADIUS_NAV))
            .child(label);
        if item.disabled {
            return row;
        }
        row.focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, self.focus)
            .focus_highlight(self.field_hover)
            .hover_motion(FAST, FAST)
            .cursor(Cursor::Pointer)
    }
}
