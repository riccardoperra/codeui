use super::{ColorChannel, ColorFormat, ColorOutcome, Hsva, hex};
use crate::Theme;
use rune::{El, Key, Mods, TextEdit};
use rune_headless::{
    NumberField, NumberFieldState,
    color_picker::{HexDraft, HexEvent, step_hex},
};
use std::{collections::HashMap, rc::Rc};

/// Application-owned editing state. One instance can drive a hex field,
/// several different channel fields and the picker for the same color.
#[derive(Clone, Debug)]
pub struct ColorState {
    value: Hsva,
    hex: TextEdit,
    draft: HexDraft,
    before_hex: Hsva,
    // Allocate an editor only after a channel is used. Rune synchronizes
    // idle drafts via NumberField::controlled_value on the next render.
    numbers: HashMap<ColorChannel, NumberFieldState>,
    // NumberField tracks the latest valid number. An Escape must also restore
    // the original color, including precision the displayed integer omits.
    before_channel: Option<(ColorChannel, Hsva)>,
    open: bool,
    format: ColorFormat,
}

impl Default for ColorState {
    fn default() -> Self {
        Self::new(Hsva::default())
    }
}

impl ColorState {
    /// Start with a closed popover and hex editing.
    pub fn new(value: Hsva) -> Self {
        let value = Hsva::from_hsv(value.hsv(), value.a);
        Self {
            value,
            hex: TextEdit::new(hex(value)),
            draft: HexDraft::Synced,
            before_hex: value,
            numbers: HashMap::new(),
            before_channel: None,
            open: false,
            format: ColorFormat::Hex,
        }
    }

    /// The current value, including any valid in-progress preview.
    pub fn value(&self) -> Hsva {
        self.value
    }

    /// Synchronize the editors after a change from the app or a standalone track.
    pub fn set_value(&mut self, value: Hsva) {
        self.before_channel = None;
        self.value = Hsva::from_hsv(value.hsv(), value.a);
        let text = hex(self.value);
        if self.hex.text != text {
            self.hex.replace_text(text);
        }
        step_hex(&mut self.draft, HexEvent::Settled);
    }

    /// Inspect the uncommitted text, including partial hex codes.
    pub fn hex_text(&self) -> &str {
        &self.hex.text
    }

    /// Whether the picker is open.
    pub fn is_open(&self) -> bool {
        self.open
    }

    /// Open or close the associated popover programmatically.
    pub fn set_open(&mut self, open: bool) {
        self.open = open;
    }

    /// The active picker editor.
    pub fn format(&self) -> ColorFormat {
        self.format
    }

    /// Switch the picker between hex and RGB input.
    pub fn set_format(&mut self, format: ColorFormat) {
        self.format = format;
    }

    fn parsed(&self) -> Option<Hsva> {
        let text = self.hex.text.trim();
        let mut color = Hsva::from_hex(text)?.keep_hue(self.before_hex);
        if matches!(text.trim_start_matches('#').len(), 3 | 6) {
            color.a = self.before_hex.a;
        }
        Some(color)
    }

    fn preview(&mut self) -> Option<Hsva> {
        if self.draft == HexDraft::Synced {
            self.before_hex = self.value;
        }
        step_hex(&mut self.draft, HexEvent::Edited);
        self.value = self.parsed()?;
        Some(self.value)
    }

    fn settle(&mut self, cancel: bool) -> Option<(Hsva, ColorOutcome)> {
        if step_hex(&mut self.draft, HexEvent::CommitAsked { force: false }).is_empty() {
            return None;
        }
        let (value, outcome) = match self.parsed() {
            Some(color) if !cancel => (color, ColorOutcome::Commit),
            _ => (self.before_hex, ColorOutcome::Cancel),
        };
        self.set_value(value);
        Some((value, outcome))
    }
}

type Lens<S> = Rc<dyn Fn(&mut S) -> &mut ColorState>;
pub(super) type Listener<S> = Rc<dyn Fn(&mut S, Hsva, ColorOutcome)>;

