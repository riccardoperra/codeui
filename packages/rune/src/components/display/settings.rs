use crate::{LABEL, Theme, tokens::*};
use rune::{El, col, row, text};

impl Theme {
    /// Stack rows directly inside a group island without separator lines.
    pub fn settings_group(&self, title: impl Into<String>) -> El {
        col()
            .role("group")
            .label(title)
            .py(SPACE_1_5)
            .fill(self.island)
            .radius(self.radius(RADIUS_CARD))
            .border(1., self.island_edge)
    }

    /// Supply the available width so the row can also reflow in a narrow pane.
    /// The control retains any explicit accessible name or description.
    pub fn settings_row(
        &self,
        width: f32,
        title: impl Into<String>,
        detail: impl Into<String>,
        mut control: El,
    ) -> El {
        let (title, detail) = (title.into(), detail.into());
        if control.label_ref().is_none() {
            control = control.label(&title);
        }
        let mut copy = col()
            .min_w(0.)
            .gap(SPACE_0_5)
            .child(text(&title).font(LABEL).color(self.text));
        if !detail.is_empty() {
            control = control.append_control_description(&detail);
            copy = copy.child(self.description(detail).wrap());
        }
        let face = if width < 900. {
            col().gap(SPACE_2).child(copy)
        } else {
            row().center_y().gap(SPACE_4).child(copy.grow(1.))
        };
        face.min_h(56.).py(SPACE_2).px(SPACE_4).child(control)
    }
}
