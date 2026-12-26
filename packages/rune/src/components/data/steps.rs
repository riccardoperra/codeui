use crate::{LABEL, Theme, foundation::motion::instant_keys, icons, tokens::*};
use rune::{Current, Cursor, icon, row, text};
use rune_headless::Tabs;

impl Theme {
    /// A stepper with one keyboard stop and a linked panel per step. Pass
    /// `TabItem`s with their own panels, then `.selected(...).on_select(...).build()`.
    /// Use the same application state for Previous and Next buttons in the panels.
    pub fn steps(&self, key: impl Into<String>, label: impl Into<String>, current: usize) -> Tabs {
        let t = *self;
        Tabs::new(key)
            .label(label)
            .selected(current)
            .render_tab(move |item| {
                let disabled = item.disabled || item.aria_disabled;
                let ink = if disabled {
                    t.disabled
                } else if item.selected {
                    t.text
                } else {
                    t.muted
                };
                let indicator = if item.index < current {
                    icon(&icons::CHECK, SPACE_4).color(ink)
                } else {
                    text((item.index + 1).to_string()).font(LABEL).color(ink)
                };
                let mut tab = row()
                    .center_y()
                    .min_w(0.)
                    .px(SPACE_2)
                    .h(t.control_height())
                    .gap(SPACE_1_5)
                    .radius(t.radius(RADIUS_NAV))
                    .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
                    .child(
                        row()
                            .w(SPACE_5)
                            .h(SPACE_5)
                            .center()
                            .radius(SPACE_5 / 2.)
                            .fill(t.neutral)
                            .child(indicator)
                            .a11y_hidden(),
                    )
                    .child(
                        text(item.label)
                            .truncate()
                            .font(LABEL)
                            .color(ink)
                            .a11y_hidden(),
                    );
                if item.selected {
                    tab = tab.current(Current::Step).fill(t.field);
                }
                if !disabled {
                    tab = t.hover_fill(tab.cursor(Cursor::Pointer), t.field_hover);
                }
                instant_keys(tab)
            })
    }
}
