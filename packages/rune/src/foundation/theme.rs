use crate::tokens::*;
use rune::{Color, Shadow};

/// The Inkstone colour schemes available to native apps.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Scheme {
    InkstoneLight,
    InkstoneDark,
    IrisLight,
    IrisDark,
    OpalLight,
    OpalDark,
    ObsidianLight,
    ObsidianDark,
}

/// Control sizing and input defaults. Touch keeps full hit targets and suppresses hover feedback.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Density {
    Compact,
    #[default]
    Comfortable,
    Touch,
}

impl Density {
    /// Round to the nearest two logical pixels, as in Inkstone's CSS.
    pub fn height(self, base: f32) -> f32 {
        let factor = match self {
            Self::Compact => DENSITY_COMPACT,
            Self::Comfortable => DENSITY_COMFORTABLE,
            Self::Touch => DENSITY_TOUCH,
        };
        (base * factor / 2.0).round() * 2.0
    }
}

/// Resolved Inkstone colours, geometry and constructors for one view.
#[derive(Clone, Copy, Debug)]
pub struct Theme {
    pub density: Density,
    pub shadow: &'static [Shadow],
    pub radius_scale: f32,
    pub danger: Color,
    pub danger_hover: Color,
    pub danger_active: Color,
    pub on_danger: Color,
    pub error: Color,
    pub caution: Color,
    pub success: Color,
    pub toast: Color,
    pub on_toast: Color,
    pub brand_soft: Color,
    pub on_brand_soft: Color,
    pub page: Color,
    pub island: Color,
    pub group: Color,
    pub inset: Color,
    pub field: Color,
    pub field_hover: Color,
    pub dialog: Color,
    pub scrim: Color,
    pub island_edge: Color,
    pub menu_edge: Color,
    pub text: Color,
    pub muted: Color,
    pub hint: Color,
    pub tertiary: Color,
    pub disabled: Color,
    pub track: Color,
    pub focus: Color,
    pub brand: Color,
    pub brand_hover: Color,
    pub brand_active: Color,
    pub on_brand: Color,
    pub neutral: Color,
    pub neutral_hover: Color,
    pub neutral_active: Color,
    pub on_neutral: Color,
}

impl Theme {
    /// Resolve a scheme at [comfortable density](Density::Comfortable).
    pub fn new(scheme: Scheme) -> Self {
        resolve(scheme)
    }

    /// Use the standard light Inkstone scheme.
    pub fn light() -> Self {
        Self::new(Scheme::InkstoneLight)
    }

    /// Use the standard dark Inkstone scheme.
    pub fn dark() -> Self {
        Self::new(Scheme::InkstoneDark)
    }

    /// Interpolate the semantic colours in linear light with premultiplied alpha.
    /// Use a fraction from zero to one. Geometry and shadows follow the target.
    pub fn mix_colors(&self, target: &Self, amount: f32) -> Self {
        mix_colors(self, target, amount)
    }

    /// Return the same scheme with different control sizing.
    pub fn with_density(mut self, density: Density) -> Self {
        self.density = density;
        self
    }

    /// Height of a standard button or field in logical points.
    pub fn control_height(&self) -> f32 {
        self.density.height(HEIGHT_SM)
    }

    /// Apply the scheme’s radius multiplier to an Inkstone radius token.
    pub fn radius(&self, base: f32) -> f32 {
        base * self.radius_scale
    }
}
