//! A release draft. The inline calendar and the date picker edit one publish date.
use super::Catalog;
use codeui_rune::{
    LABEL, Theme,
    collections::Combobox,
    fields::FileFieldState,
    headless::{
        ComboboxOption, ComboboxState, DateField, DateFieldState, DatePicker, DatePickerState,
        DateValue, NumberField, NumberFieldState, TimeField, TimeFieldState, TimeValue, Weekday,
    },
    rune::{Autofill, El, FileHandle, SecretInput, TextEdit, col, row, text},
    tokens::*,
};

pub(super) struct State {
    search: ComboboxState,
    package: String,
    notes: TextEdit,
    rollout: NumberFieldState,
    review: DateFieldState,
    publish: DateFieldState,
    calendar: DatePickerState,
    time: TimeFieldState,
    files: FileFieldState,
    password: SecretInput,
    code: TextEdit,
}

impl Default for State {
    fn default() -> Self {
        let publish = DateValue::new(2027, 1, 21);
        let mut files = FileFieldState::default();
        files.set_files([FileHandle::from_bytes(
            "CHANGELOG.md",
            b"# Release notes\n".to_vec(),
        )]);
        Self {
            search: ComboboxState::default(),
            package: "codeui-rune".to_owned(),
            notes: TextEdit::new(
                "Navigate dates with the arrow keys.\nPaste a complete verification code.",
            ),
            rollout: NumberFieldState::new(Some(25.)),
            review: DateFieldState::new(DateValue::new(2027, 1, 18)),
            publish: DateFieldState::new(publish),
            calendar: DatePickerState::new(publish),
            time: TimeFieldState::new(TimeValue::new(10, 30, 0)),
            files,
            password: SecretInput::empty(),
            code: TextEdit::default(),
        }
    }
}

fn labeled(t: &Theme, label: &'static str, field: El) -> El {
    col()
        .gap(SPACE_2)
        .child(text(label).font(LABEL).color(t.text).a11y_hidden())
        .child(field)
}

fn details(s: &State, t: &Theme, overlays: &mut Vec<El>) -> El {
    let query = s.search.search().text.to_ascii_lowercase();
    let options = [
        ("codeui-rune", "Native"),
        ("@codeui/solid", "Web"),
        ("@codeui/styles", "Themes"),
    ]
    .into_iter()
    .filter(|(name, platform)| {
        name.contains(&query) || platform.to_ascii_lowercase().contains(&query)
    })
    .map(|(name, platform)| ComboboxOption::new(name, name).detail(platform))
    .collect::<Vec<_>>();
    let search = t.search(
        Combobox::new(
            "package",
            "Package",
            &s.search,
            options,
            |s: &mut Catalog| &mut s.fields.search,
        )
        .placeholder("Find a package")
        .current(Some(&s.package))
        .current_label(&s.package)
        .on_choose(|s, id, _| {
            s.fields.package = id.to_owned();
            s.fields.search.search_mut().clear();
        }),
        overlays,
    );
    let notes = t
        .text_area("release-notes", "Release notes", &s.notes)
        .on_edit(|s: &mut Catalog| &mut s.fields.notes)
        .placeholder("Describe the changes", t.muted)
        .build();
    t.card()
        .key("release-details")
        .child(t.heading("Release draft"))
        .child(labeled(t, "Package", search))
        .child(labeled(t, "Release notes", notes))
}

fn schedule(s: &State, t: &Theme, width: f32, overlays: &mut Vec<El>) -> El {
    let mut review = DateField::new(&s.review)
        .key("review-date")
        .label("Review deadline")
        .on_edit(|s: &mut Catalog| &mut s.fields.review);
    if let Some(date) = s.publish.value() {
        review = review.max(date);
    }
    let mut picker = DateField::new(&s.publish)
        .key("publish-date")
        .label("Publish date")
        .year_navigation(false)
        .first_day_of_week(Weekday::Monday)
        .on_edit(|s: &mut Catalog| &mut s.fields.publish)
        .on_change(|s: &mut Catalog, date| s.fields.calendar.set_selected(date));
    let mut calendar = DatePicker::new(&s.calendar)
        .key("publish-calendar")
        .label("Publish date")
        .year_navigation(false)
        .first_day_of_week(Weekday::Monday)
        .on_edit(|s: &mut Catalog| &mut s.fields.calendar)
        .on_select(|s: &mut Catalog, date| s.fields.publish.set_value(Some(date)));
    if let Some(date) = s.review.value() {
        picker = picker.min(date);
        calendar = calendar.min(date);
    }
    let time = t.time_field(
        TimeField::new(&s.time)
            .key("publish-time")
            .label("Local time")
            .minute_step(5)
            .on_edit(|s: &mut Catalog| &mut s.fields.time),
    );
    let rollout = t.number_field(
        "rollout",
        NumberField::new(&s.rollout)
            .label("Rollout percentage")
            .integer()
            .range(0.0..=100.0)
            .step(5.)
            .on_edit(|s: &mut Catalog| &mut s.fields.rollout),
    );
    let inputs = col()
        .gap(SPACE_4)
        .child(labeled(t, "Review deadline", t.date_field(review)))
        .child(labeled(t, "Publish date", t.date_picker(picker, overlays)))
        .child(labeled(t, "Local time", time))
        .child(labeled(t, "Rollout percentage", rollout));
    let calendar = t.calendar(calendar);
    let body = if width >= 2. * (7. * t.control_height() + SPACE_6) {
        row()
            .gap(SPACE_6)
            .child(inputs.grow(1.).min_w(0.))
            .child(calendar)
    } else {
        col()
            .gap(SPACE_4)
            .child(inputs)
            .child(row().w_full().center().child(calendar))
    };
    t.card()
        .key("release-schedule")
        .child(t.heading("Schedule"))
        .child(body)
}

fn signing(s: &State, t: &Theme) -> El {
    let password = t
        .password_input(
            "signing-password",
            "Signing password",
            &s.password,
            |s: &mut Catalog| &mut s.fields.password,
        )
        .autofill(Autofill::Off)
        .placeholder("Sample password")
        .build();
    let otp = t
        .otp_field(
            "verification",
            "Verification code",
            &s.code,
            6,
            |s: &mut Catalog| &mut s.fields.code,
        )
        .group_size(3)
        .build();
    t.card()
        .key("release-signing")
        .child(t.heading("Signing"))
        .child(t.description("Use sample values. Nothing is sent."))
        .child(labeled(t, "Signing password", password))
        .child(labeled(t, "Verification code", otp))
}

pub(super) fn view(s: &Catalog, t: &Theme, width: f32, overlays: &mut Vec<El>) -> El {
    let s = &s.fields;
    let files = t
        .file_field("assets", "Release files", &s.files, |s: &mut Catalog| {
            &mut s.fields.files
        })
        .max_files(4)
        .accept_extensions(&["md", "zip", "tar", "gz"])
        .prompt("Choose files or drop them here")
        .build();
    col()
        .gap(SPACE_4)
        .child(details(s, t, overlays))
        .child(schedule(s, t, width, overlays))
        .child(
            t.card()
                .key("release-files")
                .child(t.heading("Release files"))
                .child(t.description("Up to four Markdown files or archives."))
                .child(files),
        )
        .child(signing(s, t))
}
