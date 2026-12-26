use crate::{Theme, tokens::*};
use rune::{Align, TextEdit, text_input};
use rune_headless::TextField;

impl Theme {
    /// Rune reads the edit snapshot during layout and writes through `TextField::on_edit` on input.
    pub fn text_field(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        edit: &TextEdit,
    ) -> TextField {
        let input = text_input(edit, self.input_style())
            .align_y(Align::Center)
            .w_full()
            .h(self.control_height())
            .px(SPACE_3)
            .color(self.text)
            .fill(self.field)
            .radius(self.radius(RADIUS_MD))
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, self.focus);
        TextField::wrap(self.hover_fill(input, self.field_hover))
            .single_line()
            .key(key)
            .label(label)
    }
}
