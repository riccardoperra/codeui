use super::{
    ColorChannel, ColorFormat, ColorOutcome, ColorState, Hsva,
    editor::{Editor, editor_options},
    hex, paint,
};
use crate::{Theme, foundation::motion, tokens::*};
use rune::{Cursor, El, IntoPressHandler, TxHandler, col, el, row, text};
use rune_headless::{
    Button, ColorPickerLabel as Label,
    color_picker::{ColorLabelsFn, resolve_label},
};
use std::rc::Rc;

type OpenListener<S> = Rc<dyn Fn(&mut S, bool)>;

/// A swatch trigger with a popover containing a color area, hue and alpha
/// tracks, and switchable hex/RGB editors. Mount the layer with [`crate::root`].
#[must_use]
pub struct ColorPicker<'a, S> {
    editor: Editor<'a, S>,
    labels: Option<ColorLabelsFn>,
    eyedropper: Option<TxHandler>,
    open_change: Option<OpenListener<S>>,
}

impl Theme {
    /// Bind the whole picker to one app-owned state.
    pub fn color_picker<'a, S: 'static>(
        &'a self,
        key: impl Into<String>,
        label: impl Into<String>,
        state: &'a ColorState,
        lens: impl Fn(&mut S) -> &mut ColorState + 'static,
    ) -> ColorPicker<'a, S> {
        ColorPicker {
            editor: Editor::new(self, key, label, state, lens),
            labels: None,
            eyedropper: None,
            open_change: None,
        }
    }
}

impl<S: 'static> ColorPicker<'_, S> {
    editor_options!();

    /// Observe changes to the open state from the trigger, Escape or an outside press.
    pub fn on_open_change(mut self, f: impl Fn(&mut S, bool) + 'static) -> Self {
        self.open_change = Some(Rc::new(f));
        self
    }

    /// Override Rune's picker labels, e.g. for localization.
    pub fn labels(mut self, f: impl Fn(Label) -> Option<String> + 'static) -> Self {
        self.labels = Some(Rc::new(f));
        self
    }

    /// Expose sampling when the host can supply it. The handler can update the
    /// value directly or open an asynchronous OS sampler and apply its result later.
    pub fn eyedropper<M>(mut self, handler: impl IntoPressHandler<M>) -> Self {
        self.eyedropper = Some(handler.into_tx_handler());
        self
    }

    fn label(&self, label: Label) -> String {
        resolve_label(self.labels.as_ref(), label)
    }

    fn set_open(&self, open: bool) -> TxHandler {
        let lens = self.editor.lens.clone();
        let listener = self.open_change.clone();
        motion::activation(TxHandler::new(move |app: &mut S, _| {
            lens(app).set_open(open);
            if let Some(listener) = &listener {
                listener(app, open);
            }
        }))
    }

    fn trigger(&self, open: bool) -> El {
        let e = &self.editor;
        let t = e.theme;
        let value = e.state.value();
        let code = hex(value);
        let mut face = row()
            .key(&e.key)
            .h(t.control_height())
            .w_fit()
            .px(SPACE_2)
            .gap(SPACE_2)
            .center_y()
            .radius(t.radius(RADIUS_MD))
            .fill(t.field)
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
            .child(
                paint::patch(t, value, t.radius(RADIUS_BADGE))
                    .size(SPACE_4, SPACE_4)
                    .a11y_hidden(),
            )
            .child(
                text(&code)
                    .font(t.input_style().mono())
                    .color(t.text)
                    .w(t.input_style().size * 6.)
                    .a11y_hidden(),
            )
            .a11y_value(code);
        if e.disabled {
            face = face.layer_opacity(0.4);
        } else {
            face = t
                .hover_fill(face, t.field_hover)
                .cursor(Cursor::Pointer)
                .press_fill(t.neutral_active);
        }
        Button::new(face)
            .label(&e.label)
            .disabled(e.disabled)
            .on_press(self.set_open(!open))
            .build()
    }

    fn inputs(&self) -> El {
        let e = &self.editor;
        let t = e.theme;
        let lens = e.lens.clone();
        let format = e.state.format();
        let mut fields = row().w_full().center_y().gap(SPACE_2);
        let cell = |name: &str, input| {
            el().key(format!("{}-{name}-slot", e.key))
                .w(0.)
                .grow(1.)
                .min_w(0.)
                .child(input)
        };
        if format == ColorFormat::Rgb {
            for (key, channel, label) in [
                ("red", ColorChannel::Red, Label::Red),
                ("green", ColorChannel::Green, Label::Green),
                ("blue", ColorChannel::Blue, Label::Blue),
            ] {
                fields = fields.child(cell(
                    key,
                    e.part(key, self.label(label)).number(channel, false),
                ));
            }
        } else {
            fields = fields.child(cell(
                "hex",
                e.part("hex", self.label(Label::Hex)).hex_field(),
            ));
        }
        let toggle = t
            .button(
                format!("{}-format", e.key),
                self.label(Label::Format(format)),
            )
            .on_press(move |app: &mut S| lens(app).set_format(format.toggle()))
            .build()
            .label(self.label(Label::SwitchFormat(format.toggle())));
        fields.child(toggle)
    }

    fn panel(&self) -> El {
        let e = &self.editor;
        let t = e.theme;
        let value = e.state.value();
        let mut panel = col()
            .w_full()
            .gap(SPACE_3)
            .child(
                t.color_area(format!("{}-area", e.key), self.label(Label::Square), value)
                    .on_change(e.apply())
                    .build()
                    .autofocus(),
            )
            .child(
                t.color_slider(
                    format!("{}-hue", e.key),
                    self.label(Label::Hue),
                    value,
                    ColorChannel::Hue,
                )
                .on_change(e.apply())
                .build(),
            )
            .child(
                t.color_slider(
                    format!("{}-alpha", e.key),
                    self.label(Label::Alpha),
                    value,
                    ColorChannel::Alpha,
                )
                .on_change(e.apply())
                .build(),
            )
            .child(self.inputs());
        if let Some(handler) = &self.eyedropper {
            panel = panel.child(
                t.button(
                    format!("{}-eyedropper", e.key),
                    self.label(Label::Eyedropper),
                )
                .on_press(handler.clone())
                .build()
                .description(self.label(Label::EyedropperHelp)),
            );
        }
        panel
    }

    /// Return the inline trigger and mount the anchored editor while open.
    pub fn build(self, overlays: &mut Vec<El>) -> El {
        let e = &self.editor;
        let open = !e.disabled && e.state.is_open();
        let panel = if open { self.panel() } else { el() };
        e.theme
            .popover(&e.key, &e.label, panel)
            .trigger(self.trigger(open))
            .open(open)
            .on_close_handler(self.set_open(false))
            .build(overlays)
    }
}
