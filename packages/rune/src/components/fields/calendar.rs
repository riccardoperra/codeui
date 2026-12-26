use super::{field_icon, tabular};
use crate::{BODY, META, SECTION, Theme, parts::icons, tokens::*};
use rune::{El, TextStyle, col, el, row, text};
use rune_headless::{CalendarDayState, CalendarNavAction, DatePicker, RangeRole};
use std::rc::Rc;

impl Theme {
    /// A calendar with roving focus, paging, optional date ranges and localized labels.
    /// Use [DatePicker::year_navigation] to show or hide year shortcuts in the header.
    pub fn calendar(&self, calendar: DatePicker) -> El {
        let t = *self;
        let size = self.control_height();
        let width = 7. * size;
        let labels = calendar.labels_ref().cloned().map(Rc::new);
        let heading_labels = labels.clone();
        calendar
            .root_container(col().w_fit().gap(SPACE_2))
            .header_container(row().w_full().center_y().justify_between().gap(SPACE_1))
            .months_container(row().gap(SPACE_4).scroll_x())
            .render_month_container(move |_, _| col().w(width).gap(SPACE_2))
            .render_grid_container(move |_| col().w(width))
            .render_empty_cell(move || el().size(size, size))
            .render_nav(move |nav| {
                let glyph = match nav.action {
                    CalendarNavAction::PrevYear => &icons::UP,
                    CalendarNavAction::PrevMonth => &icons::LEFT,
                    CalendarNavAction::NextMonth => &icons::RIGHT,
                    CalendarNavAction::NextYear => &icons::DOWN,
                };
                field_icon(&t, glyph, !nav.active).press_on_return()
            })
            .render_heading(move |month| {
                let title = heading_labels
                    .as_ref()
                    .map_or_else(|| month.title(), |l| l.month_title(month));
                row().grow(1.).shrink().min_w(0.).center().child(
                    text(title)
                        .font(tabular(SECTION))
                        .color(t.text)
                        .unselectable()
                        .truncate(),
                )
            })
            .render_weekday(move |day| {
                let name = labels
                    .as_ref()
                    .map_or(day.weekday.short_name(), |l| l.weekday_short(day.weekday));
                row()
                    .size(size, t.density.height(HEIGHT_XS))
                    .center()
                    .child(
                        text(name.to_owned())
                            .font(META)
                            .color(t.muted)
                            .unselectable()
                            .a11y_hidden(),
                    )
            })
            .render_day(move |day| t.calendar_day(day))
            .build()
    }

    fn calendar_day(&self, day: CalendarDayState) -> El {
        let size = self.control_height();
        let disabled = day.widget_disabled || day.day_disabled;
        let endpoint = day.selected && day.range_role != RangeRole::Middle;
        let ink = if disabled {
            self.disabled
        } else if endpoint {
            self.on_brand
        } else if day.in_range() {
            self.on_brand_soft
        } else if !day.day.in_month {
            self.tertiary
        } else {
            self.text
        };
        let number = if day.today {
            TextStyle {
                weight: WEIGHT_SEMIBOLD,
                ..BODY
            }
        } else {
            BODY
        };
        let mut cell = row()
            .size(size, size)
            .center()
            .radius(self.radius(RADIUS_NAV))
            .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, self.focus)
            .child(
                text(day.day.date.day().to_string())
                    .font(tabular(number))
                    .color(ink)
                    .unselectable()
                    .a11y_hidden(),
            );
        if day.today {
            cell = cell.child(
                el().absolute((size - SPACE_1) / 2., size - SPACE_2)
                    .size(SPACE_1, SPACE_1)
                    .radius(SPACE_0_5)
                    .fill(ink)
                    .a11y_hidden(),
            );
        }
        if disabled {
            return cell;
        }
        if endpoint {
            return self.hover_fill(cell.fill(self.brand), self.brand_hover);
        }
        if day.in_range() {
            cell = cell.fill(self.brand_soft);
        }
        self.hover_fill(cell, self.field_hover)
    }
}
