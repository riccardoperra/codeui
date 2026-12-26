use crate::{Density, Theme, motion, tokens::*};
use rune::{
    Align, Cursor, El, IntoTextStr, Orientation, TextEdit, TextStyle, col, el, row, text,
    text_input,
};
use rune_headless::{Segmented, TextField};

const fn inter(size: f32, weight: f32, line: f32) -> TextStyle {
    TextStyle::new(size, weight)
        .lh(size * line)
        .features("'cv02' 1, 'cv03' 1, 'cv04' 1, 'cv11' 1")
}

pub const MICRO: TextStyle = inter(FONT_BADGE, WEIGHT_MEDIUM, LINE_BADGE);
pub const META: TextStyle = inter(FONT_XS, WEIGHT_NORMAL, LINE_XS);
pub const BODY: TextStyle = inter(FONT_CAPTION, WEIGHT_NORMAL, LINE_CAPTION);
pub const LABEL: TextStyle = inter(FONT_SM, WEIGHT_MEDIUM, LINE_SM);
pub const SECTION: TextStyle = inter(FONT_SM, WEIGHT_SEMIBOLD, LINE_SM);
pub const TITLE: TextStyle = inter(FONT_MD, WEIGHT_SEMIBOLD, LINE_MD);
pub(crate) const QUERY: TextStyle = inter(FONT_MD, WEIGHT_NORMAL, LINE_MD);

pub fn stack(direction: Orientation) -> El {
    match direction {
        Orientation::Horizontal => row(),
        Orientation::Vertical => col(),
    }
    .gap(SPACE_2)
}

/// A semantic break with space for an optional label.
pub fn divider(direction: Orientation) -> El {
    let separator = stack(direction).role("separator").orientation(direction);
    match direction {
        Orientation::Horizontal => separator.min_h(SPACE_2).center_y(),
        Orientation::Vertical => separator.min_w(SPACE_2).items_center(),
    }
}

impl Theme {
    pub(crate) fn input_style(&self) -> TextStyle {
        match self.density {
            Density::Touch => QUERY,
            _ => inter(FONT_SM, WEIGHT_NORMAL, LINE_SM),
        }
    }

    pub fn text(&self, content: impl IntoTextStr) -> El {
        text(content).font(BODY).color(self.text)
    }

    pub fn description(&self, content: impl IntoTextStr) -> El {
        text(content).font(META).color(self.muted)
    }

    pub fn heading(&self, content: impl IntoTextStr) -> El {
        text(content)
            .role("heading")
            .font(SECTION)
            .color(self.muted)
    }

    pub fn island(&self) -> El {
        col()
            .padding(SPACE_4)
            .gap(SPACE_4)
            .radius(self.radius(RADIUS_COMMAND))
            .fill(self.island)
            .border(1.0, self.island_edge)
    }

    pub fn group(&self) -> El {
        stack(Orientation::Vertical)
            .padding(SPACE_3)
            .radius(self.radius(RADIUS_CARD))
            .fill(self.group)
    }

    /// Rune reads the edit snapshot during layout and writes through `TextField::on_edit` on input.
    pub fn text_field(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        edit: &TextEdit,
    ) -> TextField {
        let input = text_input(edit, self.input_style())
            .align_y(Align::Center)
            .w_full()
            .h(self.control_height())
            .px(SPACE_3)
            .color(self.text)
            .fill(self.field)
            .radius(self.radius(RADIUS_MD))
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, self.focus);
        TextField::wrap(self.hover_fill(input, self.field_hover))
            .single_line()
            .key(key)
            .label(label)
    }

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
                    .h(height)
                    .padding(padding)
                    .gap(SPACE_0_5)
                    .radius(t.radius(RADIUS_MD))
                    .fill(t.field),
            )
            .render_item(move |item| {
                let disabled = item.disabled || item.aria_disabled;
                let mut segment = row()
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
                    segment = segment.child(motion::indicator(pill, &indicator_id));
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
                        .color(color)
                        .a11y_hidden(),
                )
            })
    }
}
