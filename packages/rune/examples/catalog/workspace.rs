//! A responsive split view and app preferences.
use super::Catalog;
use codeui_rune::{
    LABEL, Theme,
    headless::{SegmentedItem, SelectOption, SelectState, TabItem},
    panels::PaneSize,
    rune::{El, Orientation, TextEdit, col, row, text},
    select_config, stack,
    tokens::*,
};

pub(super) struct State {
    filename: TextEdit,
    picker: SelectState,
    language: String,
    wrap: bool,
    autosave: bool,
    mode: usize,
    indent: f32,
    section: usize,
    pane: PaneSize,
    open: [bool; 2],
    detail: bool,
}
impl Default for State {
    fn default() -> Self {
        Self {
            filename: TextEdit::new("workspace.rs"),
            picker: SelectState::default(),
            language: "Rust".into(),
            wrap: true,
            autosave: true,
            mode: 0,
            indent: 4.,
            section: 0,
            pane: PaneSize::new(148.),
            open: [true, false],
            detail: false,
        }
    }
}

impl State {
    pub(super) fn reveal(&mut self, id: &str) {
        match id {
            "kbd" | "stack" => self.detail = true,
            "segmented-control" | "slider" => self.open[0] = true,
            _ => {}
        }
    }
}

fn editor(s: &State, t: &Theme, width: f32) -> El {
    let path = col()
        .min_w(0.)
        .gap(SPACE_2)
        .child(t.heading("Sources").truncate())
        .child(t.text("main.rs").truncate())
        .child(t.text(&s.filename.text).truncate());
    let code = col()
        .min_w(0.)
        .gap(SPACE_2)
        .child(text(&s.filename.text).font(LABEL).color(t.text).truncate())
        .child(t.description(&s.language))
        .child(t.text(format!("{} spaces", s.indent)).truncate());
    let split = t
        .resizable(
            "preview-split",
            "Sources",
            Orientation::Horizontal,
            s.pane,
            64.0..=(width - 2. * SPACE_4 - t.control_height() - 100.),
        )
        .build(path, code, |s: &mut Catalog, value, _| {
            s.workspace.pane = value
        })
        .h(96.);
    let info = t
        .collapsible(
            "keyboard-help",
            "Keyboard shortcuts",
            s.detail,
            stack(Orientation::Vertical)
                .child(
                    row()
                        .center_y()
                        .gap(SPACE_2)
                        .child(t.kbd("← →"))
                        .child(t.text("Resize the pane")),
                )
                .child(
                    row()
                        .center_y()
                        .gap(SPACE_2)
                        .child(t.kbd("Enter"))
                        .child(t.text("Collapse or restore")),
                ),
        )
        .on_toggle(|s: &mut Catalog| s.workspace.detail = !s.workspace.detail)
        .build();
    t.card().label("Editor preview").child(split).child(info)
}

fn settings(s: &State, t: &Theme, width: f32, overlays: &mut Vec<El>) -> El {
    let name = t
        .text_field("document", "File name", &s.filename)
        .placeholder("main.rs", t.muted)
        .on_edit(|s: &mut Catalog| &mut s.workspace.filename)
        .build();
    let language = t.select(
        select_config("language")
            .label("Language")
            .options(["Rust", "TypeScript", "Swift"].map(|v| SelectOption::new(v, v)))
            .current(Some(&s.language))
            .open_state(&s.picker, |s: &mut Catalog| &mut s.workspace.picker)
            .on_choose(|s: &mut Catalog, id, _| s.workspace.language = id.into()),
        overlays,
    );
    let config = t
        .card()
        .label("Document")
        .child(t.heading("Document"))
        .child(name)
        .child(language);
    let mode = t
        .segmented("white-space", "Whitespace")
        .selected(s.mode)
        .item(SegmentedItem::new("spaces", "Spaces"))
        .item(SegmentedItem::new("tabs", "Tabs"))
        .on_select_tx(|s: &mut Catalog, index, _, _| s.workspace.mode = index)
        .build();
    let amount = t
        .slider("indent", "Indentation", s.indent, 2.0..=8.0)
        .step(2.)
        .on_change(|s: &mut Catalog, value, _| s.workspace.indent = value)
        .build();
    let wrap = t
        .checkbox("wrap", "Wrap long lines", s.wrap)
        .on_toggle(|s: &mut Catalog| s.workspace.wrap = !s.workspace.wrap)
        .build();
    let autosave = t
        .switch("autosave", "Autosave", s.autosave)
        .on_toggle(|s: &mut Catalog| s.workspace.autosave = !s.workspace.autosave)
        .build();
    let group = t
        .settings_group("Editing")
        .child(t.settings_row(
            width,
            "Save on change",
            "Keep the draft up to date",
            autosave,
        ))
        .child(t.settings_row(width, "Line length", "Fit source to the window", wrap));
    let choices = t
        .accordion("preferences", "Editor settings")
        .item(
            t.collapsible(
                "indentation",
                "Indentation",
                s.open[0],
                col()
                    .gap(SPACE_2)
                    .child(mode)
                    .child(t.description(format!("{} columns", s.indent)))
                    .child(amount),
            )
            .on_toggle(|s: &mut Catalog| s.workspace.open[0] = !s.workspace.open[0]),
        )
        .item(
            t.collapsible(
                "shortcuts",
                "Navigation",
                s.open[1],
                t.text("Use Tab to reach a control, then its arrow keys to explore choices.")
                    .wrap(),
            )
            .on_toggle(|s: &mut Catalog| s.workspace.open[1] = !s.workspace.open[1]),
        )
        .build();
    col()
        .gap(SPACE_4)
        .child(config)
        .child(group)
        .child(t.card().label("Preferences").child(choices))
}

pub(super) fn view(s: &Catalog, t: &Theme, width: f32, overlays: &mut Vec<El>) -> El {
    let s = &s.workspace;
    let tabs = t
        .tabs("document-tabs", "Workspace")
        .selected(s.section)
        .tab(
            TabItem::new("preview", "Preview").panel(
                t.text("Try the divider with a pointer or the arrow keys.")
                    .wrap(),
            ),
        )
        .tab(
            TabItem::new("details", "Details")
                .panel(t.text("Changes in this example stay in memory.").wrap()),
        )
        .on_select(|s: &mut Catalog, i, _| s.workspace.section = i)
        .build();
    col()
        .gap(SPACE_4)
        .child(tabs)
        .child(codeui_rune::divider(Orientation::Horizontal))
        .child(editor(s, t, width))
        .child(settings(s, t, width, overlays))
}
