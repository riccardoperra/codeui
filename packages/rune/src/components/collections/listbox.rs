use crate::{
    Theme,
    foundation::motion,
    parts::{floating::ROWS_MAX_HEIGHT, icons},
    tokens::*,
};
use rune::{Cursor, El, ScrollSpec, col, el, icon, row, text};
use rune_headless::{ComboboxOptionState, Listbox, ListboxItemState};

impl Theme {
    /// A roving listbox. Add Rune listbox items and handle `on_choose`.
    /// Use `active_id` and `on_active_id` to control the preview separately.
    pub fn listbox(&self, key: impl Into<String>, label: impl Into<String>) -> Listbox {
        let t = *self;
        Listbox::new(key)
            .label(label)
            .container(motion::instant_keys(rows()))
            .render_item(move |item| t.list_item(item, ""))
    }

    pub(super) fn list_item(&self, item: ListboxItemState<'_>, detail: &str) -> El {
        let content = self.option_label(item.label, detail, item.disabled);
        self.list_option(content, item.disabled, item.selected, false)
            .focus_highlight(self.field_hover)
            .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, self.focus)
    }

    pub(super) fn combo_option(&self, item: ComboboxOptionState<'_>, custom: Option<El>) -> El {
        let option = item.option;
        let content = custom
            .unwrap_or_else(|| self.option_label(&option.label, &option.detail, option.disabled));
        self.floating_target(self.list_option(content, option.disabled, item.selected, item.active))
    }

    pub(super) fn option_label(&self, label: &str, detail: &str, disabled: bool) -> El {
        let mut content = row().min_w(0.).center_y().gap(SPACE_2).child(
            text(label)
                .font(self.input_style())
                .truncate()
                .grow(1.)
                .color(if disabled { self.disabled } else { self.text }),
        );
        if !detail.is_empty() {
            content = content.child(self.description(detail).truncate().color(if disabled {
                self.disabled
            } else {
                self.muted
            }));
        }
        content
    }

    pub(super) fn list_option(
        &self,
        content: El,
        disabled: bool,
        selected: bool,
        active: bool,
    ) -> El {
        let mark = if selected {
            icon(&icons::CHECK, SPACE_4).color(if disabled { self.disabled } else { self.text })
        } else {
            el().size(SPACE_4, SPACE_4)
        };
        let face = row()
            .min_h(self.control_height())
            .px(SPACE_3)
            .gap(SPACE_2)
            .center_y()
            .radius(self.radius(RADIUS_NAV))
            .child(content.grow(1.).min_w(0.).a11y_hidden())
            .child(mark.a11y_hidden());
        let face = if selected {
            face.fill(self.field)
        } else {
            face
        };
        if disabled {
            return face;
        }
        let face = face.cursor(Cursor::Pointer);
        if active {
            face.fill(self.field_hover)
        } else {
            self.hover_fill(face, self.field_hover)
        }
    }
}

pub(super) fn rows() -> El {
    col()
        .min_h(0.)
        .max_h(ROWS_MAX_HEIGHT)
        .shrink()
        .scroll(ScrollSpec::default())
}
