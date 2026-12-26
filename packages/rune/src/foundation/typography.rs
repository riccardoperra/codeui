use crate::{Density, Theme, tokens::*};
use rune::{El, IntoTextStr, TextStyle, text};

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

impl Theme {
    pub(crate) fn input_style(&self) -> TextStyle {
        match self.density {
            Density::Touch => QUERY,
            _ => inter(FONT_SM, WEIGHT_NORMAL, LINE_SM),
        }
    }

    /// Body text in the default foreground colour.
    pub fn text(&self, content: impl IntoTextStr) -> El {
        text(content).font(BODY).color(self.text)
    }

    /// Secondary text for hints and supporting details.
    pub fn description(&self, content: impl IntoTextStr) -> El {
        text(content).font(META).color(self.muted)
    }

    /// A section title exposed as a heading to assistive technology.
    pub fn heading(&self, content: impl IntoTextStr) -> El {
        text(content)
            .role("heading")
            .font(SECTION)
            .color(self.muted)
    }
}
