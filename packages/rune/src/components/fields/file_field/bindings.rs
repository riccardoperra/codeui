use super::{FileFieldState, FileRejection, state::Rules};
use rune::{FileDialogError, FileDialogOptions, FileHandle, FileHandlesResult, Tx};
use std::rc::Rc;

type Change<S> = Box<dyn Fn(&mut S, &mut Tx)>;
type Reject<S> = Box<dyn Fn(&mut S, &[FileRejection], &mut Tx)>;
type Failure<S> = Box<dyn Fn(&mut S, FileDialogError, &mut Tx)>;

pub(super) struct Bindings<S> {
    pub key: String,
    pub access: fn(&mut S) -> &mut FileFieldState,
    pub options: FileDialogOptions,
    pub rules: Rules,
    pub change: Option<Change<S>>,
    pub reject: Option<Reject<S>>,
    pub error: Option<Failure<S>>,
}

impl<S: 'static> Bindings<S> {
    pub(super) fn choose(self: &Rc<Self>, tx: &mut Tx) {
        let options = self.options.clone();
        let bindings = self.clone();
        let by_keys = tx.by_keys();
        let answer = move |s: &mut S, result: FileHandlesResult, tx: &mut Tx| {
            tx.focus(&bindings.key, by_keys);
            match result {
                Ok(Some(files)) => bindings.receive(s, &files, tx),
                Ok(None) => {}
                Err(error) => {
                    (bindings.access)(s).message =
                        Some("Could not open the file picker. Try again.".to_string());
                    if let Some(report) = &bindings.error {
                        report(s, error, tx);
                    }
                }
            }
        };
        if self.rules.multiple {
            tx.pick_files(options, answer);
        } else {
            tx.pick_file(options, move |s, result, tx| {
                answer(s, result.map(|file| file.map(|file| vec![file])), tx)
            });
        }
    }

    pub(super) fn receive(&self, s: &mut S, files: &[FileHandle], tx: &mut Tx) {
        let (changed, rejections) = self.rules.apply((self.access)(s), files);
        if changed && let Some(change) = &self.change {
            change(s, tx);
        }
        if !rejections.is_empty()
            && let Some(reject) = &self.reject
        {
            reject(s, &rejections, tx);
        }
    }

    pub(super) fn remove_key(&self, id: u64) -> String {
        format!("{}-remove-{id}", self.key)
    }

    pub(super) fn remove(&self, s: &mut S, id: u64, tx: &mut Tx) {
        let state = (self.access)(s);
        let Some(index) = state.items.iter().position(|item| item.id() == id) else {
            return;
        };
        state.items.remove(index);
        state.message = None;
        let next = state.items.get(index).or_else(|| state.items.last());
        let target = next.map_or_else(|| self.key.clone(), |item| self.remove_key(item.id()));
        tx.focus(target, tx.by_keys());
        if let Some(change) = &self.change {
            change(s, tx);
        }
    }
}
