use super::{Change, ColorOutcome, Hsva, change, hex, paint, target};
use crate::{Theme, foundation::motion, parts::icons, tokens::*};
use rune::{
    Color, Cursor, Direction, El, IntoPressHandler, Key, KeyHandler, Orientation, TxHandler, col,
    icon, memo, row,
};
use rune_headless::{Button, ListboxItem, aria_listbox};

/// A named, alpha-aware sample. Adding an action turns it into a button.
#[must_use]
pub struct ColorSwatch<'a> {
    theme: &'a Theme,
    key: String,
    sample: Swatch,
    action: Option<TxHandler>,
}

/// A named option for [`ColorSwatchPicker`].
#[derive(Clone, Debug)]
pub struct Swatch {
    label: String,
    value: Hsva,
    disabled: bool,
}

impl Swatch {
    /// Give a color an accessible name such as "Ocean".
    pub fn new(label: impl Into<String>, value: Hsva) -> Self {
        Self {
            label: label.into(),
            value,
            disabled: false,
        }
    }

    /// Keep a sample visible but skip it during keyboard navigation.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

/// A wrapping listbox of samples. Focus and selection are independent.
#[must_use]
pub struct ColorSwatchPicker<'a> {
    theme: &'a Theme,
    key: String,
    label: String,
    selected: Hsva,
    items: Vec<Swatch>,
    disabled: bool,
    read_only: bool,
    stack: bool,
    change: Option<Change>,
}

impl Theme {
    /// Display a named sample over the Inkstone transparency grid.
    pub fn color_swatch(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        value: Hsva,
    ) -> ColorSwatch<'_> {
        ColorSwatch {
            theme: self,
            key: key.into(),
            sample: Swatch::new(label, value),
            action: None,
        }
    }

    /// Start a single-select palette. Add colors with [`ColorSwatchPicker::swatch`].
    pub fn color_swatch_picker(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        selected: Hsva,
    ) -> ColorSwatchPicker<'_> {
        ColorSwatchPicker {
            theme: self,
            key: key.into(),
            label: label.into(),
            selected,
            items: Vec::new(),
            disabled: false,
            read_only: false,
            stack: false,
            change: None,
        }
    }
}

impl ColorSwatch<'_> {
    /// Disable activation and remove the sample from Tab order.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.sample.disabled = disabled;
        self
    }

    /// Supply an action such as opening a custom editor.
    pub fn on_press<M>(mut self, handler: impl IntoPressHandler<M>) -> Self {
        self.action = Some(motion::activation(handler.into_tx_handler()));
        self
    }

    /// Build a non-interactive image or a keyboard-accessible button.
    pub fn build(self) -> El {
        let t = self.theme;
        let Swatch {
            value,
            label,
            disabled,
        } = self.sample;
        let radius = t.radius(RADIUS_BADGE);
        let mut face = paint::patch(t, value, radius)
            .key(self.key)
            .description(hex(value));
        if disabled {
            face = face.layer_opacity(0.4);
        }
        if let Some(handler) = self.action {
            let hit = target(t);
            face = face
                .size(hit, hit)
                .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus);
            if !disabled {
                face = face.cursor(Cursor::Pointer);
            }
            Button::new(face)
                .label(label)
                .disabled(disabled)
                .on_press(handler)
                .build()
        } else {
            face.size(SPACE_6, SPACE_6)
                .role("img")
                .label(label)
                .disabled(disabled)
        }
    }
}

