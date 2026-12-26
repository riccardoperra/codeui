//! Explore a code review with local changes, editor choices and build results.
use super::Catalog;
use codeui_rune::{
    Theme,
    collections::{Combobox, VirtualizedListboxState},
    headless::{
        ComboboxOption, ComboboxState, ListboxItem, RadioItem, SegmentedItem, TableColumnSpec,
        TableState,
    },
    rune::{El, col, el, row},
    tokens::*,
};
use std::rc::Rc;

struct Run {
    task: &'static str,
    target: &'static str,
    seconds: u32,
}

pub(super) struct State {
    language: String,
    language_query: ComboboxState,
    branch: String,
    branch_query: ComboboxState,
    layout: usize,
    wrap: bool,
    hints: [bool; 3],
    indent: usize,
    save: [bool; 3],
    folder: usize,
    files: Rc<[ComboboxOption]>,
    highlighted: VirtualizedListboxState,
    current_file: String,
    grid: TableState,
    runs: Vec<Run>,
}

const FOLDERS: [&str; 3] = ["Components", "Editor", "Preview"];
const SAVE: [&str; 3] = ["Format code", "Organize imports", "Run checks"];

fn snapshots(folder: usize) -> Rc<[ComboboxOption]> {
    let path = FOLDERS[folder].to_lowercase();
    (1..=1_000)
        .map(|index| {
            let name = format!("{path}-{index:04}.png");
            ComboboxOption::new(name.clone(), name).detail(if index % 2 == 0 {
                "Light"
            } else {
                "Dark"
            })
        })
        .collect()
}

impl Default for State {
    fn default() -> Self {
        let files = snapshots(0);
        Self {
            language: "rs".into(),
            language_query: ComboboxState::default(),
            branch: "main".into(),
            branch_query: ComboboxState::default(),
            layout: 1,
            wrap: true,
            hints: [true, false, true],
            indent: 1,
            save: [true, true, false],
            folder: 0,
            current_file: files[0].id.clone(),
            files,
            highlighted: VirtualizedListboxState::default(),
            grid: TableState::default(),
            runs: [
                ("Format", "Workspace", 4),
                ("Lint", "UI", 19),
                ("Unit tests", "Core", 8),
                ("Build", "Desktop", 42),
                ("Snapshots", "UI", 28),
                ("Docs", "Site", 14),
                ("Package", "Desktop", 36),
                ("Archive", "Artifacts", 6),
            ]
            .into_iter()
            .map(|(task, target, seconds)| Run {
                task,
                target,
                seconds,
            })
            .collect(),
        }
    }
}

pub(super) fn view(s: &Catalog, t: &Theme, width: f32, overlays: &mut Vec<El>) -> El {
    let state = &s.collections;
    col()
        .w(width)
        .gap(SPACE_4)
        .child(target(state, t, overlays))
        .child(diff(state, *t))
        .child(editor(state, t))
        .child(changes(state, t))
        .child(checks(state, t))
}

fn target(s: &State, t: &Theme, overlays: &mut Vec<El>) -> El {
    let language = Combobox::new(
        "review-language",
        "Language",
        &s.language_query,
        [
            ComboboxOption::new("rs", "Rust").detail(".rs"),
            ComboboxOption::new("tsx", "TypeScript").detail(".tsx"),
            ComboboxOption::new("css", "CSS").detail(".css"),
            ComboboxOption::new("go", "Go").detail(".go"),
            ComboboxOption::new("py", "Python").detail(".py"),
        ],
        |s: &mut Catalog| &mut s.collections.language_query,
    )
    .current(Some(&s.language))
    .placeholder("Find a language")
    .on_choose(|s, id, _| s.collections.language = id.into());
    let branch = Combobox::new(
        "review-branch",
        "Base branch",
        &s.branch_query,
        [
            ComboboxOption::new("main", "main").detail("Default"),
            ComboboxOption::new("dev", "development"),
            ComboboxOption::new("next", "release/next"),
            ComboboxOption::new("old", "release/legacy")
                .detail("Archived")
                .disabled(true),
        ],
        |s: &mut Catalog| &mut s.collections.branch_query,
    )
    .current(Some(&s.branch))
    .on_choose(|s, id, _| s.collections.branch = id.into());
    t.card()
        .key("review-target")
        .label("Review target")
        .child(t.heading("Review target"))
        .child(field(t, "Language", t.combobox(language, overlays)))
        .child(field(t, "Base branch", t.dropdown_picker(branch, overlays)))
}

fn field(t: &Theme, label: &str, control: El) -> El {
    col()
        .gap(SPACE_2)
        .child(t.description(label))
        .child(control)
}

fn preview(t: Theme, mode: usize) -> El {
    let lines = || {
        col()
            .grow(1.)
            .gap(SPACE_1)
            .children([0.72, 0.96, 0.51, 0.82].map(|fraction| {
                el().w_frac(fraction)
                    .h(SPACE_1)
                    .radius(SPACE_0_5)
                    .fill(t.muted)
            }))
    };
    let mut content = row().w_full().center_y().gap(SPACE_2).px(SPACE_3);
    if mode == 2 {
        content = content.child(
            el().w(SPACE_3)
                .h(SPACE_8)
                .radius(SPACE_0_5)
                .fill(t.field_hover),
        );
    }
    content = content.child(lines());
    if mode == 1 {
        content = content.child(lines());
    }
    content
}

