use super::mount;
use crate::{
    inspect::{a11y, rect},
    support::{assert_frame, focused, press},
};
use codeui_rune::{
    Theme,
    headless::{CellCoord, SortDir, TableColumnSpec, TableState},
    root,
    rune::{Key, col},
};

#[test]
fn static_table_exposes_rows_cells_caption_and_a_scrollable_region() {
    let mut rt = mount(TableState::default(), |s, _| {
        let table = Theme::light()
            .table("log", "Log", 600)
            .striped(true)
            .caption("Last run")
            .visible_rows(5)
            .columns([
                TableColumnSpec::new("time", "Time")
                    .default_width(260.)
                    .sortable(true),
                TableColumnSpec::new("event", "Event").default_width(300.),
            ])
            .cells(s, |_: &TableState, row, id| format!("{row} {id}"));
        root(
            col()
                .padding(16.)
                .child(table)
                .child(Theme::light().button("next", "Next").build()),
            [],
        )
    });
    assert_eq!(a11y(&rt, "log")["role"], "table");
    assert_eq!(a11y(&rt, "log-col-event")["role"], "column-header");
    assert_eq!(a11y(&rt, "log-cell-0-0")["role"], "cell");
    assert!(rt.find("log-cell-500-0").is_none());
    let first = rect(&rt, "log-cell-0-0");
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("log-scroll"));
    press(&mut rt, Key::Right);
    assert!(rect(&rt, "log-cell-0-0")[0] < first[0]);
    press(&mut rt, Key::PageDown);
    assert!(rect(&rt, "log-cell-5-0")[1] < first[1] + first[3]);
    // A sortable column without a state binding or handler is still static.
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    assert_frame(&rt, 28.);
}

#[derive(Default)]
struct App {
    grid: TableState,
    sort: Option<(String, Option<SortDir>)>,
    clicked: Option<CellCoord>,
}

#[test]
fn interactive_grid_supports_keyboard_cell_navigation_header_sorting_and_pointer_selection() {
    let mut rt = mount(App::default(), |s, _| {
        let table = Theme::dark()
            .table("jobs", "Jobs", 40)
            .columns([
                TableColumnSpec::new("task", "Task").sortable(true),
                TableColumnSpec::new("status", "Status"),
            ])
            .visible_rows(5)
            .interactive(|s: &App| &s.grid, |s| &mut s.grid)
            .on_sort(|s: &mut App, id, sort, _| s.sort = Some((id.into(), sort)))
            .on_cell_select(|s: &mut App, cell, _| s.clicked = Some(cell))
            .cells(&s.grid, |_: &App, row, id| format!("{row} {id}"));
        root(col().padding(16.).child(table), [])
    });
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("jobs"));
    press(&mut rt, Key::Right);
    assert_eq!(rt.state.grid.active_cell(), Some(CellCoord::new(0, 1)));
    press(&mut rt, Key::PageDown);
    assert_eq!(rt.state.grid.active_cell(), Some(CellCoord::new(5, 1)));
    assert_eq!(a11y(&rt, "jobs-cell-5-1")["role"], "grid-cell");
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("jobs-col-task"));
    press(&mut rt, Key::Enter);
    assert_eq!(
        rt.state.sort,
        Some(("task".into(), Some(SortDir::Ascending)))
    );
    assert_eq!(rt.state.grid.sort_for("task"), Some(SortDir::Ascending));
    rt.click("jobs-cell-4-0");
    rt.frame(0.);
    assert_eq!(rt.state.clicked, Some(CellCoord::new(4, 0)));
    assert_eq!(rt.state.grid.active_cell(), Some(CellCoord::new(4, 0)));
    assert_frame(&rt, 28.);
}
