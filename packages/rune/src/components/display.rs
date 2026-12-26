//! Noninteractive content and standard settings layout.
mod avatar;
mod settings;
pub use avatar::{Avatar, avatar_hue, avatar_initials};

use crate::{LABEL, MICRO, Theme, divider, tokens::*};
use rune::{Cursor, El, Icon, Orientation, Pixels, SurfaceFit, col, el, icon, row, text};

impl Theme {
    /// A card accepts a heading, body and optional actions as ordinary Rune children.
    pub fn card(&self) -> El {
        col()
            .role("group")
            .fill(self.island)
            .padding(SPACE_4)
            .gap(SPACE_4)
            .radius(self.radius(RADIUS_CARD))
            .border(1., self.island_edge)
    }

    /// Neutral, single-word status tag.
    pub fn badge(&self, label: impl Into<String>) -> El {
        row()
            .w_fit()
            .center()
            .px(SPACE_1_5)
            .py(1.)
            .fill(self.neutral)
            .radius(self.radius(RADIUS_BADGE))
            .child(text(label.into()).font(MICRO).color(self.muted))
    }

    /// Show a keyboard shortcut. Bind the shortcut on the action itself.
    pub fn kbd(&self, shortcut: impl Into<String>) -> El {
        row()
            .w_fit()
            .center()
            .min_w(SPACE_5)
            .min_h(SPACE_5)
            .px(SPACE_1)
            .radius(self.radius(RADIUS_BADGE))
            .fill(self.field)
            .child(text(shortcut.into()).font(MICRO).color(self.muted))
    }

    /// Open an absolute URL through the platform. For in-app navigation,
    /// attach an application-specific press handler to the returned element.
    pub fn link(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        url: impl Into<String>,
    ) -> El {
        let label = label.into();
        let link = row()
            .key(key.into())
            .href(url)
            .label(&label)
            .focusable(true)
            .press_on_return()
            .cursor(Cursor::Pointer)
            .w_fit()
            .min_w(self.control_height())
            .min_h(self.control_height())
            .radius(self.radius(RADIUS_SM))
            .center_y()
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, self.focus)
            .child(
                text(label)
                    .font(LABEL)
                    .color(self.on_brand_soft)
                    .truncate()
                    .a11y_hidden(),
            );
        self.hover_fill(link, self.brand_soft)
    }

    /// A purely visual space between groups, or a semantic separator if a
    /// screen reader should announce the break.
    pub fn separator(&self, direction: Orientation, decorative: bool) -> El {
        let gap = divider(direction);
        if decorative { gap.a11y_hidden() } else { gap }
    }

    /// Display already-decoded pixels. Pass an empty alternative for decorative content.
    /// The caller sets the size in logical points and owns loading and caching.
    pub fn image(&self, pixels: &Pixels, alt: impl Into<String>, fit: SurfaceFit) -> El {
        image_semantics(el().pixels_fit(pixels, fit), alt.into())
    }

    /// Render a vector resource with the theme's foreground colour.
    /// Use an empty alternative inside a labelled button.
    pub fn svg_icon(&self, glyph: &'static Icon, size: f32, alt: impl Into<String>) -> El {
        image_semantics(icon(glyph, size).color(self.text), alt.into())
    }
}

fn image_semantics(view: El, alt: String) -> El {
    if alt.trim().is_empty() {
        view.a11y_hidden()
    } else {
        view.role("img").label(alt)
    }
}
