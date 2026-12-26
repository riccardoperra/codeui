use crate::{Theme, tokens::*};
use rune::{El, Icon, LiveRegion, LoopSpec, el, icon, row};

static RING: Icon = Icon {
    name: "codeui-ring",
    view: 24.,
    body: r#"<circle cx="12" cy="12" r="9" stroke-width="3" stroke="currentColor" fill="none"/>"#,
};
static QUARTER: Icon = Icon {
    name: "codeui-quarter",
    view: 24.,
    body: r#"<path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" fill="none" stroke-width="3" stroke-linecap="round"/>"#,
};
impl Theme {
    /// An unnamed spinner is decorative, for example beside a busy button's label.
    pub fn spinner(&self, size: f32, label: impl Into<String>) -> El {
        let label = label.into();
        let spin = LoopSpec::rotation(f64::from(MOTION_SLOW) * 3.).follow_clock(true);
        let glyph = el()
            .size(size, size)
            .child(
                icon(&RING, size)
                    .absolute(0., 0.)
                    .color(self.muted)
                    .opacity(0.25)
                    .a11y_hidden(),
            )
            .child(
                icon(&QUARTER, size)
                    .absolute(0., 0.)
                    .color(self.text)
                    .looping(spin)
                    .a11y_hidden(),
            );
        if label.trim().is_empty() {
            glyph.a11y_hidden()
        } else {
            glyph
                .role("status")
                .label(label)
                .live_region(LiveRegion::Polite)
        }
    }

    /// A decorative loading placeholder. Give the containing region a busy state.
    pub fn skeleton(&self, height: f32) -> El {
        let pulse = LoopSpec::opacity(f64::from(MOTION_SLOW) * 8., 0., 0.55, 1.)
            .easing(EASE_OUT)
            .follow_clock(true);
        el().w_full()
            .h(height)
            .radius(self.radius(RADIUS_SM))
            .fill(self.neutral)
            .a11y_hidden()
            .looping(pulse)
    }

    /// A labelled bar, determinate for fractions in `0..=1` and indeterminate for `None`.
    pub fn progress(&self, label: impl Into<String>, value: Option<f32>) -> El {
        let label = label.into();
        let mut root = rune::col()
            .w_full()
            .gap(SPACE_1)
            .role("progressbar")
            .label(&label);
        let mut header = row()
            .center_y()
            .gap(SPACE_2)
            .child(self.text(label).truncate().grow(1.));
        let indicator = el().key("fill").h_full().radius(SPACE_1).fill(self.brand);
        let indicator = match value {
            Some(value) => {
                let value = if value.is_nan() {
                    0.
                } else {
                    value.clamp(0., 1.)
                };
                let percent = format!("{:.0}%", value * 100.);
                root = root.range_value(value.into(), 0., 1.).a11y_value(&percent);
                header = header.child(self.description(percent));
                indicator.w_frac(value)
            }
            None => indicator
                .w_frac(0.25)
                .looping(LoopSpec::slide(1.4, [-1., 0.], [4., 0.])),
        };
        root.child(header.a11y_hidden()).child(
            row()
                .key("track")
                .w_full()
                .h(SPACE_1)
                .radius(SPACE_1)
                .clip_rounded(SPACE_1)
                .fill(self.neutral)
                .child(indicator)
                .a11y_hidden(),
        )
    }
}
