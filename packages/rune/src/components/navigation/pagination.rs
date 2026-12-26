use crate::{LABEL, Theme, icons, tokens::*};
use rune::{Current, Cursor, El, row, text};

#[must_use]
pub struct Pagination {
    theme: Theme,
    key: String,
    label: String,
    page: usize,
    total: usize,
    compact: bool,
    disabled: bool,
}

impl Theme {
    /// Page numbers are one-based. Empty results show no page buttons.
    pub fn pagination(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        page: usize,
        total: usize,
    ) -> Pagination {
        Pagination {
            theme: *self,
            key: key.into(),
            label: label.into(),
            page: page.max(1).min(total),
            total,
            compact: self.density == crate::Density::Touch,
            disabled: false,
        }
    }
}
impl Pagination {
    pub fn compact(mut self, compact: bool) -> Self {
        self.compact = compact;
        self
    }
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
    /// Adjacent pages keep stable keys. Large sets cost at most five page buttons.
    pub fn on_change<S: 'static>(self, choose: impl Fn(&mut S, usize) + Copy + 'static) -> El {
        let (t, page, total) = (self.theme, self.page, self.total);
        let mut nav = row()
            .key(&self.key)
            .role("navigation")
            .label(self.label)
            .center_y()
            .gap(SPACE_1);
        let previous = t
            .icon_button(format!("{}-prev", self.key), "Previous page", &icons::LEFT)
            .disabled(self.disabled || page <= 1)
            .on_press(move |s: &mut S| choose(s, page.saturating_sub(1)))
            .build();
        nav = nav.child(previous);
        let mut last = 0;
        for i in [
            1,
            page.saturating_sub(1),
            page,
            page.saturating_add(1),
            total,
        ] {
            if i > total || i <= last || (self.compact && i != page) {
                continue;
            }
            if last != 0 && i - last > 1 {
                nav = nav.child(t.description("…").key(format!("skip-{i}")).a11y_hidden());
            }
            last = i;
            let mut item = row()
                .key(format!("{}-{i}", self.key))
                .min_w(t.control_height())
                .h(t.control_height())
                .w_fit()
                .px(SPACE_1)
                .center()
                .radius(t.radius(RADIUS_NAV))
                .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
                .role("button")
                .label(format!("Page {i} of {total}"))
                .child(
                    text(i.to_string())
                        .font(LABEL)
                        .color(if self.disabled { t.disabled } else { t.text })
                        .a11y_hidden(),
                );
            if i == page {
                item = item.current(Current::Page).fill(t.field);
            }
            item = if self.disabled {
                item.disabled(true)
            } else {
                t.hover_fill(
                    item.focusable(true)
                        .press_on_return()
                        .cursor(Cursor::Pointer)
                        .on_press(move |s: &mut S| choose(s, i)),
                    t.field_hover,
                )
            };
            nav = nav.child(item);
            if self.compact {
                nav = nav.child(t.description(format!("of {total}")).a11y_hidden());
            }
        }
        nav.child(
            t.icon_button(format!("{}-next", self.key), "Next page", &icons::RIGHT)
                .disabled(self.disabled || page >= total)
                .on_press(move |s: &mut S| choose(s, page.saturating_add(1)))
                .build(),
        )
    }
}
