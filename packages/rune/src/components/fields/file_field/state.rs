use rune::FileHandle;

/// Files selected through Rune's native picker or drag and drop.
/// Keep this in application state. Keys survive edits and duplicate file names.
#[derive(Default)]
pub struct FileFieldState {
    pub(super) items: Vec<FileItem>,
    pub(super) hovering: bool,
    pub(super) message: Option<String>,
    next_id: u64,
}

/// A selected file and its metadata captured at selection time.
pub struct FileItem {
    id: u64,
    file: FileHandle,
    size: Option<u64>,
}

impl FileItem {
    /// Stable within the owning field, including when a preceding item is removed.
    pub fn id(&self) -> u64 {
        self.id
    }

    pub fn file(&self) -> &FileHandle {
        &self.file
    }

    pub fn size(&self) -> Option<u64> {
        self.size
    }
}

impl FileFieldState {
    pub fn files(&self) -> impl ExactSizeIterator<Item = &FileHandle> {
        self.items.iter().map(FileItem::file)
    }

    pub fn items(&self) -> &[FileItem] {
        &self.items
    }

    /// The rejection or picker error currently displayed in the field.
    pub fn error(&self) -> Option<&str> {
        self.message.as_deref()
    }

    /// Clear the selection and validation message without firing a user event.
    pub fn clear(&mut self) {
        self.items.clear();
        self.message = None;
        self.hovering = false;
    }

    /// Replace the selection with app-validated handles outside a render pass.
    pub fn set_files(&mut self, files: impl IntoIterator<Item = FileHandle>) {
        self.clear();
        for file in files {
            let size = file.size();
            self.push(file, size);
        }
    }

    fn push(&mut self, file: FileHandle, size: Option<u64>) {
        self.items.push(FileItem {
            id: self.next_id,
            file,
            size,
        });
        self.next_id += 1;
    }
}

/// Why an individual file was rejected. Selection never reads or decodes file contents.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum FileError {
    UnsupportedType,
    TooSmall(u64),
    TooLarge(u64),
    UnknownSize,
    TooMany(usize),
    Custom(String),
}

impl std::fmt::Display for FileError {
    fn fmt(&self, out: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::UnsupportedType => out.write_str("Choose a supported file type."),
            Self::TooSmall(n) => write!(out, "Choose a file of at least {}.", size_label(*n)),
            Self::TooLarge(n) => write!(out, "Choose a file no larger than {}.", size_label(*n)),
            Self::UnknownSize => out.write_str("File size unavailable. Choose another file."),
            Self::TooMany(n) => write!(out, "Remove an item before adding more. Limit {n}."),
            Self::Custom(message) => out.write_str(message),
        }
    }
}

/// A rejected handle and the first validation rule it failed.
pub struct FileRejection {
    pub file: FileHandle,
    pub reason: FileError,
}

type Validator = Box<dyn Fn(&FileHandle) -> Result<(), String>>;

#[derive(Default)]
pub(super) struct Rules {
    pub multiple: bool,
    pub limit: Option<usize>,
    pub extensions: Vec<String>,
    pub min_bytes: Option<u64>,
    pub max_bytes: Option<u64>,
    pub validate: Option<Validator>,
}

impl Rules {
    fn validate(&self, file: &FileHandle, count: usize) -> Result<Option<u64>, FileError> {
        if let Some(n) = self.limit
            && count >= n
        {
            return Err(FileError::TooMany(n));
        }
        if !self.extensions.is_empty()
            && !file.extension().is_some_and(|ext| {
                self.extensions
                    .iter()
                    .any(|allowed| ext.eq_ignore_ascii_case(allowed))
            })
        {
            return Err(FileError::UnsupportedType);
        }
        // A path-backed handle can query the filesystem. Do this once on receipt,
        // never in the render pass or on every drag-over event.
        let size = file.size();
        if let Some(min) = self.min_bytes
            && size.ok_or(FileError::UnknownSize)? < min
        {
            return Err(FileError::TooSmall(min));
        }
        if let Some(max) = self.max_bytes
            && size.ok_or(FileError::UnknownSize)? > max
        {
            return Err(FileError::TooLarge(max));
        }
        if let Some(validate) = &self.validate {
            validate(file).map_err(FileError::Custom)?;
        }
        Ok(size)
    }

    pub(super) fn apply(
        &self,
        state: &mut FileFieldState,
        incoming: &[FileHandle],
    ) -> (bool, Vec<FileRejection>) {
        let mut rejections = Vec::new();
        let mut changed = false;
        state.hovering = false;
        for file in incoming {
            let result = if !self.multiple && changed {
                Err(FileError::TooMany(1))
            } else {
                let count = if self.multiple { state.items.len() } else { 0 };
                self.validate(file, count)
            };
            match result {
                Ok(size) => {
                    // A rejected replacement must leave the previous file available.
                    if !self.multiple {
                        state.items.clear();
                    }
                    state.push(file.clone(), size);
                    changed = true;
                }
                Err(reason) => rejections.push(FileRejection {
                    file: file.clone(),
                    reason,
                }),
            }
        }
        state.message = rejections
            .first()
            .map(|r| format!("{} · {}", r.file.name(), r.reason));
        (changed, rejections)
    }
}

pub(super) fn size_label(size: u64) -> String {
    if size < 1000 {
        return format!("{size} B");
    }
    let mut value = size as f64;
    let mut unit = "B";
    for next in ["kB", "MB", "GB", "TB", "PB", "EB"] {
        if value < 1000. {
            break;
        }
        value /= 1000.;
        unit = next;
    }
    format!("{value:.1} {unit}")
}
