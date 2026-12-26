use super::numeric;
use crate::{Theme, icons, tokens::*};
use rune::{El, col, el, icon, row, text};

/// One large figure per panel, with smaller companion values.
#[derive(Clone, Copy, Debug, Default)]
pub enum FigureSize {
    Small,
    #[default]
    Medium,
    Large,
}

#[must_use]
pub struct Statistic {
    theme: Theme,
    label: String,
    value: String,
    size: FigureSize,
    unit: String,
    trend: Option<(Option<f64>, String)>,
    visual: Option<El>,
}

#[must_use]
pub struct Meter {
    theme: Theme,
    label: String,
    value: f64,
    min: f64,
    max: f64,
    target: Option<f64>,
    warn: Option<(f64, String)>,
    value_text: Option<String>,
    detail: Option<String>,
}

impl Theme {
    /// Start a numeric readout. Format the main value in the app's locale.
    pub fn statistic(&self, label: impl Into<String>, value: impl Into<String>) -> Statistic {
        Statistic {
            theme: *self,
            label: label.into(),
            value: value.into(),
            size: FigureSize::default(),
            unit: String::new(),
            trend: None,
            visual: None,
        }
    }

    /// Group related figures. The caller chooses how many fit in a row.
    pub fn statistic_group(&self, label: impl Into<String>) -> El {
        row().role("group").label(label).gap(SPACE_1_5)
    }

    /// Show a bounded reading, such as disk usage. Defaults to a 0–100 range.
    pub fn meter(&self, label: impl Into<String>, value: f64) -> Meter {
        Meter {
            theme: *self,
            label: label.into(),
            value,
            min: 0.,
            max: 100.,
            target: None,
            warn: None,
            value_text: None,
            detail: None,
        }
    }
}
impl Statistic {
    pub fn size(mut self, size: FigureSize) -> Self {
        self.size = size;
        self
    }
    pub fn unit(mut self, unit: impl Into<String>) -> Self {
        self.unit = unit.into();
        self
    }
    pub fn visual(mut self, child: El) -> Self {
        self.visual = Some(child);
        self
    }
    /// Percentage change to one decimal place. `None` means there is no baseline.
    pub fn trend(mut self, change: Option<f64>, comparison: impl Into<String>) -> Self {
        self.trend = Some((change, comparison.into()));
        self
    }
    pub fn build(self) -> El {
        let t = self.theme;
        let size = match self.size {
            FigureSize::Small => FONT_SM,
            FigureSize::Medium => SPACE_5,
            FigureSize::Large => SPACE_8,
        };
        let mut main = row().center_y().gap(SPACE_1).child(
            text(self.value)
                .color(t.text)
                .font(numeric(size))
                .truncate(),
        );
        if !self.unit.is_empty() {
            main = main.child(t.description(self.unit));
        }
        let mut view = col()
            .role("group")
            .min_w(0.)
            .grow(1.)
            .padding(SPACE_3)
            .radius(t.radius(RADIUS_CARD))
            .fill(t.field)
            .gap(SPACE_1)
            .child(t.description(self.label))
            .child(main);
        if let Some((change, comparison)) = self.trend {
            let v = change
                .filter(|v| v.is_finite())
                .map(|v| (v * 10.).round() / 10.);
            let mut trend = row().center_y().gap(SPACE_1);
            let name = match v {
                None => "No comparison".to_owned(),
                Some(0.) => "No change".to_owned(),
                Some(v) => {
                    trend = trend.child(
                        icon(if v > 0. { &icons::UP } else { &icons::DOWN }, SPACE_3)
                            .color(t.muted)
                            .a11y_hidden(),
                    );
                    format!("{v:+.1}%")
                }
            };
            view =
                view.child(trend.child(t.description(format!("{name} {comparison}")).truncate()));
        }
        if let Some(visual) = self.visual {
            view = view.child(visual);
        }
        view
    }
}

impl Meter {
    /// Reject inverted or degenerate ranges and keep the last valid range.
    pub fn range(mut self, min: f64, max: f64) -> Self {
        if max > min && (max - min).is_finite() {
            self.min = min;
            self.max = max;
        }
        self
    }
    pub fn target(mut self, target: f64) -> Self {
        self.target = target.is_finite().then_some(target);
        self
    }
    pub fn warn_at(mut self, threshold: f64, message: impl Into<String>) -> Self {
        self.warn = Some((threshold, message.into()));
        self
    }
    pub fn value_text(mut self, text: impl Into<String>) -> Self {
        self.value_text = Some(text.into());
        self
    }
    pub fn description(mut self, text: impl Into<String>) -> Self {
        self.detail = Some(text.into());
        self
    }
    pub fn build(self) -> El {
        let t = self.theme;
        let value = if self.value.is_nan() {
            self.min
        } else {
            self.value.clamp(self.min, self.max)
        };
        let frac =
            |v: f64| ((v.clamp(self.min, self.max) - self.min) / (self.max - self.min)) as f32;
        let value_text = self
            .value_text
            .unwrap_or_else(|| format!("{:.0}%", 100. * frac(value)));
        let warning = self.warn.filter(|(limit, _)| value >= *limit);
        let ink = if warning.is_some() { t.caution } else { t.text };
        let mut header = row()
            .center_y()
            .gap(SPACE_2)
            .child(t.text(&self.label).truncate().grow(1.));
        if warning.is_some() {
            header = header.child(icon(&icons::WARNING, SPACE_4).color(ink));
        }
        let mut track = row()
            .w_full()
            .h(SPACE_2)
            .radius(SPACE_1)
            .clip_rounded(SPACE_1)
            .fill(t.neutral)
            .child(el().key("fill").w_frac(frac(value)).h_full().fill(ink));
        let mut description = Vec::new();
        if let Some(target) = self.target {
            description.push(format!("Target {target}"));
            track = track.child(
                row()
                    // Reserve the marker's width so the maximum stays visible.
                    .pin(Some(0.), Some(0.), Some(SPACE_0_5), Some(0.))
                    .child(el().w_frac(frac(target)))
                    .child(el().key("target").w(SPACE_0_5).h_full().fill(t.muted)),
            );
        }
        if let Some((_, warning)) = warning {
            description.push(warning);
        }
        if let Some(detail) = self.detail {
            description.push(detail);
        }
        let mut meter = col()
            .role("meter")
            .label(self.label)
            .range_value(value, self.min, self.max)
            .a11y_value(&value_text)
            .gap(SPACE_1)
            .child(
                header
                    .child(text(value_text).font(numeric(FONT_SM)).color(t.text))
                    .a11y_hidden(),
            )
            .child(track.a11y_hidden());
        if !description.is_empty() {
            let detail = description.join(" · ");
            meter = meter
                .description(&detail)
                .child(t.description(detail).wrap().a11y_hidden());
        }
        meter
    }
}
