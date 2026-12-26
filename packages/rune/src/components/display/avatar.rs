use crate::{MICRO, Theme, tokens::*};
use rune::{El, Icon, Pixels, SurfaceFit, icon, oklch, row, text};

/// Web-compatible FNV-1a over the original UTF-16 code units.
pub fn avatar_hue(id: &str) -> u32 {
    id.encode_utf16().fold(0x811c9dc5u32, |hash, unit| {
        (hash ^ u32::from(unit)).wrapping_mul(0x01000193)
    }) % 360
}

/// Take the first character of the first and last words.
pub fn avatar_initials(name: &str) -> String {
    let mut words = name.split_whitespace();
    [words.next(), words.next_back()]
        .into_iter()
        .flatten()
        .filter_map(|s| s.chars().next())
        .flat_map(char::to_uppercase)
        .collect()
}

static UNASSIGNED: Icon = Icon {
    name: "codeui-unassigned",
    view: 28.,
    body: r#"<circle cx="14" cy="14" r="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>"#,
};

/// A portrait or initials, with a separate stable identifier for colour.
pub struct Avatar {
    theme: Theme,
    name: String,
    initials: Option<String>,
    hue: Option<u32>,
    picture: Option<El>,
    size: f32,
    tooltip: bool,
    unassigned: bool,
}

impl Theme {
    /// Empty names default to the unassigned state.
    pub fn avatar(&self, name: impl Into<String>) -> Avatar {
        let name = name.into();
        let unassigned = name.trim().is_empty();
        Avatar {
            theme: *self,
            name,
            initials: None,
            hue: None,
            picture: None,
            size: self.density.height(HEIGHT_XS),
            tooltip: true,
            unassigned,
        }
    }
}
impl Avatar {
    pub fn identifier(mut self, id: &str) -> Self {
        self.hue = Some(avatar_hue(id));
        self
    }
    pub fn initials(mut self, initials: impl Into<String>) -> Self {
        self.initials = Some(initials.into());
        self
    }
    pub fn picture(mut self, pixels: &Pixels) -> Self {
        self.picture = Some(self.theme.image(pixels, "", SurfaceFit::Fill));
        self
    }
    pub fn size(mut self, base_height: f32) -> Self {
        self.size = self.theme.density.height(base_height);
        self
    }
    pub fn tooltip(mut self, enabled: bool) -> Self {
        self.tooltip = enabled;
        self
    }
    pub fn unassigned(mut self, unassigned: bool) -> Self {
        self.unassigned = unassigned;
        self
    }

    pub fn build(self) -> El {
        let t = self.theme;
        let size = self.size;
        let name = if self.name.trim().is_empty() {
            "Unassigned".to_owned()
        } else {
            self.name
        };
        let mut frame = row()
            .role("img")
            .label(&name)
            .center()
            .w(size)
            .h(size)
            .radius(size / 2.)
            .clip_rounded(size / 2.);
        if self.tooltip {
            frame = frame.help(name.clone());
        }
        if self.unassigned {
            return frame.child(icon(&UNASSIGNED, size).color(t.muted).a11y_hidden());
        }
        let dark = t.text.luminance() > t.island.luminance();
        let (lightness, chroma) = if dark { (0.48, 0.07) } else { (0.86, 0.06) };
        let color = oklch(
            lightness,
            if self.hue.is_some() { chroma } else { 0. },
            self.hue.unwrap_or_default() as f32,
        );
        let child = self.picture.map_or_else(
            || {
                text(self.initials.unwrap_or_else(|| avatar_initials(&name)))
                    .font(MICRO)
                    .color(t.text)
                    .a11y_hidden()
            },
            |img| img.w(size).h(size),
        );
        frame
            .fill(color)
            .border(1., t.text.alpha(0.20))
            .child(child)
    }
}