fn diff(s: &State, t: Theme) -> El {
    let layout = t
        .option_card_group("review-layout", "Diff layout")
        .items(["Unified", "Split", "Source"].map(|name| RadioItem::new(name, name)))
        .selected(s.layout)
        .render_item(move |item| {
            t.option_card(item, Some(preview(t, item.index)), None)
                .key(format!("review-layout-{}", item.id))
        })
        .on_select(|s: &mut Catalog, i, _| s.collections.layout = i)
        .build();
    let wrap = t
        .toggle_button("review-wrap", "Wrap lines", s.wrap)
        .on_toggle(|s: &mut Catalog| s.collections.wrap = !s.collections.wrap)
        .build();
    let hints = t
        .toggle_group("review-hints", "Editor hints")
        .items(
            ["Guides", "Hints", "Spaces"]
                .into_iter()
                .enumerate()
                .map(|(i, label)| SegmentedItem::new(label, label).selected(s.hints[i])),
        )
        .on_select(|s: &mut Catalog, i, _| s.collections.hints[i] = !s.collections.hints[i])
        .build();
    t.card()
        .key("review-diff")
        .label("Diff layout")
        .child(t.heading("Diff layout"))
        .child(layout)
        .child(
            row()
                .flex_wrap()
                .center_y()
                .gap(SPACE_2)
                .child(wrap)
                .child(hints),
        )
}

fn editor(s: &State, t: &Theme) -> El {
    let indent = t
        .radio_list("review-indent", "Indentation")
        .items(["2 spaces", "4 spaces", "Tabs"].map(|name| RadioItem::new(name, name)))
        .selected(s.indent)
        .on_select(|s: &mut Catalog, i, _| s.collections.indent = i)
        .build();
    let save = t
        .checkbox_group("review-save", "On save")
        .options(SAVE.map(|label| ComboboxOption::new(label, label)))
        .selected(
            SAVE.into_iter()
                .enumerate()
                .filter_map(|(i, label)| s.save[i].then_some(label)),
        )
        .on_toggle(|s: &mut Catalog, id, checked, _| {
            if let Some(i) = SAVE.iter().position(|label| *label == id) {
                s.collections.save[i] = checked;
            }
        })
        .build();
    t.card()
        .key("review-editor")
        .label("Editor settings")
        .child(t.heading("Editor settings"))
        .child(field(t, "Indentation", indent))
        .child(field(t, "On save", save))
}

fn changes(s: &State, t: &Theme) -> El {
    let folders = t
        .listbox("review-folders", "Snapshot folders")
        .items(
            FOLDERS
                .into_iter()
                .enumerate()
                .map(|(i, label)| ListboxItem::new(label, label).selected(s.folder == i)),
        )
        .on_choose(|s: &mut Catalog, index, _| {
            let state = &mut s.collections;
            if state.folder != index {
                state.folder = index;
                state.files = snapshots(index);
                state.current_file = state.files[0].id.clone();
                state.highlighted = VirtualizedListboxState::default();
            }
        })
        .build();
    let files = t
        .virtualized_listbox(
            "review-snapshots",
            "Snapshot files",
            &s.highlighted,
            s.files.clone(),
            |s: &mut Catalog| &mut s.collections.highlighted,
        )
        .current(Some(&s.current_file))
        .visible_rows(5)
        .version(s.folder as u64)
        .on_choose(|s, id, _| s.collections.current_file = id.into())
        .build();
    t.card()
        .key("review-changes")
        .label("Snapshot files")
        .child(t.heading("Snapshots"))
        .child(field(t, "Folder", folders))
        .child(field(t, "1,000 files", files))
        .child(t.description(format!("Selected {}", s.current_file)))
}

fn checks(s: &State, t: &Theme) -> El {
    let table = t
        .table("review-runs", "Build checks", s.runs.len())
        .columns([
            TableColumnSpec::new("task", "Task")
                .sortable(true)
                .width_bounds(112., 1000.),
            TableColumnSpec::new("target", "Target")
                .sortable(true)
                .width_bounds(112., 1000.),
            TableColumnSpec::new("time", "Time")
                .sortable(true)
                .default_width(88.),
        ])
        .visible_rows(5)
        .striped(true)
        .row_id(|s: &Catalog, i| s.collections.runs[i].task.into())
        .interactive(
            |s: &Catalog| &s.collections.grid,
            |s| &mut s.collections.grid,
        )
        .on_sort(|s: &mut Catalog, id, direction, _| {
            if let Some(sort) = direction {
                s.collections.runs.sort_by(|a, b| {
                    sort.apply(match id {
                        "time" => a.seconds.cmp(&b.seconds),
                        "target" => a.target.cmp(b.target),
                        _ => a.task.cmp(b.task),
                    })
                });
            }
        })
        .cells(&s.grid, |s: &Catalog, i, id| {
            let run = &s.collections.runs[i];
            match id {
                "task" => run.task.into(),
                "target" => run.target.into(),
                _ => format!("{} s", run.seconds),
            }
        });
    t.card()
        .key("review-checks")
        .label("Build checks")
        .child(t.heading("Build checks"))
        .child(table)
}
