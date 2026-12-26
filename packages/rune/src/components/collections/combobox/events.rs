//! One search and keyboard controller shared by the inline editor and popup picker.
use super::Bindings;
use rune::{El, Key, KeyEvent, Mods, Tx};
use rune_headless::{
    ComboboxSearchKeyConfig, ComboboxSearchKeyOutcome, ComboboxState,
    handle_combobox_search_key_with, on_combobox_search_change, toggle_combobox,
};
use std::rc::Rc;

const PAGE_SIZE: usize = 6;

impl<S> Bindings<S> {
    pub(super) fn toggle_popup(&self, s: &mut S, tx: &mut Tx) {
        if toggle_combobox((self.access)(s), self.current.as_deref(), &self.key, tx)
            && let Some(change) = &self.change
        {
            change(s, "", tx);
        }
    }

    pub(super) fn open(&self, state: &mut ComboboxState, typing: bool, tx: &mut Tx) {
        if state.is_open() {
            return;
        }
        if !typing && !self.filter.is_external() {
            toggle_combobox(state, self.current.as_deref(), &self.key, tx);
            return;
        }
        // Rune's picker dialog starts a fresh search on open. An inline editor
        // must retain the keystroke, selection, composition and undo history.
        let mut edit = std::mem::take(state.search_mut());
        toggle_combobox(state, self.current.as_deref(), &self.key, tx);
        edit.focused = true;
        *state.search_mut() = edit;
    }

    // Rune reads the focused editor directly through its edit lens. Mirror
    // the committed label there for assistive technology and copy commands.
    fn show_selection(&self, state: &mut ComboboxState, id: Option<&str>) {
        if self.filter.is_external() {
            return;
        }
        let value = self.label_for(id).unwrap_or_default();
        let edit = state.search_mut();
        edit.replace_text(value);
        edit.set_selection(value.len(), 0);
    }

    pub(super) fn close(&self, s: &mut S, keep_focus: bool, id: Option<&str>, tx: &mut Tx) {
        let state = (self.access)(s);
        state.close();
        if self.popup {
            return;
        }
        let changed = !self.filter.is_external() && !state.search().text.is_empty();
        if keep_focus {
            self.show_selection(state, id);
        } else if changed {
            state.search_mut().clear();
        }
        state.search_mut().focused = keep_focus;
        if changed && let Some(change) = &self.change {
            change(s, "", tx);
        }
    }

    pub(super) fn commit(&self, s: &mut S, id: &str, tx: &mut Tx) {
        if self.multiple.is_none() {
            self.close(s, true, Some(id), tx);
        }
        if let Some(choose) = &self.choose {
            choose(s, id, tx);
        }
    }

    pub(super) fn handle_key(&self, s: &mut S, ev: &KeyEvent, tx: &mut Tx) -> bool {
        let state = (self.access)(s);
        if state.search().preedit().is_some() {
            return false;
        }
        if !state.is_open() {
            if self.current.is_some()
                && (self.popup || !self.filter.is_external() || state.search().text.is_empty())
                && matches!(ev.key, Key::Escape | Key::Backspace)
                && ev.mods == Mods::default()
                && !tx.key_repeat()
                && let Some(clear) = &self.clear
            {
                state.search_mut().clear();
                clear(s, tx);
                return true;
            }
            if matches!(ev.key, Key::Down | Key::Up) && ev.mods == Mods::default() {
                if self.popup {
                    self.toggle_popup(s, tx);
                } else {
                    self.open(state, false, tx);
                }
                return true;
            }
            return false;
        }
        let outcome = handle_combobox_search_key_with(
            state,
            &self.options,
            &self.filter,
            &self.key,
            PAGE_SIZE,
            ev,
            tx,
            ComboboxSearchKeyConfig {
                close_on_choose: false,
                backspace_remove: self.multiple.as_ref().and_then(|m| m.removable.as_deref()),
            },
        );
        match outcome {
            ComboboxSearchKeyOutcome::Choose(id) | ComboboxSearchKeyOutcome::RemoveLast(id) => {
                self.commit(s, &id, tx)
            }
            ComboboxSearchKeyOutcome::Handled if !state.is_open() => {
                self.close(s, true, self.current.as_deref(), tx)
            }
            ComboboxSearchKeyOutcome::Handled => (),
            _ => return false,
        }
        true
    }
}

impl<S: 'static> Bindings<S> {
    pub(super) fn wire(self: &Rc<Self>, input: El) -> El {
        let access = self.access;
        let (edit, key) = (self.clone(), self.clone());
        let input = input
            .on_edit(move |s: &mut S| access(s).search_mut())
            .on_input_change(move |s: &mut S, tx| {
                let state = access(s);
                edit.open(state, true, tx);
                on_combobox_search_change(state, &edit.options, &edit.filter, &edit.key, tx);
                if let Some(change) = &edit.change {
                    let query = state.search().text.clone();
                    change(s, &query, tx);
                }
            })
            .on_input_key(move |s: &mut S, ev, tx| key.handle_key(s, ev, tx));
        if self.popup {
            return input;
        }
        let (press, focus, blur) = (self.clone(), self.clone(), self.clone());
        input
            .on_input_press(move |s: &mut S, _, tx| {
                press.open(access(s), false, tx);
                false
            })
            .on_focus_change(move |s: &mut S, focused, _| {
                let state = access(s);
                if !state.is_open() && !focus.filter.is_external() {
                    if focused {
                        focus.show_selection(state, focus.current.as_deref());
                    } else {
                        state.search_mut().clear();
                    }
                }
            })
            .on_focus_lost(move |s: &mut S, tx| {
                if access(s).is_open() {
                    blur.close(s, false, None, tx);
                }
            })
    }
}
