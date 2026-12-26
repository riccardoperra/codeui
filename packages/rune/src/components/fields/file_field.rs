mod bindings;
mod state;

use super::{field_icon, tabular};
use crate::{LABEL, META, Theme, parts::icons, tokens::*};
use bindings::Bindings;
use rune::{
    Cursor, El, FileDialogError, FileDialogOptions, FileHandle, HasPopup, Key, LiveRegion, Tx, col,
    icon, row, text,
};
use rune_headless::Button;
use state::{Rules, size_label};
use std::rc::Rc;

pub use state::{FileError, FileFieldState, FileItem, FileRejection};

impl Theme {
    /// A native file picker and drop zone. All chosen or dropped files pass through
    /// the same validation and update the app-owned [FileFieldState].
    pub fn file_field<'a, S: 'static>(
        &'a self,
        key: impl Into<String>,
        label: impl Into<String>,
        state: &'a FileFieldState,
        access: fn(&mut S) -> &mut FileFieldState,
    ) -> FileField<'a, S> {
        let label = label.into();
        let options = FileDialogOptions {
            title: label.clone(),
            ..Default::default()
        };
        FileField {
            theme: self,
            state,
            label,
            prompt: None,
            description: None,
            disabled: false,
            invalid: false,
            preview: None,
            bindings: Bindings {
                key: key.into(),
                access,
                options,
                rules: Rules::default(),
                change: None,
                reject: None,
                error: None,
            },
        }
    }
}

type Preview<'a> = Box<dyn Fn(&FileItem) -> El + 'a>;

/// A file chooser backed by [Tx::pick_file], [Tx::pick_files] and [El::on_drop_file_handles].
/// The application owns the selected handles, previews and any subsequent I/O.
#[must_use]
pub struct FileField<'a, S> {
    theme: &'a Theme,
    state: &'a FileFieldState,
    label: String,
    prompt: Option<String>,
    description: Option<String>,
    disabled: bool,
    invalid: bool,
    preview: Option<Preview<'a>>,
    bindings: Bindings<S>,
}