impl ColorSwatchPicker<'_> {
    /// Append a selectable color.
    pub fn swatch(self, label: impl Into<String>, color: Hsva) -> Self {
        self.item(Swatch::new(label, color))
    }

    /// Append an option, including its disabled state.
    pub fn item(mut self, swatch: Swatch) -> Self {
        self.items.push(swatch);
        self
    }

    /// Show full-width swatches in a single column.
    pub fn stack(mut self, stack: bool) -> Self {
        self.stack = stack;
        self
    }

    /// Remove the whole palette from the Tab sequence.
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Keep items focusable and suppress selection.
    pub fn read_only(mut self, read_only: bool) -> Self {
        self.read_only = read_only;
        self
    }

    /// Notify the app on selection. Moving focus alone never commits a color.
    pub fn on_change<S: 'static>(
        mut self,
        f: impl Fn(&mut S, Hsva, ColorOutcome) + 'static,
    ) -> Self {
        self.change = Some(change(f));
        self
    }

    /// Build the listbox. Arrow keys move focus, Space and Enter select.
    pub fn build(self) -> El {
        let t = self.theme;
        let size = target(t);
        let radius = t.radius(RADIUS_BADGE);
        let stack = self.stack;
        let body = if stack {
            col().gap(SPACE_1)
        } else {
            row().flex_wrap().gap(SPACE_2)
        };
        let mut list = aria_listbox(
            body.key(&self.key).w_full().no_focus_follows(),
            Some(&self.label),
            stack.then_some(Orientation::Vertical),
            false,
            None,
        )
        .disabled(self.disabled)
        .read_only(self.read_only);
        let count = self.items.len();
        let selected = self
            .items
            .iter()
            .position(|item| item.value.to_srgba8() == self.selected.to_srgba8());
        let mut keys = Vec::with_capacity(count);
        for (i, sample) in self.items.into_iter().enumerate() {
            let key = format!("{}-item-{i}", self.key);
            let chosen = Some(i) == selected;
            let Swatch {
                label,
                value,
                disabled,
            } = sample;
            let disabled = self.disabled || disabled;
            let mut item = paint::patch(t, value, radius)
                .key(&key)
                .center()
                .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus);
            item = if stack {
                item.w_full().h(t.control_height())
            } else {
                item.size(size, size)
            };
            if chosen {
                item = item
                    .child(
                        paint::layer()
                            .key("selection")
                            .radius(radius)
                            .border(FOCUS_WIDTH, t.brand),
                    )
                    .child(
                        icon(&icons::CHECK, SPACE_4)
                            .key("check")
                            .color(check_color(t, value))
                            .a11y_hidden(),
                    );
            }
            if disabled {
                item = item.layer_opacity(0.4);
            } else if !self.read_only
                && let Some(change) = self.change.clone()
            {
                let next = value.keep_hue(self.selected);
                item = item.cursor(Cursor::Pointer).press_on_return().on_press(
                    TxHandler::from_erased(move |s, tx| {
                        tx.instant();
                        change(s, next, ColorOutcome::Commit, tx);
                    }),
                );
            }
            let option = ListboxItem::new(&key, label)
                .description(hex(value))
                .disabled(disabled)
                .selected(chosen)
                .visual(item)
                .build_option_selected(Some((i, count)), chosen)
                .focusable(!disabled);
            keys.push((!disabled).then_some(key));
            list = list.child(option);
        }
        if self.disabled {
            return list;
        }
        let columns = if stack {
            1
        } else {
            let width = memo::layout_size(&self.key).map_or(size, |[width, _]| width);
            ((width + SPACE_2) / (size + SPACE_2)).floor().max(1.) as usize
        };
        list.on_key_handler(KeyHandler::from_erased(move |_, ev, tx| {
            if ev.mods.cmd || ev.mods.ctrl || ev.mods.alt {
                return false;
            }
            let Some(current) = keys
                .iter()
                .position(|k| k.is_some() && k.as_deref() == tx.focused())
            else {
                return false;
            };
            let rtl = tx.key_direction() == Direction::Rtl;
            let enabled = |&i: &usize| keys[i].is_some();
            let next = match ev.key {
                Key::Home => (0..count).find(enabled),
                Key::End => (0..count).rev().find(enabled),
                Key::Right | Key::Left if stack => None,
                Key::Right | Key::Left if (ev.key == Key::Left) != rtl => {
                    (0..current).rev().find(enabled)
                }
                Key::Right | Key::Left => (current + 1..count).find(enabled),
                Key::Up | Key::Down => {
                    let below = ev.key == Key::Down;
                    let row = current / columns;
                    (0..count)
                        .filter(enabled)
                        .filter(|i| {
                            let other = i / columns;
                            other != row && (other > row) == below
                        })
                        .min_by_key(|i| {
                            (
                                (i / columns).abs_diff(row),
                                (i % columns).abs_diff(current % columns),
                            )
                        })
                }
                _ => return false,
            };
            if let Some(key) = next.and_then(|i| keys[i].as_ref()) {
                tx.instant();
                tx.focus(key.clone(), true);
            }
            true
        }))
    }
}

fn check_color(t: &Theme, value: Hsva) -> Color {
    // Use whichever of black and white has greater contrast with the
    // composited sample, including the checker behind a translucent color.
    let luminance = |c: Color| c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
    let color = value.to_color();
    let background = (luminance(t.field) + luminance(t.field_hover)) / 2.;
    if luminance(color) * color.a + background * (1. - color.a) > 0.179 {
        Color::BLACK
    } else {
        Color::WHITE
    }
}
