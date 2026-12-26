use std::borrow::Cow;

use crate::{BODY, Theme, foundation::motion, parts::icons, tokens::*};
use rune::{Cursor, El, Key, Mods, TextStyle, Tx, col, icon, memo, row, text};
use rune_headless::{
    CellCoord, SortDir, Table as HeadlessTable, TableColumnSpec, TableHeaderRenderState, TableRole,
    TableRowRenderState, TableState,
};

const CELL: TextStyle = BODY.features("'cv02' 1, 'cv03' 1, 'cv04' 1, 'cv11' 1, 'tnum' 1");

/// Virtualized data table. Defaults to static table semantics. Bind an
/// app-owned [TableState] with [Self::interactive] for a navigable grid.
#[must_use]
pub struct Table {
    theme: Theme,
    key: String,
    label: String,
    columns: Vec<TableColumnSpec>,
    count: usize,
    visible: usize,
    caption: Option<String>,
    striped: bool,
    grid: bool,
    has_sort_handler: bool,
    headless: HeadlessTable,
}

impl Theme {
    /// Supply the total number of rows. Only the visible window and overscan
    /// invoke the renderer passed to [Table::cells] or [Table::render_cells].
    pub fn table(&self, key: impl Into<String>, label: impl Into<String>, count: usize) -> Table {
        let key = key.into();
        let label = label.into();
        let headless = HeadlessTable::new(&key)
            .label(&label)
            .row_count(count)
            .role(TableRole::Table)
            .estimated_row_height(self.control_height());
        Table {
            theme: *self,
            key,
            label,
            count,
            headless,
            visible: 8,
            columns: Vec::new(),
            caption: None,
            striped: false,
            grid: false,
            has_sort_handler: false,
        }
    }
}

impl Table {
    pub fn columns(mut self, columns: impl IntoIterator<Item = TableColumnSpec>) -> Self {
        self.columns.extend(columns);
        self
    }

    pub fn striped(mut self, striped: bool) -> Self {
        self.striped = striped;
        self
    }

    pub fn caption(mut self, caption: impl Into<String>) -> Self {
        self.caption = Some(caption.into());
        self
    }

    pub fn visible_rows(mut self, count: usize) -> Self {
        self.visible = count.max(1);
        self
    }

