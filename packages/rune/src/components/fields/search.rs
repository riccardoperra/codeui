use crate::{Theme, collections::Combobox, parts::icons, tokens::*};
use rune::{El, icon};

impl Theme {
    /// Editable search with application-supplied results.
    ///
    /// Populate the next frame's options in [Combobox::on_search_change]. The
    /// control preserves the typed query and the order and labels of those results,
    /// including matches whose displayed label does not contain the query.
    pub fn search<S: 'static>(&self, search: Combobox<'_, S>, overlays: &mut Vec<El>) -> El {
        self.combobox(
            search
                .external_filter(true)
                .indicator(icon(&icons::SEARCH, SPACE_4).color(self.muted)),
            overlays,
        )
    }
}
