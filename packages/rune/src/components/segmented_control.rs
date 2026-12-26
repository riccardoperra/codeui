use crate::{Density, LABEL, Theme, foundation::motion, parts::selection_indicator, tokens::*};
use rune::{Cursor, el, row, text};
use rune_headless::Segmented;

impl Theme {
    /// Choose one option from a row of related settings. Supply items and the selected index.
    pub fn segmented(&self, key: impl Into<String>, label: impl Into<String>) -> Segmented {
        let t = *self;
        let padding = if t.density == Density::Compact {
            SPACE_0_5
        } else {
            SPACE_1
        };
        let height = if t.density == Density::Touch {
            t.control_height() + 2. * padding
        } else {
            t.control_height()
        };
        let key = key.into();
        let indicator_id = format!("{key}-pill");
        Segmented::new(key)
            .label(label)
            .container(
                row()
                    .w_full()
                    .h(height)
                    .padding(padding)
                    .gap(SPACE_0_5)
                    .radius(t.radius(RADIUS_MD))
                    .fill(t.field),
            )
            .render_item(move |item| {
                let disabled = item.disabled || item.aria_disabled;
                let mut segment = row()
                    .min_w(height - 2. * padding)
                    .grow(1.)
                    .center()
                    .radius(t.radius(RADIUS_NAV))
                    .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus);
                if item.selected {
                    let pill = el()
                        .absolute(0., 0.)
                        .w_full()
                        .h_full()
                        .radius(t.radius(RADIUS_NAV))
                        .fill(t.island);
                    segment = segment.child(selection_indicator(pill, &indicator_id));
                } else if !disabled {
                    segment = t.hover_fill(segment, t.field_hover);
                }
                if !disabled {
                    segment = motion::instant_keys(segment.cursor(Cursor::Pointer));
                }
                let color = if disabled {
                    t.disabled
                } else if item.selected {
                    t.text
                } else {
                    t.muted
                };
                segment.child(
                    text(item.label)
                        .key("label")
                        .font(LABEL)
                        .truncate()
                        .color(color)
                        .a11y_hidden(),
                )
            })
    }
}