impl<'a, S: 'static> FileField<'a, S> {
    pub fn prompt(mut self, prompt: impl Into<String>) -> Self {
        self.prompt = Some(prompt.into());
        self
    }

    pub fn description(mut self, description: impl Into<String>) -> Self {
        self.description = Some(description.into());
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

    /// Append files across selections. Single-file mode replaces the previous file
    /// only when the new one passes validation.
    pub fn multiple(mut self, multiple: bool) -> Self {
        self.bindings.rules.multiple = multiple;
        self
    }

    /// Cap the total selection, enabling multiple selection for limits above one.
    pub fn max_files(mut self, limit: usize) -> Self {
        self.bindings.rules.limit = Some(limit);
        self.multiple(limit > 1)
    }

    pub fn min_file_size(mut self, bytes: u64) -> Self {
        self.bindings.rules.min_bytes = Some(bytes);
        self
    }

    pub fn max_file_size(mut self, bytes: u64) -> Self {
        self.bindings.rules.max_bytes = Some(bytes);
        self
    }

    /// Restrict both dialog results and drops to these case-insensitive extensions.
    /// The native picker also gets this filter unless the app supplied its own filters.
    pub fn accept_extensions(mut self, extensions: &[&str]) -> Self {
        self.bindings.rules.extensions = extensions
            .iter()
            .map(|s| s.trim().trim_start_matches('*').trim_start_matches('.'))
            .filter(|s| !s.is_empty())
            .map(str::to_owned)
            .collect();
        self
    }

    /// Set host dialog hints. Use [Self::accept_extensions] or [Self::validate]
    /// to enforce constraints on the actual handles.
    pub fn dialog_options(mut self, options: FileDialogOptions) -> Self {
        self.bindings.options = options;
        self
    }

    /// Synchronous metadata validation. Leave content inspection to application workers.
    pub fn validate(
        mut self,
        validate: impl Fn(&FileHandle) -> Result<(), String> + 'static,
    ) -> Self {
        self.bindings.rules.validate = Some(Box::new(validate));
        self
    }

    /// Build a preview from app-cached content, keyed by [FileItem::id].
    pub fn render_preview(mut self, preview: impl Fn(&FileItem) -> El + 'a) -> Self {
        self.preview = Some(Box::new(preview));
        self
    }

    pub fn on_change(mut self, change: impl Fn(&mut S, &mut Tx) + 'static) -> Self {
        self.bindings.change = Some(Box::new(change));
        self
    }

    pub fn on_reject(
        mut self,
        reject: impl Fn(&mut S, &[FileRejection], &mut Tx) + 'static,
    ) -> Self {
        self.bindings.reject = Some(Box::new(reject));
        self
    }

    pub fn on_dialog_error(
        mut self,
        error: impl Fn(&mut S, FileDialogError, &mut Tx) + 'static,
    ) -> Self {
        self.bindings.error = Some(Box::new(error));
        self
    }

    pub fn build(mut self) -> El {
        let t = self.theme;
        let disabled = self.disabled;
        let rules = &self.bindings.rules;
        if self.bindings.options.filters.is_empty() && !rules.extensions.is_empty() {
            self.bindings
                .options
                .filters
                .push((self.label.clone(), rules.extensions.clone()));
        }
        let bindings = Rc::new(self.bindings);
        let prompt = self.prompt.unwrap_or_else(|| {
            if bindings.rules.multiple {
                "Drop files or click to choose"
            } else {
                "Drop a file or click to choose"
            }
            .to_owned()
        });
        let mut zone = col()
            .key(&bindings.key)
            .w_full()
            .min_h(t.control_height() * 3.)
            .padding(SPACE_4)
            .gap(SPACE_2)
            .center()
            .radius(t.radius(RADIUS_MD))
            .fill(t.field)
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, t.focus)
            .child(icon(&icons::UPLOAD, SPACE_5).color(t.muted).a11y_hidden())
            .child(
                text(&prompt)
                    .font(LABEL)
                    .color(t.text)
                    .unselectable()
                    .a11y_hidden(),
            );
        if disabled {
            zone = zone.layer_opacity(0.4);
        } else {
            let access = bindings.access;
            let drop = bindings.clone();
            zone = t
                .hover_fill(zone, t.field_hover)
                .cursor(Cursor::Pointer)
                .on_drop_hover(move |s: &mut S, over, _| access(s).hovering = over)
                .on_drop_file_handles(move |s: &mut S, files, tx| drop.receive(s, files, tx));
            if self.state.hovering {
                zone = zone
                    .outline(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
                    .fill(t.brand_soft);
            }
        }
        let picker = bindings.clone();
        let description = self
            .state
            .error()
            .or(self.description.as_deref())
            .unwrap_or(&prompt);
        let trigger = Button::new(zone)
            .label(&self.label)
            .description(description)
            .has_popup(HasPopup::Dialog)
            .disabled(disabled)
            .on_press(move |_: &mut S, tx: &mut Tx| picker.choose(tx))
            .build()
            .invalid(self.invalid || self.state.error().is_some());
        let mut group = col().w_full().gap(SPACE_2).child(trigger);
        if !self.state.items.is_empty() {
            let mut list = col()
                .key(format!("{}-files", bindings.key))
                .role("list")
                .label(self.label)
                .gap(SPACE_1)
                .live_region(LiveRegion::Polite);
            for item in self.state.items() {
                let preview = self.preview.as_ref().map(|render| render(item));
                list = list.child(file_row(t, item, &bindings, disabled, preview));
            }
            group = group.child(list);
        }
        if let Some(error) = self.state.error() {
            group = group.child(
                t.description(error.to_owned())
                    .color(t.error)
                    .key(format!("{}-error", bindings.key))
                    .role("alert")
                    .live_region(LiveRegion::Assertive),
            );
        }
        group
    }
}

fn file_row<S: 'static>(
    t: &Theme,
    item: &FileItem,
    bindings: &Rc<Bindings<S>>,
    disabled: bool,
    preview: Option<El>,
) -> El {
    let name = item.file().name();
    let id = item.id();
    let thumb = preview.unwrap_or_else(|| icon(&icons::FILE, SPACE_4).color(t.muted));
    let mut entry = row()
        .key(format!("{}-item-{id}", bindings.key))
        .role("listitem")
        .w_full()
        .min_h(t.control_height())
        .center_y()
        .gap(SPACE_2)
        .pl(SPACE_2)
        .pr(SPACE_1)
        .fill(t.field)
        .radius(t.radius(RADIUS_NAV))
        .child(
            row()
                .size(HEIGHT_XS, HEIGHT_XS)
                .center()
                .clip_rounded(t.radius(RADIUS_BADGE))
                .child(thumb)
                .a11y_hidden(),
        )
        .child(
            t.text(name.to_owned())
                .grow(1.)
                .min_w(0.)
                .shrink()
                .truncate(),
        );
    if let Some(size) = item.size() {
        entry = entry.child(text(size_label(size)).font(tabular(META)).color(t.muted));
    }
    let mut remove = field_icon(t, &icons::CLOSE, disabled).key(bindings.remove_key(id));
    if !disabled {
        let keys = bindings.clone();
        remove = remove.on_key(move |s: &mut S, ev, tx| {
            if ev.mods.is_empty() && matches!(ev.key, Key::Delete | Key::Backspace) {
                keys.remove(s, id, tx);
                return true;
            }
            false
        });
    }
    let press = bindings.clone();
    entry.child(
        Button::new(remove)
            .label(format!("Remove {name}"))
            .disabled(disabled)
            .on_press(move |s: &mut S, tx: &mut Tx| press.remove(s, id, tx))
            .build(),
    )
}
