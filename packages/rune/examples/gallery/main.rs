mod actions;
mod art;
mod preferences;

#[cfg(test)]
#[path = "../../tests/support/mod.rs"]
mod support;
#[cfg(test)]
mod tests;

use art::{BACKDROPS, SAMPLES, artwork};
use codeui_rune::{
    Density, Scheme, TITLE, Theme,
    headless::{
        ComboboxEvent, ComboboxOption, ComboboxState, SegmentedItem, Select, SelectOption,
        SelectState, TooltipState,
    },
    root,
    rune::{
        App, AppSpec, ClipboardContent, ClipboardImage, Cx, El, KeyEvent, LiveRegion, ScrollSpec,
        Shape, SubtreeCaptureOptions, TextEdit, Tx, Waker, col, el, prefs::Prefs, row, task, text,
    },
    tokens::*,
};

const PANEL: f32 = 360.;
const PADDING: std::ops::RangeInclusive<f32> = 16.0..=64.0;
const STEP: f32 = 4.;
const PALETTES: [(&str, Scheme, Scheme); 3] = [
    ("Inkstone", Scheme::InkstoneLight, Scheme::InkstoneDark),
    ("Iris", Scheme::IrisLight, Scheme::IrisDark),
    ("Opal", Scheme::OpalLight, Scheme::OpalDark),
];

#[derive(Default)]
enum CopyState {
    #[default]
    Ready,
    Capturing,
    Encoding(task::Reply<Option<ClipboardImage>>),
    Writing,
    Copied(f64),
    Failed,
}

impl CopyState {
    fn busy(&self) -> bool {
        matches!(self, Self::Capturing | Self::Encoding(_) | Self::Writing)
    }
}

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

    fn toggle_commands(&mut self) {
        self.actions_open = false;
        self.actions_hint.reset();
        self.picker.close();
        self.commands.step(ComboboxEvent::Toggle { current: None });
    }

    fn copy_image(&mut self, tx: &mut Tx) {
        if self.copy.busy() {
            return;
        }
        self.copy = CopyState::Capturing;
        tx.capture_subtree_with(
            "artwork",
            SubtreeCaptureOptions::new().scale(2.),
            |s: &mut Studio, pixels, tx| {
                let Ok(pixels) = pixels else {
                    s.copy_done(false, tx);
                    return;
                };
                match task::spawn_reply("encode snippet", s.wake.clone(), move || {
                    ClipboardImage::from_png(pixels.to_png().ok()?)
                }) {
                    Ok(job) => s.copy = CopyState::Encoding(job),
                    Err(_) => s.copy_done(false, tx),
                }
            },
        );
    }

    fn poll(&mut self, _: f64, tx: &mut Tx) -> bool {
        let changed = self.update_hint(tx);
        match &mut self.copy {
            CopyState::Encoding(job) => {
                let Some(result) = job.take() else {
                    return changed;
                };
                let Ok(Some(image)) = result else {
                    self.copy_done(false, tx);
                    return true;
                };
                self.copy = CopyState::Writing;
                tx.copy_rich_then(
                    ClipboardContent::default().with_image(image),
                    |s: &mut Studio, result, tx| s.copy_done(result.is_ok(), tx),
                );
                changed
            }
            CopyState::Copied(until) if tx.clock() >= *until => {
                self.copy = CopyState::Ready;
                true
            }
            _ => changed,
        }
    }

    fn copy_done(&mut self, ok: bool, tx: &mut Tx) {
        if ok {
            let until = tx.clock() + 2.;
            self.copy = CopyState::Copied(until);
            tx.wake_at(until);
            tx.announce("Image copied", LiveRegion::Polite);
        } else {
            self.copy = CopyState::Failed;
            tx.announce("Could not copy image", LiveRegion::Assertive);
        }
    }

    fn command_menu(&self, t: &Theme, dark: bool, overlays: &mut Vec<El>) {
        if !self.commands.is_open() {
            return;
        }
        let mut options = vec![
            ComboboxOption::new("copy", "Copy image").disabled(self.copy.busy()),
            ComboboxOption::new("lines", "Toggle line numbers"),
            ComboboxOption::new("header", "Toggle window header"),
            ComboboxOption::new("dark", "Toggle dark mode"),
            ComboboxOption::new("system", "Use system appearance").disabled(self.dark.is_none()),
            ComboboxOption::new("padding", "Adjust padding"),
        ];
        options.extend(actions::ITEMS.map(|(id, label)| ComboboxOption::new(id, label)));
        options.extend(
            SAMPLES
                .iter()
                .map(|sample| ComboboxOption::new(sample.filename, sample.name).detail("Sample")),
        );
        options.extend(BACKDROPS.map(|name| ComboboxOption::new(name, name).detail("Backdrop")));
        options
            .extend(PALETTES.map(|(name, ..)| ComboboxOption::new(name, name).detail("Interface")));
        t.command_menu(
            "commands",
            "Search commands",
            &self.commands,
            options,
            |s: &mut Studio| &mut s.commands,
            move |s, id, tx| match id {
                "copy" => s.copy_image(tx),
                "lines" => s.lines = !s.lines,
                "header" => s.header = !s.header,
                "dark" => s.dark = Some(!dark),
                "system" => s.dark = None,
                "padding" => tx.focus(id, true),
                id => {
                    if let Some(i) = SAMPLES.iter().position(|sample| sample.filename == id) {
                        s.change_sample(i);
                    } else if let Some(i) = BACKDROPS.iter().position(|name| *name == id) {
                        s.backdrop = i;
                    } else if let Some(i) = PALETTES.iter().position(|(name, ..)| *name == id) {
                        s.palette = i;
                    } else {
                        s.run_action(id, tx);
                    }
                }
            },
        )
        .build(overlays);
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
    let status = match s.copy {
        CopyState::Ready => "Copy image",
        CopyState::Capturing | CopyState::Encoding(_) | CopyState::Writing => "Copying…",
        CopyState::Copied(_) => "Copied",
        CopyState::Failed => "Retry copy",
    };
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
            t.button("copy", status)
                .primary()
                .disabled(s.copy.busy())
                .on_press(Studio::copy_image)
                .build()
                .w(120.),
        )
}