    /// Use stable IDs across reordering and filtering. The default is the
    /// string representation of the current zero-based row index.
    pub fn row_id<S: 'static>(
        mut self,
        id: impl for<'a> Fn(&'a S, usize) -> Cow<'a, str> + 'static,
    ) -> Self {
        self.headless = self.headless.row_id(id);
        self
    }

    /// Opt in to cached row keys. Update the version when reordering rows.
    pub fn version(mut self, version: u64) -> Self {
        self.headless = self.headless.version(version);
        self
    }

    /// Turn on two-dimensional arrow navigation and Shift selection.
    pub fn interactive<S: 'static>(
        mut self,
        get: impl Fn(&S) -> &TableState + 'static,
        set: impl Fn(&mut S) -> &mut TableState + 'static,
    ) -> Self {
        self.grid = true;
        self.headless = self.headless.role(TableRole::Grid).state(get, set);
        self
    }

    /// Runs after Rune updates the sort state. The app supplies rows in the
    /// corresponding order, including for a server-backed data source.
    pub fn on_sort<S: 'static>(
        mut self,
        sort: impl Fn(&mut S, &str, Option<SortDir>, &mut Tx) + 'static,
    ) -> Self {
        self.has_sort_handler = true;
        self.headless = self.headless.on_sort(sort);
        self
    }

    /// Observe pointer cell selection. Keyboard changes are in [TableState::cells].
    pub fn on_cell_select<S: 'static>(
        mut self,
        select: impl Fn(&mut S, CellCoord, &mut Tx) + 'static,
    ) -> Self {
        self.headless = self.headless.on_cell_select(select);
        self
    }

    /// Render text with tabular numbers. The complete value is available to
    /// assistive technology even if the column is narrow.
    pub fn cells<S: 'static>(
        self,
        snapshot: &TableState,
        value: impl Fn(&S, usize, &str) -> String + 'static,
    ) -> El {
        let t = self.theme;
        self.render_cells(snapshot, move |s: &S, row, column| {
            let value = value(s, row.index, &column.id);
            text(&value)
                .label(value)
                .font(CELL)
                .color(t.text)
                .truncate()
                .grow(1.)
        })
    }

    /// Render arbitrary content for each mounted cell in the current visible
    /// column order. Supply the same snapshot used by [Self::interactive].
    pub fn render_cells<S: 'static>(
        self,
        snapshot: &TableState,
        render: impl Fn(&S, TableRowRenderState<'_>, &TableColumnSpec) -> El + 'static,
    ) -> El {
        let t = self.theme;
        let row_height = t.control_height();
        let visible = self.visible.min(self.count);
        let height =
            (visible + 1 + usize::from(self.caption.is_some())) as f32 * row_height + SPACE_2;
        let ids = self
            .columns
            .iter()
            .map(|c| c.id.as_str())
            .collect::<Vec<_>>();
        let columns = snapshot
            .visible_column_indices(&ids)
            .into_iter()
            .map(|index| {
                let spec = &self.columns[index];
                (spec.clone(), snapshot.effective_column_width(spec))
            })
            .collect::<Vec<_>>();
        let min_width = SPACE_2
            + columns
                .iter()
                .map(|(spec, w)| w.unwrap_or(spec.min_width))
                .sum::<f32>();
        let container = col()
            .w_full()
            .min_w(min_width)
            .h(height)
            .padding(SPACE_1)
            .radius(t.radius(RADIUS_MD))
            .fill(t.island)
            .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus);
        let can_sort = self.grid || self.has_sort_handler;
        let mut table = self
            .headless
            .columns(self.columns)
            .page_rows(self.visible)
            .header_row(row().h(row_height))
            .container(motion::instant_keys(container))
            .render_header(move |state| header(t, state, can_sort))
            .render_row(move |s: &S, state| {
                let fill = if state.selected {
                    t.field
                } else if self.striped && state.index % 2 == 1 {
                    t.group.mix(t.field, 0.5)
                } else {
                    t.group
                };
                let mut line = row().w_full().h(row_height).fill(fill);
                for (i, (spec, width)) in columns.iter().enumerate() {
                    let mut cell = column(t, *width, spec).child(render(s, state, spec));
                    if state.is_cell_selected(i) {
                        cell = cell.fill(t.field);
                    }
                    if state.is_cell_active(i) {
                        cell = cell.border(FOCUS_WIDTH, t.focus);
                    }
                    line = line.child(state.cell(cell, i));
                }
                line
            })
            .build(snapshot);
        if let Some(caption) = self.caption {
            table = table.description(&caption).child(
                row()
                    .key(format!("{}-caption", self.key))
                    .center_y()
                    .h(row_height)
                    .px(SPACE_3)
                    .child(t.description(caption).truncate().a11y_hidden()),
            );
        }
        let area = format!("{}-scroll", self.key);
        let wide = memo::layout_with(&area, move |r| r[2] < min_width).unwrap_or(false);
        // Cache only the clipped viewport. On Rune fe9b5cf a parent scroll
        // can otherwise reuse an outdated paint record for virtual rows.
        let mut scroll = col()
            .key(&area)
            .cache()
            .w_full()
            .min_w(0.)
            .h(height)
            .scroll_x()
            .child(table);
        if wide || (!self.grid && self.count > visible) {
            scroll = scroll
                .label(self.label)
                .focusable(true)
                .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
                .on_key_any(move |ev, tx| {
                    if tx.focused() != Some(&area) || ev.mods != Mods::default() {
                        return false;
                    }
                    match ev.key {
                        Key::Home => tx.scroll_to_instant(&area, 0., 0.),
                        Key::End => tx.scroll_to_x(&area, min_width),
                        Key::Left | Key::Right => {
                            let delta = if ev.key == Key::Left {
                                -SPACE_8
                            } else {
                                SPACE_8
                            };
                            tx.scroll_by_f64(&area, Some(delta.into()), None);
                        }
                        Key::Up | Key::Down | Key::PageUp | Key::PageDown => {
                            let lines = if matches!(ev.key, Key::PageUp | Key::PageDown) {
                                visible
                            } else {
                                1
                            };
                            let sign = if matches!(ev.key, Key::Up | Key::PageUp) {
                                -1.
                            } else {
                                1.
                            };
                            let delta = sign * row_height * lines as f32;
                            tx.scroll_by_f64(
                                format!("{}-viewport", self.key),
                                None,
                                Some(delta.into()),
                            );
                        }
                        _ => return false,
                    }
                    true
                });
        }
        motion::instant_keys(scroll)
    }
}

fn column(t: Theme, width: Option<f32>, spec: &TableColumnSpec) -> El {
    let cell = row()
        .h(t.control_height())
        .center_y()
        .px(SPACE_3)
        .radius(t.radius(RADIUS_MD - SPACE_1));
    match width {
        Some(w) => cell.w(w),
        None => cell.flex_basis(0.).grow(1.).min_w(spec.min_width),
    }
}

fn header(t: Theme, state: TableHeaderRenderState<'_>, can_sort: bool) -> El {
    let mut header = column(t, state.width, state.column).gap(SPACE_1).child(
        text(&state.column.label)
            .font(TextStyle {
                weight: WEIGHT_MEDIUM,
                ..CELL
            })
            .color(t.muted)
            .truncate()
            .grow(1.)
            .a11y_hidden(),
    );
    if can_sort && state.column.sortable {
        header = t
            .hover_fill(header, t.field)
            .cursor(Cursor::Pointer)
            .focusable(true)
            .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
            .press_on_return();
    }
    if let Some(sort) = state.sort {
        let direction = if sort == SortDir::Ascending {
            &icons::UP
        } else {
            &icons::DOWN
        };
        header = header.child(icon(direction, SPACE_4).color(t.muted).a11y_hidden());
    }
    header
}