pub(super) struct Editor<'a, S> {
    pub(super) theme: &'a Theme,
    pub(super) key: String,
    pub(super) label: String,
    pub(super) state: &'a ColorState,
    pub(super) lens: Lens<S>,
    pub(super) listener: Option<Listener<S>>,
    pub(super) disabled: bool,
    read_only: bool,
}

/// An editable hex code. Incomplete text stays local until Enter or blur.
/// Escape or an invalid commit restores the pre-edit color.
#[must_use]
pub struct ColorField<'a, S> {
    editor: Editor<'a, S>,
}

/// A numeric spinbutton with channel-specific bounds and optional steppers.
#[must_use]
pub struct ColorChannelField<'a, S> {
    editor: Editor<'a, S>,
    channel: ColorChannel,
    steppers: bool,
}

impl Theme {
    /// Edit a hex code. Three- and six-digit codes preserve the current alpha.
    pub fn color_field<'a, S: 'static>(
        &'a self,
        key: impl Into<String>,
        label: impl Into<String>,
        state: &'a ColorState,
        lens: impl Fn(&mut S) -> &mut ColorState + 'static,
    ) -> ColorField<'a, S> {
        ColorField {
            editor: Editor::new(self, key, label, state, lens),
        }
    }

    /// Edit one channel numerically, with Up/Down, Page Up/Down and steppers.
    pub fn color_channel_field<'a, S: 'static>(
        &'a self,
        key: impl Into<String>,
        label: impl Into<String>,
        channel: ColorChannel,
        state: &'a ColorState,
        lens: impl Fn(&mut S) -> &mut ColorState + 'static,
    ) -> ColorChannelField<'a, S> {
        ColorChannelField {
            editor: Editor::new(self, key, label, state, lens),
            channel,
            steppers: true,
        }
    }
}

macro_rules! editor_options {
    () => {
        /// Make the control unavailable and remove it from Tab order.
        pub fn disabled(mut self, disabled: bool) -> Self {
            self.editor.disabled = disabled;
            self
        }

        /// Observe changes after [`ColorState`] has been updated.
        pub fn on_change(mut self, f: impl Fn(&mut S, Hsva, ColorOutcome) + 'static) -> Self {
            self.editor.listener = Some(Rc::new(f));
            self
        }
    };
}
pub(super) use editor_options;

impl<S: 'static> ColorField<'_, S> {
    editor_options!();

    /// Allow selection and copying without editing.
    pub fn read_only(mut self, read_only: bool) -> Self {
        self.editor.read_only = read_only;
        self
    }

    /// Build a monospace hex text input.
    pub fn build(self) -> El {
        self.editor.hex_field()
    }
}

impl<S: 'static> ColorChannelField<'_, S> {
    editor_options!();

    /// Allow selection and copying without editing.
    pub fn read_only(mut self, read_only: bool) -> Self {
        self.editor.read_only = read_only;
        self
    }

    /// Keep just the input in a compact editor row.
    pub fn steppers(mut self, visible: bool) -> Self {
        self.steppers = visible;
        self
    }

    /// Build the numeric channel input.
    pub fn build(self) -> El {
        self.editor.number(self.channel, self.steppers)
    }
}

