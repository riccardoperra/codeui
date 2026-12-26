//! Reuse Rune's search machine for both an inline editor and a picker dialog.
mod dropdown_picker;
mod editor;
mod events;
mod suggestions;

use std::{collections::HashSet, rc::Rc};

use rune::{El, Tx};
use rune_headless::{
    ComboboxFilter, ComboboxOption, ComboboxOptionState, ComboboxState, FloatingPlacement,
    Placement, resolve_combobox_multi_trigger_value, resolve_combobox_trigger_label,
};

use crate::{Theme, tokens::*};

type Action<S> = Box<dyn Fn(&mut S, &str, &mut Tx)>;
type Clear<S> = Box<dyn Fn(&mut S, &mut Tx)>;
type RenderOption = Box<dyn Fn(ComboboxOptionState<'_>) -> El>;

struct Multiple {
    ids: HashSet<String>,
    label: Option<String>,
    removable: Option<String>,
}

/// Shared per-frame snapshot. Row handlers capture one reference to the options.
struct Bindings<S> {
    key: String,
    access: fn(&mut S) -> &mut ComboboxState,
    options: Rc<[ComboboxOption]>,
    current: Option<String>,
    multiple: Option<Multiple>,
    current_label: Option<String>,
    filter: ComboboxFilter,
    popup: bool,
    choose: Option<Action<S>>,
    change: Option<Action<S>>,
    clear: Option<Clear<S>>,
}

/// Configure an editable [combobox](Theme::combobox) or a searchable
/// [dropdown picker](Theme::dropdown_picker). Supply a stable, unique ID per
/// option. The selected ID and the temporary search query are independent.
#[must_use]
pub struct Combobox<'a, S> {
    bindings: Bindings<S>,
    state: &'a ComboboxState,
    label: String,
    description: Option<String>,
    required: bool,
    placeholder: String,
    disabled: bool,
    invalid: bool,
    read_only: bool,
    indicator: Option<El>,
    empty: Option<El>,
    render: Option<RenderOption>,
    floating: FloatingPlacement,
}

impl<'a, S> Combobox<'a, S> {
    /// Rune keeps the edit history, IME session and highlighted ID in `state`.
    pub fn new(
        key: impl Into<String>,
        label: impl Into<String>,
        state: &'a ComboboxState,
        options: impl Into<Rc<[ComboboxOption]>>,
        access: fn(&mut S) -> &mut ComboboxState,
    ) -> Self {
        Self {
            bindings: Bindings {
                key: key.into(),
                access,
                options: options.into(),
                current: None,
                multiple: None,
                current_label: None,
                filter: ComboboxFilter::BuiltIn,
                popup: false,
                choose: None,
                change: None,
                clear: None,
            },
            state,
            label: label.into(),
            description: None,
            required: false,
            placeholder: String::new(),
            disabled: false,
            invalid: false,
            read_only: false,
            indicator: None,
            empty: None,
            render: None,
            floating: FloatingPlacement::new(Placement::BottomStart).gap(SPACE_1_5),
        }
    }

    /// The ID committed in the application.
    pub fn current(mut self, id: Option<&str>) -> Self {
        self.bindings.multiple = None;
        self.bindings.current = id.map(str::to_owned);
        self
    }

    /// Keep the list open for repeated selection. Pass the IDs in display
    /// order, and toggle each ID delivered by `on_choose` in the app model.
    /// An empty query allows Backspace to remove the last enabled selection.
    pub fn selected(mut self, ids: impl IntoIterator<Item = impl AsRef<str>>) -> Self {
        let b = &mut self.bindings;
        let mut seen = HashSet::new();
        let ordered: Vec<_> = ids
            .into_iter()
            .map(|id| id.as_ref().to_owned())
            .filter(|id| seen.insert(id.clone()))
            .collect();
        b.current = ordered.first().cloned();
        b.multiple = Some(Multiple {
            ids: seen,
            label: resolve_combobox_multi_trigger_value(&b.options, &ordered, None, None),
            removable: ordered
                .into_iter()
                .rev()
                .find(|id| b.options.iter().any(|o| o.id == *id && !o.disabled)),
        });
        self
    }

    /// Keep a selected label visible when its row is outside the loaded page.
    pub fn current_label(mut self, label: impl Into<String>) -> Self {
        self.bindings.current_label = Some(label.into());
        self
    }

    pub fn placeholder(mut self, placeholder: impl Into<String>) -> Self {
        self.placeholder = placeholder.into();
        self
    }

    /// Additional accessible help, for example validation feedback.
    pub fn description(mut self, text: impl Into<String>) -> Self {
        self.description = Some(text.into());
        self
    }

    pub fn required(mut self, required: bool) -> Self {
        self.required = required;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn invalid(mut self, invalid: bool) -> Self {
        self.invalid = invalid;
        self
    }

    pub fn read_only(mut self, read_only: bool) -> Self {
        self.read_only = read_only;
        self
    }

    /// A decorative leading icon or loading indicator. Replaces the disclosure glyph.
    pub fn indicator(mut self, el: El) -> Self {
        self.indicator = Some(el);
        self
    }

    pub fn empty_content(mut self, el: El) -> Self {
        self.empty = Some(el);
        self
    }

    pub fn floating(mut self, placement: FloatingPlacement) -> Self {
        self.floating = placement;
        self
    }

    /// Use the exact results supplied by the app, e.g. after a remote search.
    pub fn external_filter(self, external: bool) -> Self {
        self.filter_mode(if external {
            ComboboxFilter::External
        } else {
            ComboboxFilter::BuiltIn
        })
    }

    pub fn filter_mode(mut self, filter: ComboboxFilter) -> Self {
        self.bindings.filter = filter;
        self
    }

    /// Customize the contents of a row while preserving target size, selection
    /// indicator, accessible text, hover and keyboard behavior.
    pub fn render_option(
        mut self,
        render: impl Fn(ComboboxOptionState<'_>) -> El + 'static,
    ) -> Self {
        self.render = Some(Box::new(render));
        self
    }

    /// Called with the chosen ID after the popup has closed.
    pub fn on_choose(mut self, choose: impl Fn(&mut S, &str, &mut Tx) + 'static) -> Self {
        self.bindings.choose = Some(Box::new(choose));
        self
    }

    /// Let Escape or Backspace clear a committed value while the popup is
    /// closed. An editable combobox gives text editing priority.
    pub fn on_clear(mut self, clear: impl Fn(&mut S, &mut Tx) + 'static) -> Self {
        self.bindings.clear = Some(Box::new(clear));
        self
    }

    /// Receives each edited query, including the first character typed while closed.
    pub fn on_search_change(mut self, change: impl Fn(&mut S, &str, &mut Tx) + 'static) -> Self {
        self.bindings.change = Some(Box::new(change));
        self
    }

    fn selected_label(&self) -> Option<&str> {
        self.bindings.label_for(self.bindings.current.as_deref())
    }
}

impl<S> Bindings<S> {
    fn label_for(&self, id: Option<&str>) -> Option<&str> {
        if let Some(multiple) = &self.multiple {
            return self.current_label.as_deref().or(multiple.label.as_deref());
        }
        let explicit = if id == self.current.as_deref() {
            self.current_label.as_deref()
        } else {
            None
        };
        resolve_combobox_trigger_label(&self.options, id, explicit)
    }
}

impl Theme {
    fn empty_choices(&self) -> El {
        self.description("No results")
            .padding(SPACE_2)
            .role("status")
    }
}
