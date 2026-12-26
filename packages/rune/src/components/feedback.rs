//! Status updates and loading indicators. Continuous effects run on Rune's renderer clock.
mod loading;
mod toast;
use crate::{SECTION, Theme, icons, tokens::*};
use rune::{El, LiveRegion, col, icon, row, text};
pub use toast::Toaster;

/// The urgency of a message also determines how it is announced.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Tone {
    #[default]
    Neutral,
    Success,
    Caution,
    Danger,
}

impl Theme {
    /// Inline feedback. Add a recovery action with `.child(...)` if available.
    pub fn alert(
        &self,
        tone: Tone,
        title: impl Into<String>,
        description: impl Into<String>,
    ) -> El {
        let title = title.into();
        let description = description.into();
        let (glyph, color) = match tone {
            Tone::Danger => (&icons::WARNING, self.error),
            Tone::Caution => (&icons::WARNING, self.caution),
            Tone::Success => (&icons::CHECK, self.success),
            Tone::Neutral => (&icons::INFO, self.muted),
        };
        let urgent = matches!(tone, Tone::Danger | Tone::Caution);
        let mut copy = col()
            .min_w(0.)
            .grow(1.)
            .gap(SPACE_1)
            .child(text(&title).font(SECTION).color(self.text).wrap());
        if !description.is_empty() {
            copy = copy.child(self.text(&description).wrap());
        }
        row()
            .role(if urgent { "alert" } else { "status" })
            .label(title)
            .description(description)
            .live_region(if urgent {
                LiveRegion::Assertive
            } else {
                LiveRegion::Polite
            })
            .padding(SPACE_3)
            .gap(SPACE_2)
            .radius(self.radius(RADIUS_CARD))
            .fill(self.group)
            .child(icon(glyph, SPACE_4).color(color).a11y_hidden())
            .child(copy.a11y_hidden())
    }
}
