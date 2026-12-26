use crate::{
    Theme,
    motion::{self, FAST},
    tokens::*,
};
use rune::{Cursor, El, ScrollSpec, TextStyle, Transition, el, row, text};
use rune_headless::{ListboxItemState, Menu};

const INSET: f32 = SPACE_1_5;
pub(crate) const ROWS_MAX_HEIGHT: f32 = 2. * SPACE_48;

impl Theme {
    /// Builds `trigger` in place and the open menu in the overlays passed to [`rune_headless::root`].
    ///
    /// The app owns the open state. The trigger toggles it, and the menu's `on_choose` and
    /// `on_close` clear it. Closing returns focus to `trigger`.
    pub fn menu(&self, menu: Menu, trigger: El, overlays: &mut Vec<El>) -> El {
        let t = *self;
        let style = t.input_style();
        let surface = t
            .floating(RADIUS_CARD, INSET)
            .gap(SPACE_1)
            .min_w(SPACE_48)
            .max_h(ROWS_MAX_HEIGHT + 2. * INSET)
            .scroll(ScrollSpec::default());
        let start = overlays.len();
        let trigger = menu
            .trigger(motion::instant_keys(trigger.press_on_return()))
            .container(surface)
            .render_item(move |item| t.menu_item(item, style))
            .build_anchored(overlays);
        // Menu mounts its anchored surface last, after its optional dismiss target.
        if let Some((surface, targets)) = overlays[start..].split_last_mut() {
            for target in targets {
                *target = std::mem::replace(target, el()).transition(Transition::none());
            }
            *surface = motion::anchored(std::mem::replace(surface, el()), self.density);
        }
        trigger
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
            .min_h(self.control_height())
            .px(SPACE_2)
            .py(SPACE_1)
            .center_y()
            .radius(self.radius(RADIUS_NAV))
            .child(label);
        if item.disabled {
            return row;
        }
        row.focus_highlight(self.field_hover)
            .hover_motion(FAST, FAST)
            .cursor(Cursor::Pointer)
    }
}
