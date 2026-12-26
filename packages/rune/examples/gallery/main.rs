mod actions;
mod art;
mod clipboard;
mod commands;
mod inspector;
mod preferences;

#[cfg(test)]
#[path = "../../tests/support/mod.rs"]
mod support;
#[cfg(test)]
mod tests;

use art::{BACKDROPS, SAMPLES, artwork};
use clipboard::CopyState;
use codeui_rune::{
    Density, Scheme, TITLE, Theme,
    headless::{ComboboxState, SelectState, TooltipState},
    root,
    rune::{
        App, AppSpec, Cx, El, ScrollSpec, Shape, TextEdit, Tx, Waker, col, el, prefs::Prefs, row,
        text,
    },
    tokens::*,
};
use commands::shortcut;
use inspector::inspector;

const PANEL: f32 = 360.;
const PADDING: std::ops::RangeInclusive<f32> = 16.0..=64.0;
const STEP: f32 = 4.;
const PALETTES: [(&str, Scheme, Scheme); 3] = [
    ("Inkstone", Scheme::InkstoneLight, Scheme::InkstoneDark),
    ("Iris", Scheme::IrisLight, Scheme::IrisDark),
    ("Opal", Scheme::OpalLight, Scheme::OpalDark),
];

struct Studio {
    sample: usize,
    filename: TextEdit,
    lines: bool,
    header: bool,
    backdrop: usize,
    padding: f32,
    palette: usize,
    dark: Option<bool>,
    commands: ComboboxState,
    picker: SelectState,
    actions_open: bool,
    actions_hint: TooltipState,
    wake: Option<Waker>,
    copy: CopyState,
    prefs: Prefs,
}

impl Default for Studio {
    fn default() -> Self {
        Self {
            sample: 0,
            filename: TextEdit::new(SAMPLES[0].filename),
            lines: true,
            header: true,
            backdrop: 0,
            padding: 48.,
            palette: 0,
            dark: None,
            commands: ComboboxState::default(),
            picker: SelectState::default(),
            actions_open: false,
            actions_hint: TooltipState::tooltip(),
            wake: None,
            copy: CopyState::Ready,
            prefs: Prefs::memory(),
        }
    }
}

impl Studio {
    fn change_sample(&mut self, index: usize) {
        self.sample = index;
        self.filename = TextEdit::new(SAMPLES[index].filename);
    }

    fn poll(&mut self, _: f64, tx: &mut Tx) -> bool {
        let hint_changed = self.update_hint(tx);
        let copy_changed = self.poll_copy(tx);
        hint_changed || copy_changed
    }
}

fn header(s: &Studio, t: &Theme, narrow: bool) -> El {
    let mark = Shape::new()
        .stroke([[8., 5.], [2., 11.], [8., 17.]], 2.4, t.text)
        .stroke([[16., 5.], [22., 11.], [16., 17.]], 2.4, t.text)
        .stroke([[14., 2.], [10., 20.]], 2., t.text);
    let mut name = row()
        .grow(1.)
        .center_y()
        .gap(SPACE_2)
        .child(el().size(24., 22.).shape(mark).a11y_hidden())
        .child(text("CodeUI").font(TITLE).color(t.text));
    if !narrow {
        name = name.child(t.description("Snippet studio"));
    }
    let commands = t
        .button("open-commands", "Commands")
        .on_press(Studio::toggle_commands)
        .build()
        .help(if cfg!(target_os = "macos") {
            "⌘ K"
        } else {
            "Ctrl K"
        });
    row()
        .key("toolbar")
        .center_y()
        .gap(SPACE_2)
        .px(SPACE_2)
        .py(SPACE_1)
        .child(name)
        .child(commands)
        .child(
            t.button("copy", s.copy.label())
                .primary()
                .disabled(s.copy.busy())
                .on_press(Studio::copy_image)
                .build()
                .w(120.),
        )
}

fn view(s: &Studio, cx: &mut Cx<Studio>) -> El {
    let (width, height) = cx.window_size();
    let narrow = width <= BREAKPOINT_MD;
    let dark = s.dark.unwrap_or_else(|| cx.system_dark());
    let (_, day, night) = PALETTES[s.palette];
    let t = Theme::new(if dark { night } else { day }).with_density(if narrow {
        Density::Touch
    } else {
        Density::Comfortable
    });
    let mut overlays = Vec::new();
    let gap = SPACE_1_5;
    let room = if narrow {
        width - 2. * gap
    } else {
        width - PANEL - 3. * gap
    };
    let max_width = if narrow {
        540.
    } else {
        ((height - 110.) / 0.63).min(860.)
    };
    let frame = artwork(s, (room - 2. * SPACE_4).min(max_width).max(270.));
    let preview = t.island().key("preview").center().child(frame);
    let panel = inspector(s, &t, dark, &mut overlays);
    let content = if narrow {
        col()
            .key("stack")
            .scroll(ScrollSpec::default())
            .child(preview)
            .child(panel)
    } else {
        row()
            .key("columns")
            .child(preview.grow(1.).min_w(0.))
            .child(panel.w(PANEL).scroll(ScrollSpec::default()))
    };
    let base = col()
        .fill(t.page)
        .padding(gap)
        .gap(gap)
        .child(header(s, &t, narrow))
        .child(content.grow(1.).min_h(0.).gap(gap));
    s.command_menu(&t, dark, &mut overlays);
    root(base, overlays)
}

fn main() {
    App::new(AppSpec {
        min_size: Some((360., 480.)),
        scenes: &[
            ("light", |s: &mut Studio| s.dark = Some(false)),
            ("dark", |s| s.dark = Some(true)),
            ("commands", |s| s.toggle_commands()),
            ("actions", |s| s.actions_open = true),
        ],
        on_key: Some(shortcut),
        setup: Some(|s, wake| s.wake = Some(wake)),
        poll: Some(Studio::poll),
        ..AppSpec::new("CodeUI · Snippet studio", (1180., 760.), Studio::load, view)
    })
    .on_quit(|s, _| {
        if let Err(error) = s.save() {
            eprintln!("Could not save gallery settings: {error}");
        }
    })
    .run();
}
