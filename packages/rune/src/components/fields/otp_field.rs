use super::tabular;
use crate::{Theme, tokens::*};
use rune::{Autofill, Color, El, InputMode, Key, TextEdit, Tx, el, row, text, text_input};
use rune_headless::TextField;

impl Theme {
    /// A one-time code with a single native editor and one visual slot per character.
    /// The default accepts ASCII digits and ignores separators in pasted codes.
    pub fn otp_field<'a, S: 'static>(
        &'a self,
        key: impl Into<String>,
        label: impl Into<String>,
        edit: &'a TextEdit,
        length: u8,
        access: fn(&mut S) -> &mut TextEdit,
    ) -> OtpField<'a, S> {
        let key = key.into();
        let length = usize::from(length.max(1));
        let input = text_input(edit, self.input_style())
            .absolute(0., 0.)
            .w_full()
            .h_full()
            .color(Color::TRANSPARENT)
            .caret(Color::TRANSPARENT, Color::TRANSPARENT)
            .autofill(Autofill::OneTimeCode)
            .no_focus_ring();
        OtpField {
            theme: self,
            key: key.clone(),
            field: TextField::wrap(input).single_line().key(key).label(label),
            edit,
            access,
            length,
            group: length,
            accepts: |c| c.is_ascii_digit(),
            mode: InputMode::Numeric,
            disabled: false,
            read_only: false,
            change: None,
            complete: None,
        }
    }
}

type Callback<S> = Box<dyn Fn(&mut S, &mut Tx)>;

/// Slot layout is decorative. Rune handles Tab, paste, undo, IME, accessibility
/// selection and editing on one [TextEdit], including codes with a leading zero.
#[must_use]
pub struct OtpField<'a, S> {
    theme: &'a Theme,
    key: String,
    field: TextField,
    edit: &'a TextEdit,
    access: fn(&mut S) -> &mut TextEdit,
    length: usize,
    group: usize,
    accepts: fn(char) -> bool,
    mode: InputMode,
    disabled: bool,
    read_only: bool,
    change: Option<Callback<S>>,
    complete: Option<Callback<S>>,
}

impl<S: 'static> OtpField<'_, S> {
    /// Draw a separator every `size` slots. Zero keeps one group.
    pub fn group_size(mut self, size: u8) -> Self {
        self.group = if size == 0 {
            self.length
        } else {
            usize::from(size)
        };
        self
    }

    /// Override the digit filter and soft keyboard, e.g. for alphanumeric codes.
    pub fn accepts(mut self, mode: InputMode, accepts: fn(char) -> bool) -> Self {
        self.accepts = accepts;
        self.mode = mode;
        self
    }

    pub fn description(mut self, description: impl Into<String>) -> Self {
        self.field = self.field.description(description);
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn read_only(mut self, read_only: bool) -> Self {
        self.read_only = read_only;
        self
    }

    pub fn required(mut self, required: bool) -> Self {
        self.field = self.field.required(required);
        self
    }

    pub fn invalid(mut self, invalid: bool) -> Self {
        self.field = self.field.invalid(invalid);
        self
    }

    pub fn on_change(mut self, change: impl Fn(&mut S, &mut Tx) + 'static) -> Self {
        self.change = Some(Box::new(change));
        self
    }

    /// Called once per changed, complete code after [Self::on_change].
    pub fn on_complete(mut self, complete: impl Fn(&mut S, &mut Tx) + 'static) -> Self {
        self.complete = Some(Box::new(complete));
        self
    }

    fn slots(&self, size: f32) -> El {
        let t = self.theme;
        let ink = if self.disabled { t.disabled } else { t.text };
        let (start, end) = self.edit.range();
        let active = self
            .edit
            .text
            .get(..start)
            .map_or(0, |s| s.chars().count())
            .min(self.length - 1);
        let style = tabular(t.input_style());
        let mut chars = self.edit.text.char_indices();
        let mut slots = row().w_fit().h(size).center_y().gap(SPACE_2);
        for i in 0..self.length {
            if i > 0 && i % self.group == 0 {
                slots = slots.child(
                    el().size(SPACE_2, SPACE_0_5)
                        .radius(SPACE_0_5)
                        .fill(t.muted)
                        .a11y_hidden(),
                );
            }
            let mut slot = row()
                .size(size, size)
                .center()
                .key(format!("{}-slot-{i}", self.key))
                .fill(t.field)
                .radius(t.radius(RADIUS_MD))
                .a11y_hidden();
            if i == active {
                slot = slot.focus_ring_for(&self.key, FOCUS_WIDTH, FOCUS_OFFSET, t.focus);
            }
            if let Some((byte, ch)) = chars.next() {
                if self.edit.focused && (start..end).contains(&byte) {
                    slot = slot.fill(t.brand_soft);
                }
                slot = slot.child(text(ch.to_string()).font(style).color(ink).unselectable());
            } else if self.edit.focused && i == active && !self.read_only {
                slot = slot.child(el().size(1., style.line_px()).fill(ink));
            }
            slots = slots.child(slot);
        }
        slots
    }

    pub fn build(self) -> El {
        let size = self.theme.control_height();
        let slots = self.slots(size);
        let Self {
            field,
            key,
            edit,
            access,
            accepts,
            length,
            group,
            disabled,
            read_only,
            change,
            complete,
            mode,
            ..
        } = self;
        let mut input = field
            .disabled(disabled)
            .read_only(read_only)
            .on_edit(access)
            .build()
            .input_mode(mode);
        if !disabled {
            // The editor's unspaced glyph positions differ from the visible slots.
            input = input.on_input_press(move |s: &mut S, press, tx| {
                let x = press.pointer().x;
                let index = (0..length)
                    .find(|i| {
                        let left =
                            *i as f32 * (size + SPACE_2) + (*i / group) as f32 * 2. * SPACE_2;
                        x < left + size + SPACE_1
                    })
                    .unwrap_or(length - 1);
                let edit = access(s);
                let mut chars = edit.text.char_indices().skip(index).map(|(byte, _)| byte);
                let start = chars.next().unwrap_or(edit.text.len());
                let end = chars.next().unwrap_or(edit.text.len());
                if press.clicks() > 1 {
                    edit.set_selection(0, edit.text.len());
                } else if press.mods().shift {
                    edit.set_selection(edit.anchor, end);
                } else {
                    edit.set_selection(start, end);
                }
                tx.focus(&key, false);
                true
            });
        }
        if !disabled && !read_only {
            let previous = edit.text.clone();
            input = input
                .on_input_key(move |_: &mut S, event, _| {
                    matches!(&event.key, Key::Text(s) if !event.mods.cmd && !event.mods.ctrl && !s.chars().any(accepts))
                })
                .on_input_paste(move |s: &mut S, content, _| {
                    let count = content.text().chars().filter(|c| accepts(*c)).take(length).count();
                    if count == length {
                        let edit = access(s);
                        edit.set_selection(0, edit.text.len());
                    }
                    count == 0
                })
                .on_input_change(move |s: &mut S, tx| {
                    let edit = access(s);
                    let value: String = edit.text.chars().filter(|c| accepts(*c)).take(length).collect();
                    if value != edit.text {
                        edit.amend_text(value);
                    }
                    if edit.text == previous {
                        return;
                    }
                    if let Some(change) = &change {
                        change(s, tx);
                    }
                    if let Some(complete) = &complete
                        && access(s).text.chars().count() == length
                    {
                        complete(s, tx);
                    }
                });
        }
        slots.child(input)
    }
}
