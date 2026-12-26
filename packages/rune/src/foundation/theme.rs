use crate::tokens::*;
use rune::{Color, Shadow};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Scheme {
    InkstoneLight,
    InkstoneDark,
    IrisLight,
    IrisDark,
    OpalLight,
    OpalDark,
    ObsidianDark,
}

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

#[derive(Clone, Copy, Debug)]
pub struct Theme {
    pub density: Density,
    pub shadow: &'static [Shadow],
    pub radius_scale: f32,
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
    pub fn new(scheme: Scheme) -> Self {
        resolve(scheme)
    }

    pub fn light() -> Self {
        Self::new(Scheme::InkstoneLight)
    }

    pub fn dark() -> Self {
        Self::new(Scheme::InkstoneDark)
    }

    pub fn with_density(mut self, density: Density) -> Self {
        self.density = density;
        self
    }

    pub fn control_height(&self) -> f32 {
        self.density.height(HEIGHT_SM)
    }

    pub fn radius(&self, base: f32) -> f32 {
        base * self.radius_scale
    }
}
