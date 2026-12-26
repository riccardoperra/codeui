use crate::{
    Density, SECTION, Theme,
    foundation::motion::{self, FAST},
    parts::selection_indicator,
    tokens::*,
};
use rune::{Cursor, el, row, text};
use rune_headless::Tabs;

const INDICATOR: f32 = 3.0;

impl Theme {
    /// The app owns the selection through `.selected(...)` and `.on_select(...)`.
    pub fn tabs(&self, key: impl Into<String>, label: impl Into<String>) -> Tabs {
        let t = *self;
        let key = key.into();
        let indicator_id = format!("{key}-underline");
        Tabs::new(key).label(label).render_tab(move |tab| {
            let disabled = tab.disabled || tab.aria_disabled;
            let mut trigger = row()
                .h(t.control_height())
                .px(SPACE_4)
                .center()
                .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
                .focus_ring_radius(t.radius(RADIUS_BADGE));
            if tab.selected {
                let line = el()
                    .pin(Some(0.), None, Some(0.), Some(0.))
                    .h(INDICATOR)
                    .fill(t.brand);
                trigger = trigger.child(selection_indicator(line, &indicator_id));
            }
            let label = text(tab.label).key("label").font(SECTION).a11y_hidden();
            let label = if disabled {
                label.color(t.disabled)
            } else if tab.selected {
                label.color(t.text)
            } else {
                label
                    .color(t.muted)
                    .group_color(t.text)
                    .group_motion(FAST, FAST)
            };
            if !disabled {
                trigger = motion::instant_keys(trigger.cursor(Cursor::Pointer));
                if t.density != Density::Touch {
                    trigger = trigger.hover_group_pointer();
                }
            }
            trigger.child(label)
        })
    }
}
