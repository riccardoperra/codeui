use crate::{
    LABEL, Theme,
    foundation::motion::{self, FAST},
    tokens::*,
};
use rune::{Cursor, El, col, row, text};
use rune_headless::{RadioGroup, RadioItemState};

const MIN_CARD_WIDTH: f32 = SPACE_8 * 4.;
const PREVIEW_HEIGHT: f32 = SPACE_8 * 2. + SPACE_1;

impl Theme {
    /// A responsive grid of up to three cards per row with radio semantics.
    /// Customize the preview and badge with [Self::option_card] in `render_item`.
    pub fn option_card_group(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
    ) -> RadioGroup {
        let key = key.into();
        let t = *self;
        let grid = row().w_full().flex_wrap().gap(SPACE_2);
        RadioGroup::new(&key)
            .label(label)
            .container(motion::instant_keys(grid))
            .render_item(move |item| {
                t.option_card(item, None, None)
                    .key(format!("{key}-item-{}", item.id))
            })
    }

    /// Render one radio card. The group binds its checked state, accessible
    /// label, events and position. Describe meaningful preview or badge content
    /// in the radio's description so it is read once with its label.
    pub fn option_card(
        &self,
        state: RadioItemState<'_>,
        preview: Option<El>,
        badge: Option<El>,
    ) -> El {
        let disabled = state.disabled || state.aria_disabled;
        let mut card = col()
            // With gap added, at most three cards fit per line. A 128pt
            // minimum wraps to two or one in a narrower panel.
            .flex_basis_frac(0.30)
            .grow(1.)
            .min_w(MIN_CARD_WIDTH)
            .min_h(self.control_height())
            .padding(SPACE_3)
            .gap(SPACE_1)
            .fill(if state.checked {
                self.field_hover
            } else {
                self.field
            })
            .radius(self.radius(RADIUS_MD))
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, self.focus);
        if state.checked {
            card = card.border(FOCUS_WIDTH, self.focus);
        }
        if let Some(preview) = preview {
            card = card.child(
                col()
                    .key("preview")
                    .center()
                    .h(PREVIEW_HEIGHT)
                    .fill(self.page)
                    .radius(self.radius(RADIUS_MD - SPACE_1))
                    .clip_rounded(self.radius(RADIUS_MD - SPACE_1))
                    .child(preview)
                    .inert()
                    .a11y_hidden(),
            );
        }
        let ink = if disabled { self.disabled } else { self.text };
        let mut name = row()
            .center_y()
            .min_h(SPACE_5)
            .flex_wrap()
            .gap(SPACE_2)
            .child(text(state.label).font(LABEL).color(ink));
        if let Some(badge) = badge {
            name = name.child(badge.inert());
        }
        card = card.child(name.a11y_hidden());
        if let Some(detail) = state.description {
            card = card.child(self.description(detail).a11y_hidden());
        }
        if disabled {
            return card;
        }
        self.hover_fill(card, self.field_hover)
            .cursor(Cursor::Pointer)
            .press_scale(0.98)
            .press_motion(FAST, FAST)
    }
}
