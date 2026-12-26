use std::{collections::HashSet, mem, rc::Rc};

use crate::{Theme, foundation::motion, tokens::*};
use rune::{El, GrowthSpec, KeyEvent, ScrollSpec, Tx, col};
use rune_headless::{ComboboxOption, ListboxItem, RovingFocus, RovingOutcome};

/// Persistent type-ahead and preview for one virtual list. Keep the selected
/// IDs separately so arrow navigation never mutates committed values.
#[derive(Clone, Debug, Default)]
pub struct VirtualizedListboxState {
    nav: RovingFocus,
    active: Option<String>,
}

impl VirtualizedListboxState {
    pub fn active_id(&self) -> Option<&str> {
        self.active.as_deref()
    }

    /// Set a preview by ID, e.g. after changing a filter.
    pub fn set_active_id(&mut self, id: Option<&str>) {
        self.active = id.map(str::to_owned);
        self.nav.reset_type_ahead();
    }

    fn resolve(&self, options: &[ComboboxOption]) -> Option<usize> {
        let id = self.active_id()?;
        // The cached index makes steady-state navigation constant time. IDs
        // keep the same row active across insertions and sorting.
        if let Some(i) = self.nav.current()
            && options.get(i).is_some_and(|o| o.id == id && !o.disabled)
        {
            return Some(i);
        }
        options.iter().position(|o| o.id == id && !o.disabled)
    }
}

type Callback<S> = Box<dyn Fn(&mut S, &str, &mut Tx)>;
type Render = Box<dyn Fn(&ComboboxOption) -> El>;

/// A fixed-height, lazily built vertical list. Rune mounts only the visible
/// region and overscan. Scroll and accessible position use the full row count.
#[must_use]
pub struct VirtualizedListbox<S> {
    theme: Theme,
    key: String,
    label: String,
    options: Rc<[ComboboxOption]>,
    access: fn(&mut S) -> &mut VirtualizedListboxState,
    active: Option<usize>,
    selected: HashSet<String>,
    multiple: bool,
    disabled: bool,
    visible: usize,
    overscan: usize,
    version: Option<u64>,
    render: Option<Render>,
    preview: Option<Callback<S>>,
    choose: Option<Callback<S>>,
}

impl Theme {
    /// Share a large option array across frames with `Rc<[ComboboxOption]>`.
    pub fn virtualized_listbox<S: 'static>(
        &self,
        key: impl Into<String>,
        label: impl Into<String>,
        state: &VirtualizedListboxState,
        options: impl Into<Rc<[ComboboxOption]>>,
        access: fn(&mut S) -> &mut VirtualizedListboxState,
    ) -> VirtualizedListbox<S> {
        let options = options.into();
        VirtualizedListbox {
            theme: *self,
            key: key.into(),
            label: label.into(),
            active: state.resolve(&options),
            options,
            access,
            selected: HashSet::new(),
            multiple: false,
            disabled: false,
            visible: 8,
            overscan: 5,
            version: None,
            render: None,
            preview: None,
            choose: None,
        }
    }
}

