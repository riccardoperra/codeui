//! Controlled listbox options shared by both combobox presentations.
use super::{super::listbox::rows, Bindings, RenderOption};
use crate::{Theme, tokens::SPACE_1};
use rune::{El, Tx};
use rune_headless::{
    ComboboxOptionState, ComboboxState, ListboxItem, combobox_option_key, on_combobox_option_hover,
};
use std::rc::Rc;

impl<S: 'static> Bindings<S> {
    pub(super) fn suggestions(
        self: &Rc<Self>,
        theme: &Theme,
        state: &ComboboxState,
        label: &str,
        mut input: El,
        empty: Option<El>,
        render: Option<RenderOption>,
    ) -> (El, El) {
        let list_key = format!("{}-listbox", self.key);
        let options = &self.options;
        let filtered: Rc<[usize]> = self.filter.apply(options, &state.search().text).into();
        let active = state.active_index(options, &filtered);
        input = input.controls(&list_key);
        if let Some(i) = active {
            input = input.active_descendant(combobox_option_key(&self.key, &options[i].id));
        }
        let mut list = rows()
            .key(list_key)
            .role("listbox")
            .label(label)
            .multiselectable(self.multiple.is_some())
            .preserve_focus_on_press(true)
            .reveal_selected(true);
        if filtered.is_empty() {
            list = list.child(empty.unwrap_or_else(|| theme.empty_choices()));
        }
        for (index, &i) in filtered.iter().enumerate() {
            let option = &options[i];
            let item = ComboboxOptionState {
                index,
                option_index: i,
                option,
                active: active == Some(i),
                selected: self.multiple.as_ref().map_or_else(
                    || self.current.as_deref() == Some(option.id.as_str()),
                    |m| m.ids.contains(&option.id),
                ),
            };
            let content = render.as_ref().map(|render| render(item));
            let mut face = theme.combo_option(item, content);
            if self.popup {
                face = face.min_h(theme.control_height() + SPACE_1);
            }
            let node = suggestion(self, &filtered, item, face);
            list = list.child(node);
        }
        (input, list)
    }
}

fn suggestion<S: 'static>(
    bindings: &Rc<Bindings<S>>,
    filtered: &Rc<[usize]>,
    item: ComboboxOptionState<'_>,
    face: El,
) -> El {
    let index = item.index;
    let option = item.option;
    let mut node = ListboxItem::new(&option.id, &option.label)
        .description(&option.detail)
        .disabled(option.disabled)
        .selected(item.selected)
        .visual(face)
        .build_virtual_option_selected(index, filtered.len(), item.active)
        .key(combobox_option_key(&bindings.key, &option.id));
    if !option.disabled {
        let (hover, choose, choices) = (bindings.clone(), bindings.clone(), filtered.clone());
        let id = option.id.clone();
        node = node
            // Hover entry also fires when an arrow or End scrolls rows beneath
            // a stationary mouse. Only physical motion may move the preview.
            .on_pointer_move_local(move |s: &mut S, _, tx| {
                let state = (hover.access)(s);
                if state.active() == Some(&hover.options[choices[index]].id) {
                    tx.live_only();
                } else {
                    on_combobox_option_hover(state, &hover.options, &choices, index)
                }
            })
            .on_press(move |s: &mut S, tx: &mut Tx| choose.commit(s, &id, tx));
    }
    node
}