fn choice(
    t: &Theme,
    key: &str,
    label: &str,
    names: [&str; 3],
    index: usize,
    select: fn(&mut Studio, usize),
) -> El {
    let mut group = t.segmented(key, label).selected(index);
    for name in names {
        group = group.item(SegmentedItem::new(name, name));
    }
    group
        .on_select(move |s: &mut Studio, i, _| select(s, i))
        .build()
}

fn inspector(s: &Studio, t: &Theme, dark: bool, overlays: &mut Vec<El>) -> El {
    let sample = t.select(
        Select::new("sample")
            .label("Sample")
            .options(
                SAMPLES
                    .each_ref()
                    .map(|item| SelectOption::new(item.filename, item.name)),
            )
            .current(Some(SAMPLES[s.sample].filename))
            .open_state(&s.picker, |s: &mut Studio| &mut s.picker)
            .on_choose(|s: &mut Studio, id, _| {
                if let Some(i) = SAMPLES.iter().position(|sample| sample.filename == id) {
                    s.change_sample(i);
                }
            }),
        overlays,
    );
    let file = t
        .text_field("filename", "File name", &s.filename)
        .placeholder(SAMPLES[s.sample].filename, t.muted)
        .on_edit(|s: &mut Studio| &mut s.filename)
        .build();
    let code = t
        .group()
        .gap(SPACE_3)
        .child(sample)
        .child(
            col()
                .gap(SPACE_1_5)
                .child(t.description("File name"))
                .child(file),
        )
        .child(
            t.checkbox("show-header", "Window header", s.header)
                .on_toggle(|s: &mut Studio| s.header = !s.header)
                .build(),
        )
        .child(
            t.checkbox("line-numbers", "Line numbers", s.lines)
                .on_toggle(|s: &mut Studio| s.lines = !s.lines)
                .build(),
        );
    let background = t
        .group()
        .child(choice(
            t,
            "backdrop",
            "Backdrop",
            BACKDROPS,
            s.backdrop,
            |s, i| s.backdrop = i,
        ))
        .child(
            row()
                .justify_between()
                .mt(SPACE_1)
                .child(t.text("Padding"))
                .child(
                    t.description(format!("{} px", s.padding))
                        .font(codeui_rune::META.features("'tnum' 1")),
                ),
        )
        .child(
            t.slider("padding", "Padding", s.padding, PADDING)
                .step(STEP)
                .value_text(format!("{} px", s.padding))
                .on_change(|s: &mut Studio, v, _| s.padding = v)
                .build(),
        );
    let appearance = t
        .group()
        .child(choice(
            t,
            "theme",
            "Interface theme",
            PALETTES.map(|(name, ..)| name),
            s.palette,
            |s, i| s.palette = i,
        ))
        .child(
            t.switch("mode", "Dark mode", dark)
                .on_toggle(move |s: &mut Studio| s.dark = Some(!dark))
                .build(),
        );
    let heading = row()
        .center_y()
        .justify_between()
        .child(t.heading("Snippet"))
        .child(s.actions(t, overlays));
    t.island()
        .key("inspector")
        .gap(SPACE_3)
        .child(heading)
        .child(code)
        .child(t.heading("Backdrop"))
        .child(background)
        .child(t.heading("Interface"))
        .child(appearance)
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

fn shortcut(s: &mut Studio, key: &KeyEvent, tx: &mut Tx) -> bool {
    if !key.is_command('k') {
        return false;
    }
    if !tx.key_repeat() {
        tx.instant();
        s.toggle_commands();
    }
    true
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
