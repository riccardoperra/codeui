use crate::{
    META, Theme,
    foundation::motion::{self, FAST},
    parts::floating::{self, ROWS_MAX_HEIGHT},
    tokens::*,
};
use rune::{Cursor, El, ScrollSpec, Shape, TextStyle, Transition, col, el, row, text};
use rune_headless::{Placement, Select, SelectOptionState, trigger_key};

const GROUP: TextStyle = TextStyle {
    weight: WEIGHT_SEMIBOLD,
    ..META
};
const MARK: f32 = SPACE_4;

/// Start a select below the centre of its trigger with the web kit's eight-point gutter.
/// [`Theme::select`] also accepts a caller-configured [`Select`] and respects its placement.
pub fn select_config(key: impl Into<String>) -> Select {
    Select::new(key).placement(Placement::Bottom).gap(SPACE_2)
}

impl Theme {
    pub(super) fn select_trigger(&self, value: &str, placeholder: bool, disabled: bool) -> El {
        let t = *self;
        let style = t.input_style();
        let ink = if disabled {
            t.disabled
        } else if placeholder {
            t.muted
        } else {
            t.text
        };
        let mut trigger = row()
            .w_full()
            .h(t.control_height())
            .px(SPACE_3)
            .gap(SPACE_2)
            .center_y()
            .justify_between()
            .fill(t.field)
            .radius(t.radius(RADIUS_MD))
            .child(
                text(value)
                    .font(style)
                    .color(ink)
                    .min_w(0.)
                    .truncate()
                    .a11y_hidden(),
            )
            .child(mark(chevron(if disabled { t.disabled } else { t.muted })));
        if !disabled {
            trigger = t
                .hover_fill(trigger, t.field_hover)
                .cursor(Cursor::Pointer)
                .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus);
        }

        motion::instant_keys(trigger)
    }

    /// Builds the trigger in place and the open listbox in the overlays passed to [`crate::root`].
    pub fn select(&self, select: Select, overlays: &mut Vec<El>) -> El {
        let t = *self;
        let style = t.input_style();
        let disabled = select.is_disabled();
        let label = select.resolve_current_label();
        let placeholder = label.is_none();
        let value = label.unwrap_or_else(|| {
            if select.placeholder_text().is_empty() {
                select.accessible_name()
            } else {
                select.placeholder_text().to_owned()
            }
        });
        let trigger = t.select_trigger(&value, placeholder, disabled);
        let anchor = trigger_key(select.key());
        let open = select.is_open() && !disabled;
        let control = select
            .trigger(trigger)
            .press_on_return(true)
            .surface(t.floating(RADIUS_CARD, SPACE_1_5))
            .rows_container(
                col()
                    .key("rows")
                    .gap(SPACE_1)
                    .min_h(0.)
                    .max_h(ROWS_MAX_HEIGHT)
                    .shrink()
                    .scroll(ScrollSpec::default()),
            )
            .render_group(move |i, label| {
                row()
                    .key(format!("group{i}"))
                    .px(SPACE_3)
                    .pt(if i == 0 { 0. } else { SPACE_2 })
                    .pb(SPACE_1)
                    .child(text(label).font(GROUP).color(t.muted))
            })
            .render_option(move |option| t.select_row(option, style))
            // Disable the transparent dismiss target's default fade. The anchored
            // listbox gets its own transition after placement.
            .transition(Transition::none())
            .wrap_anchored(move |surface| {
                let surface = floating::anchored(surface);
                match rune::memo::layout_with(&anchor, width) {
                    Some(w) => surface.min_w(w),
                    None => surface,
                }
            })
            .build(overlays);
        // Rune also links a collapsed select to its unmounted listbox.
        if open { control } else { control.controls("") }
    }

    fn select_row(&self, option: SelectOptionState<'_>, style: TextStyle) -> El {
        let ink = if option.disabled {
            self.disabled
        } else {
            self.text
        };
        let mut item = self
            .floating_target(row())
            .min_h(self.control_height())
            .px(SPACE_3)
            .py(SPACE_1_5)
            .gap(SPACE_2)
            .center_y()
            .radius(self.radius(RADIUS_NAV))
            .child(
                text(option.label)
                    .font(style)
                    .color(ink)
                    .grow(1.)
                    .truncate()
                    .a11y_hidden(),
            );
        if let Some(detail) = option.detail {
            item = item.child(self.description(detail).a11y_hidden());
        }
        item = item.child(mark(if option.selected {
            check(ink)
        } else {
            Shape::new()
        }));
        if option.disabled {
            return item;
        }
        item = item
            .focus_highlight(self.field_hover)
            .hover_motion(FAST, FAST)
            .cursor(Cursor::Pointer);
        if option.highlighted {
            item = item.fill(self.field_hover);
        }
        item
    }
}

fn width(rect: [f32; 4]) -> f32 {
    rect[2]
}

fn mark(shape: Shape) -> El {
    el().size(MARK, MARK).shape(shape).a11y_hidden()
}

fn chevron(color: rune::Color) -> Shape {
    Shape::new().stroke([[4.5, 6.5], [8., 10.], [11.5, 6.5]], 1.5, color)
}

fn check(color: rune::Color) -> Shape {
    Shape::new().stroke([[3.5, 8.5], [6.5, 11.5], [12.5, 4.5]], 1.5, color)
}
