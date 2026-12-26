use crate::{LABEL, Theme, icons, tokens::*};
use rune::{Current, El, icon, row, text};

impl Theme {
    /// Pass links or application navigation buttons as ancestors. The last,
    /// current location is always plain text and has no separate tab stop.
    pub fn breadcrumbs(
        &self,
        label: impl Into<String>,
        ancestors: impl IntoIterator<Item = El>,
        current: impl Into<String>,
    ) -> El {
        let mut path = row().role("list").center_y().gap(SPACE_1).min_w(0.);
        for (index, link) in ancestors.into_iter().enumerate() {
            path = path.child(
                row()
                    .key(index.to_string())
                    .role("listitem")
                    .center_y()
                    .gap(SPACE_1)
                    .child(link)
                    .child(icon(&icons::RIGHT, SPACE_3).color(self.muted).a11y_hidden()),
            );
        }
        let current = row()
            .min_w(0.)
            .role("listitem")
            .current(Current::Page)
            .key("current")
            .child(text(current.into()).color(self.text).font(LABEL).truncate());
        row()
            .role("navigation")
            .label(label)
            .child(path.child(current))
    }
}
