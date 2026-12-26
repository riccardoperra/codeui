use crate::{SECTION, Theme, tokens::*};
use rune::{Cursor, row, text};
use rune_headless::Tabs;

const INDICATOR: f32 = 3.0;

impl Theme {
    /// The app owns the selection through `.selected(...)` and `.on_select(...)`.
    pub fn tabs(&self, key: impl Into<String>, label: impl Into<String>) -> Tabs {
        let t = *self;
        Tabs::new(key).label(label).render_tab(move |tab| {
            let disabled = tab.disabled || tab.aria_disabled;
            let mut trigger = row()
                .h(t.control_height())
                .px(SPACE_4)
                .center()
                .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
                .focus_ring_radius(t.radius(RADIUS_BADGE));
            if tab.selected {
                trigger = trigger.border_sides([0., 0., INDICATOR, 0.], t.brand);
            }
            let label = text(tab.label).font(SECTION).a11y_hidden();
            let label = if disabled {
                label.color(t.disabled)
            } else if tab.selected {
                label.color(t.text)
            } else {
                label.color(t.muted).group_color(t.text)
            };
            if !disabled {
                trigger = trigger.hover_group().cursor(Cursor::Pointer);
            }
            trigger.child(label)
        })
    }
}