impl<'a, S: 'static> Editor<'a, S> {
    pub(super) fn new(
        theme: &'a Theme,
        key: impl Into<String>,
        label: impl Into<String>,
        state: &'a ColorState,
        lens: impl Fn(&mut S) -> &mut ColorState + 'static,
    ) -> Self {
        Self {
            theme,
            key: key.into(),
            label: label.into(),
            state,
            lens: Rc::new(lens),
            listener: None,
            disabled: false,
            read_only: false,
        }
    }

    pub(super) fn part(&self, suffix: &str, label: String) -> Self {
        Self {
            key: format!("{}-{suffix}", self.key),
            label,
            lens: self.lens.clone(),
            listener: self.listener.clone(),
            ..*self
        }
    }

    pub(super) fn apply(&self) -> impl Fn(&mut S, Hsva, ColorOutcome) + use<S> {
        let lens = self.lens.clone();
        let listener = self.listener.clone();
        move |app: &mut S, color, outcome| {
            lens(app).set_value(color);
            if let Some(listener) = &listener {
                listener(app, color, outcome);
            }
        }
    }

    pub(super) fn hex_field(&self) -> El {
        let lens = self.lens.clone();
        let edit = self.lens.clone();
        let listener = self.listener.clone();
        let invalid = self.state.draft == HexDraft::Editing && self.state.parsed().is_none();
        let mut input = self
            .theme
            .text_field(&self.key, &self.label, &self.state.hex)
            .disabled(self.disabled)
            .read_only(self.read_only)
            .invalid(invalid)
            .description("Hex color. Use three, four, six or eight digits.")
            .on_edit(move |app: &mut S| &mut edit(app).hex);

        if !self.read_only {
            let settle = || {
                let lens = self.lens.clone();
                let listener = self.listener.clone();
                move |app: &mut S, cancel| {
                    let Some((value, outcome)) = lens(app).settle(cancel) else {
                        return false;
                    };
                    if let Some(listener) = &listener {
                        listener(app, value, outcome);
                    }
                    true
                }
            };
            let (submit, blur, escape) = (settle(), settle(), settle());
            input = input
                .on_change(move |app: &mut S, _| {
                    if let Some(color) = lens(app).preview()
                        && let Some(listener) = &listener
                    {
                        listener(app, color, ColorOutcome::Live);
                    }
                })
                .on_submit(move |app: &mut S, _| {
                    submit(app, false);
                })
                .on_blur(move |app: &mut S, _| {
                    blur(app, false);
                })
                .on_key(move |app: &mut S, event, _| event.key == Key::Escape && escape(app, true));
        }
        let ink = if self.disabled {
            self.theme.disabled
        } else {
            self.theme.text
        };
        input
            .build()
            .font(self.theme.input_style().mono())
            .color(ink)
            .select_all_on_focus(true)
    }

    pub(super) fn number(&self, channel: ColorChannel, steppers: bool) -> El {
        let lens = self.lens.clone();
        let cancel_lens = self.lens.clone();
        let cancel = self.apply();
        let update = |outcome| {
            let lens = self.lens.clone();
            let listener = self.listener.clone();
            move |app: &mut S, value: Option<f64>| {
                if let Some(value) = value {
                    let state = lens(app);
                    let before = state.before_channel.unwrap_or((channel, state.value));
                    let color = channel.with_value(state.value, value as f32);
                    state.set_value(color);
                    if outcome == ColorOutcome::Live {
                        state.before_channel = Some(before);
                    }
                    if let Some(listener) = &listener {
                        listener(app, color, outcome);
                    }
                }
            }
        };
        let empty = NumberFieldState::empty();
        let field = NumberField::new(self.state.numbers.get(&channel).unwrap_or(&empty))
            .label(&self.label)
            .disabled(self.disabled)
            .read_only(self.read_only)
            .range(0.0..=f64::from(channel.max()))
            .integer()
            .allow_empty(false)
            .select_all_on_focus(true)
            .controlled_value(Some(f64::from(channel.value(self.state.value).round())))
            .on_edit(move |app: &mut S| lens(app).numbers.entry(channel).or_default())
            .on_key(move |app: &mut S, event, _| {
                if event.key != Key::Escape || event.mods != Mods::default() {
                    return false;
                }
                let state = cancel_lens(app);
                let Some((_, original)) = state.before_channel.filter(|(axis, _)| *axis == channel)
                else {
                    return false;
                };
                state
                    .numbers
                    .entry(channel)
                    .or_default()
                    .set_value(Some(f64::from(channel.value(original).round())));
                cancel(app, original, ColorOutcome::Cancel);
                true
            })
            .on_change(update(ColorOutcome::Live))
            .on_commit(update(ColorOutcome::Commit));
        if steppers {
            self.theme.number_field(&self.key, field)
        } else {
            self.theme.number_input(&self.key, field)
        }
    }
}