impl<S: 'static> VirtualizedListbox<S> {
    pub fn current(mut self, id: Option<&str>) -> Self {
        self.selected = id.into_iter().map(str::to_owned).collect();
        self.multiple = false;
        self
    }

    /// Enable multi-selection. Handle each toggle in `on_choose`.
    pub fn selected(mut self, ids: impl IntoIterator<Item = impl AsRef<str>>) -> Self {
        self.selected = ids.into_iter().map(|id| id.as_ref().to_owned()).collect();
        self.multiple = true;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// The viewport and Page Up / Page Down distance, in rows.
    pub fn visible_rows(mut self, count: usize) -> Self {
        self.visible = count.max(1);
        self
    }

    /// Additional rows to mount on each side of the viewport.
    pub fn overscan(mut self, rows: usize) -> Self {
        self.overscan = rows;
        self
    }

    /// Opt in to Rune's key cache. Change this value when IDs or order change.
    pub fn version(mut self, version: u64) -> Self {
        self.version = Some(version);
        self
    }

    pub fn render_option(mut self, render: impl Fn(&ComboboxOption) -> El + 'static) -> Self {
        self.render = Some(Box::new(render));
        self
    }

    pub fn on_active(mut self, preview: impl Fn(&mut S, &str, &mut Tx) + 'static) -> Self {
        self.preview = Some(Box::new(preview));
        self
    }

    pub fn on_choose(mut self, choose: impl Fn(&mut S, &str, &mut Tx) + 'static) -> Self {
        self.choose = Some(Box::new(choose));
        self
    }

    fn row_key(&self, i: usize) -> String {
        format!("{}-item-{}", self.key, self.options[i].id)
    }

    fn update(&self, s: &mut S, i: usize, choose: bool, tx: &mut Tx) {
        let state = (self.access)(s);
        let id = &self.options[i].id;
        state.active = Some(id.clone());
        // The keyboard controller already moved. set_active also clears
        // type-ahead, so synchronize only when a pointer changes the row.
        if state.nav.current() != Some(i) {
            state.nav.set_active(Some(i));
        }
        if let Some(preview) = &self.preview {
            preview(s, id, tx);
        }
        if choose && let Some(commit) = &self.choose {
            commit(s, id, tx);
        }
    }

    fn handle_key(&self, s: &mut S, ev: &KeyEvent, tx: &mut Tx) -> bool {
        let nav = &mut (self.access)(s).nav;
        *nav = mem::take(nav)
            .space_activates(true)
            .page_size(self.visible)
            .active(self.active)
            .wrap(false);
        let outcome = nav.handle_key(
            ev,
            tx.key_direction(),
            tx.clock(),
            self.options.len(),
            |i| &self.options[i].label,
            |i| self.options[i].disabled,
        );
        match outcome {
            RovingOutcome::Moved(i) | RovingOutcome::Activate(i) => {
                let choose = matches!(outcome, RovingOutcome::Activate(_));
                if !choose || !tx.key_repeat() {
                    self.update(s, i, choose, tx);
                    tx.scroll_into_view(self.row_key(i));
                }
                true
            }
            RovingOutcome::Ignored | RovingOutcome::Escape => false,
        }
    }

    fn row(self: &Rc<Self>, i: usize) -> El {
        let option = &self.options[i];
        let disabled = self.disabled || option.disabled;
        let active = self.active == Some(i);
        let selected = self.selected.contains(&option.id);
        let content = match &self.render {
            Some(render) => render(option),
            None => self
                .theme
                .option_label(&option.label, &option.detail, disabled),
        };
        let face = self
            .theme
            .list_option(content, disabled, selected, active)
            .h(self.theme.control_height());
        let item = ListboxItem::new(&option.id, &option.label)
            .disabled(disabled)
            .selected(selected)
            .description(&option.detail)
            .visual(face)
            .build_virtual_option_selected(i, self.options.len(), active);
        if disabled {
            return item;
        }

        let (hover, click) = (self.clone(), self.clone());
        item.preserve_focus_on_press(true)
            // Keyboard scrolling can recycle rows beneath a stationary mouse.
            // Only a pointer move may replace the keyboard preview.
            .on_pointer_move_local(move |s: &mut S, _, tx| {
                if (hover.access)(s).active_id() == Some(&hover.options[i].id) {
                    tx.live_only();
                } else {
                    hover.update(s, i, false, tx);
                }
            })
            .on_press(move |s: &mut S, tx: &mut Tx| {
                tx.focus(&click.key, false);
                click.update(s, i, true, tx);
            })
    }

    pub fn build(mut self) -> El {
        let height = self.theme.control_height();
        let count = self.options.len();
        if self.disabled {
            self.active = None;
        } else if self.active.is_none() {
            self.active = (!self.selected.is_empty())
                .then(|| {
                    self.options
                        .iter()
                        .position(|o| !o.disabled && self.selected.contains(&o.id))
                })
                .flatten()
                .or_else(|| self.options.iter().position(|o| !o.disabled));
        }
        let current = self.active.map(|i| self.row_key(i));
        let list = Rc::new(self);
        let (keys, render, keyboard) = (list.clone(), list.clone(), list.clone());
        let extra = list.overscan as f32 / list.visible as f32;
        let mut rows = col()
            .key(format!("{}-rows", list.key))
            .w_full()
            .growth(GrowthSpec::default())
            .virtual_rows(
                count,
                height,
                move |_: &S, i| keys.row_key(i).into(),
                move |_: &S, i| render.row(i),
            )
            .virtual_overscan(extra, extra * 0.5)
            .reveal_selected(true)
            .virtual_selected_row(current.as_deref());
        if let Some(version) = list.version {
            rows = rows.virtual_rows_version(version);
        }
        // Keep the same bounded paint cache as the virtual table. Never
        // rasterize the entire (potentially very tall) virtual content.
        let mut root = col()
            .key(&list.key)
            .cache()
            .role("listbox")
            .label(&list.label)
            .multiselectable(list.multiple)
            .disabled(list.disabled)
            .focusable(current.is_some())
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, list.theme.focus)
            .radius(list.theme.radius(RADIUS_NAV))
            .h(height * count.min(list.visible).max(1) as f32)
            .scroll(ScrollSpec::default())
            .child(rows);
        if let Some(active) = current {
            root = root
                .active_descendant(active)
                .on_key(move |s: &mut S, ev, tx| keyboard.handle_key(s, ev, tx));
        }
        motion::instant_keys(root)
    }
}
