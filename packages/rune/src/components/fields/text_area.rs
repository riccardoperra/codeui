use crate::{Theme, tokens::*};
use rune::{Color, El, TextEdit, Tx, auto_grow, col, text_input};
use rune_headless::TextField;

impl Theme {
    /// A three-line editor. Return adds a line, primary modifier + Return submits,
    /// and Tab advances to the next control.
    pub fn text_area(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        edit: &TextEdit,
    ) -> TextArea<'_> {
        let key = key.into();
        let input = text_input(edit, self.input_style())
            .w_full()
            .wrap_anywhere()
            .color(self.text)
            .no_focus_ring();
        let field = TextField::wrap(input)
            .key(&key)
            .label(label)
            .multiline(true)
            .return_inserts_newline(true)
            .indent_with_tab(false);
        TextArea {
            theme: self,
            field,
            key,
            min_rows: 3,
            max_rows: 3,
            disabled: false,
        }
    }
}

/// A multiline editor with a separate scrolling viewport for long drafts.
#[must_use]
pub struct TextArea<'a> {
    theme: &'a Theme,
    field: TextField,
    key: String,
    min_rows: usize,
    max_rows: usize,
    disabled: bool,
}

impl TextArea<'_> {
    /// Set how many lines are visible before the editor scrolls.
    pub fn rows(self, rows: usize) -> Self {
        self.auto_grow(rows, rows)
    }

    /// Grow to fit wrapped text between two line counts, then scroll the draft.
    pub fn auto_grow(mut self, min: usize, max: usize) -> Self {
        self.min_rows = min.max(1);
        self.max_rows = max.max(self.min_rows);
        self
    }

    /// Configure additional Rune input behavior such as paste, selection and IME hooks.
    pub fn configure(mut self, update: impl FnOnce(TextField) -> TextField) -> Self {
        self.field = update(self.field);
        self
    }

    pub fn placeholder(self, value: impl Into<String>, color: Color) -> Self {
        self.configure(|field| field.placeholder(value, color))
    }

    pub fn description(self, value: impl Into<String>) -> Self {
        self.configure(|field| field.description(value))
    }

    pub fn invalid(self, invalid: bool) -> Self {
        self.configure(|field| field.invalid(invalid))
    }

    pub fn required(self, required: bool) -> Self {
        self.configure(|field| field.required(required))
    }

    pub fn read_only(self, read_only: bool) -> Self {
        self.configure(|field| field.read_only(read_only))
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn on_edit<S: 'static>(self, access: impl Fn(&mut S) -> &mut TextEdit + 'static) -> Self {
        self.configure(|field| field.on_edit(access))
    }

    pub fn on_change<S: 'static>(self, change: impl Fn(&mut S, &mut Tx) + 'static) -> Self {
        self.configure(|field| field.on_change(change))
    }

    pub fn on_submit<S: 'static>(self, submit: impl Fn(&mut S, &mut Tx) + 'static) -> Self {
        self.configure(|field| field.on_submit(submit))
    }

    pub fn build(self) -> El {
        let t = self.theme;
        let editor = self.field.disabled(self.disabled).build();
        let viewport =
            auto_grow(editor, self.min_rows, self.max_rows).key(format!("{}-scroll", self.key));
        let shell = TextField::textbox_container(col())
            .w_full()
            .min_h(t.control_height())
            .px(SPACE_3)
            .py(SPACE_2)
            .fill(t.field)
            .radius(t.radius(RADIUS_MD))
            .focus_visible_within_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
            .child(viewport);
        if self.disabled {
            shell.layer_opacity(0.5)
        } else {
            t.hover_fill(shell, t.field_hover)
        }
    }
}
