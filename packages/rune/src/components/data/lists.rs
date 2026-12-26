use super::{nonnegative, numeric};
use crate::{Theme, tokens::*};
use rune::{Color, Cursor, El, col, el, row, text};

/// One rank or part of a whole. A URL and leading content apply to rankings.
pub struct Datum {
    label: String,
    value: f32,
    formatted: Option<String>,
    color: Option<Color>,
    href: Option<String>,
    leading: Option<El>,
}
impl Datum {
    pub fn new(label: impl Into<String>, value: f32) -> Self {
        Self {
            label: label.into(),
            value: nonnegative(value),
            formatted: None,
            color: None,
            href: None,
            leading: None,
        }
    }
    pub fn formatted(mut self, value: impl Into<String>) -> Self {
        self.formatted = Some(value.into());
        self
    }
    pub fn color(mut self, color: Color) -> Self {
        self.color = Some(color);
        self
    }
    pub fn href(mut self, url: impl Into<String>) -> Self {
        self.href = Some(url.into());
        self
    }
    pub fn leading(mut self, content: El) -> Self {
        self.leading = Some(content);
        self
    }
    fn value_text(&self) -> String {
        self.formatted
            .clone()
            .unwrap_or_else(|| self.value.to_string())
    }
}

#[must_use]
pub struct SegmentBar {
    theme: Theme,
    label: String,
    items: Vec<Datum>,
    total: f32,
    legend: bool,
}

impl Theme {
    /// A named group of terms and values in reading order.
    pub fn data_list(
        &self,
        label: impl Into<String>,
        items: impl IntoIterator<Item = (String, El)>,
    ) -> El {
        let mut list = col().role("list").label(label).gap(SPACE_2);
        for (index, (term, value)) in items.into_iter().enumerate() {
            list = list.child(
                row()
                    .key(index.to_string())
                    .role("listitem")
                    .gap(SPACE_3)
                    .child(self.description(term).role("term").w_frac(0.35))
                    .child(col().role("definition").grow(1.).min_w(0.).child(value)),
            );
        }
        list
    }

    /// Keep the provided order and size all marks relative to the largest value.
    pub fn bar_list(&self, label: impl Into<String>, items: impl IntoIterator<Item = Datum>) -> El {
        let items: Vec<_> = items.into_iter().collect();
        let max = items.iter().map(|d| d.value).fold(0., f32::max);
        let mut list = col().role("list").label(label).gap(SPACE_1_5);
        for (index, item) in items.into_iter().enumerate() {
            let value = item.value_text();
            let frac = if max > 0. { item.value / max } else { 0. };
            let mut line = row().w_full().center_y().min_w(0.).gap(SPACE_2);
            if let Some(leading) = item.leading {
                line = line.child(leading);
            }
            line = line
                .child(self.text(&item.label).grow(1.).min_w(0.).truncate())
                .child(text(&value).font(numeric(FONT_SM)).color(self.text));
            let mut bar = col().min_w(0.).gap(SPACE_1).child(line).child(
                el().key("bar")
                    .w_frac(frac)
                    .h(SPACE_1)
                    .radius(SPACE_0_5)
                    .fill(item.color.unwrap_or(self.text))
                    .a11y_hidden(),
            );
            if let Some(href) = item.href {
                bar = self.hover_fill(
                    bar.key("link")
                        .href(href)
                        .label(format!("{} {value}", item.label))
                        .min_h(self.control_height())
                        .focusable(true)
                        .press_on_return()
                        .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, self.focus)
                        .cursor(Cursor::Pointer),
                    self.field_hover,
                );
            }
            list = list.child(col().role("listitem").key(index.to_string()).child(bar));
        }
        list
    }

    /// A stacked bar with value labels. Additional neutral segments are combined as Other.
    pub fn segment_bar(
        &self,
        label: impl Into<String>,
        items: impl IntoIterator<Item = Datum>,
    ) -> SegmentBar {
        SegmentBar {
            theme: *self,
            label: label.into(),
            items: items.into_iter().collect(),
            total: 0.,
            legend: true,
        }
    }
}
impl SegmentBar {
    pub fn total(mut self, value: f32) -> Self {
        self.total = nonnegative(value);
        self
    }
    pub fn legend(mut self, show: bool) -> Self {
        self.legend = show;
        self
    }
    pub fn build(mut self) -> El {
        let t = self.theme;
        if self.items.len() > 4 && self.items.iter().all(|d| d.color.is_none()) {
            let other = self.items.drain(3..).map(|d| d.value).sum();
            self.items.push(Datum::new("Other", other));
        }
        let sum: f64 = self.items.iter().map(|d| f64::from(d.value)).sum();
        let whole = sum.max(self.total.into());
        let mut body = col().role("group").label(&self.label).gap(SPACE_2);
        let mut bar = row()
            .key("segments")
            .w_full()
            .h(SPACE_2)
            .clip_rounded(SPACE_1)
            .fill(t.neutral);
        let mut legend = col().gap(SPACE_1);
        let mut parts = Vec::new();
        const TONES: [f32; 4] = [1., 0.70, 0.48, 0.32];
        for (i, d) in self.items.into_iter().enumerate() {
            let color = d
                .color
                .unwrap_or_else(|| t.island.mix(t.text, TONES[i.min(3)]));
            if d.value > 0. {
                bar = bar.child(
                    el().key(i.to_string())
                        .fill(color)
                        .h_full()
                        .w_frac((f64::from(d.value) / whole) as f32),
                );
            }
            let value = d.value_text();
            if self.legend {
                legend = legend.child(
                    row()
                        .key(i.to_string())
                        .center_y()
                        .gap(SPACE_2)
                        .child(
                            el().size(SPACE_2, SPACE_2)
                                .radius(SPACE_1)
                                .fill(color)
                                .a11y_hidden(),
                        )
                        .child(t.text(d.label).grow(1.).truncate())
                        .child(t.description(value)),
                );
            } else {
                parts.push(format!("{} {value}", d.label));
            }
        }
        if self.legend {
            body = body.child(bar.a11y_hidden()).child(legend);
        } else {
            body = body.child(bar.role("img").label(format!(
                "{} · {}",
                self.label,
                parts.join(", ")
            )));
        }
        body
    }
}
