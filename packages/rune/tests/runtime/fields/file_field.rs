use super::*;
use codeui_rune::{
    fields::{FileError, FileFieldState},
    rune::{FileDialogKind, FileHandle},
};

#[derive(Default)]
struct App {
    files: FileFieldState,
    multiple: bool,
    disabled: bool,
    changes: usize,
    rejections: Vec<FileError>,
}

fn view(s: &App, _: &mut Cx<App>) -> El {
    let t = Theme::dark();
    let input = t
        .file_field("assets", "Upload assets", &s.files, |s: &mut App| {
            &mut s.files
        })
        .disabled(s.disabled)
        .accept_extensions(&[".png"])
        .max_files(if s.multiple { 2 } else { 1 })
        .max_file_size(32)
        .on_change(|s, _| s.changes += 1)
        .on_reject(|s, errors, _| s.rejections.extend(errors.iter().map(|r| r.reason.clone())))
        .build();
    root(form(&t, input), [])
}

fn file(name: &str, bytes: usize) -> FileHandle {
    FileHandle::from_bytes(name.to_owned(), vec![0; bytes])
}

#[test]
fn return_opens_native_dialog_and_cancel_keeps_previously_selected_files() {
    let mut rt = mount(App::default(), view);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("assets"));
    press(&mut rt, Key::Enter);
    let (kind, options) = rt.file_dialog().unwrap();
    assert_eq!(kind, FileDialogKind::Open);
    assert_eq!(options.title, "Upload assets");
    assert_eq!(options.filters[0].1, ["png"]);
    assert!(!rt.file_dialog_multiple());
    assert!(rt.file_dialog_handles());
    rt.resolve_file_dialog_handle(Some(file("icon.PNG", 22)))
        .unwrap();
    rt.frame(0.);
    assert_eq!(rt.state.files.items()[0].size(), Some(22));
    assert_eq!(a11y(&rt, "assets-remove-0")["name"], "Remove icon.PNG");
    assert_eq!(focused(&rt).as_deref(), Some("assets"));
    press(&mut rt, Key::Text(" ".into()));
    rt.resolve_file_dialog_handle(None).unwrap();
    rt.frame(0.);
    assert_eq!(rt.state.files.files().next().unwrap().name(), "icon.PNG");
    assert_eq!(rt.state.changes, 1);
    assert_frame(&rt, 28.);
}

#[test]
fn single_file_rejects_an_invalid_replacement_and_reports_the_error() {
    let mut rt = mount(App::default(), view);
    rt.drop_file_handles(vec![file("old.png", 9)], rt.find("assets"));
    rt.frame(0.);
    tap(&mut rt, "assets");
    rt.frame(0.);
    rt.resolve_file_dialog_handle(Some(file("photo.png", 33)))
        .unwrap();
    rt.frame(0.);
    assert_eq!(rt.state.rejections, [FileError::TooLarge(32)]);
    assert_eq!(rt.state.changes, 1);
    assert_eq!(rt.state.files.files().next().unwrap().name(), "old.png");
    assert!(has_state(&a11y(&rt, "assets"), "invalid"));
    assert_eq!(a11y(&rt, "assets-error")["role"], "alert");
    assert_frame(&rt, 28.);
}

#[test]
fn multi_file_drop_accepts_valid_handles_and_removal_tracks_stable_ids() {
    let mut rt = mount(
        App {
            multiple: true,
            ..App::default()
        },
        view,
    );
    let point = rt.find("assets");
    rt.drag_file_handles(point);
    rt.frame(0.);
    rt.drop_file_handles(
        vec![
            file("icon.png", 1),
            file("notes.txt", 1),
            file("icon.png", 2),
            file("extra.png", 1),
        ],
        point,
    );
    rt.frame(0.);
    assert_eq!(rt.state.files.files().len(), 2);
    assert_eq!(rt.state.changes, 1);
    assert_eq!(
        rt.state.rejections,
        [FileError::UnsupportedType, FileError::TooMany(2)]
    );
    assert_frame(&rt, 28.);
    rt.update(|_, tx| tx.focus("assets-remove-0", true));
    rt.frame(0.);
    press(&mut rt, Key::Delete);
    assert_eq!(focused(&rt).as_deref(), Some("assets-remove-1"));
    assert_eq!(rt.state.files.items()[0].size(), Some(2));
    assert_eq!(rt.state.files.error(), None);
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.files.files().len(), 0);
    assert_eq!(rt.state.changes, 3);
    assert_eq!(focused(&rt).as_deref(), Some("assets"));
    assert_frame(&rt, 28.);
}

#[test]
fn disabled_field_rejects_drops_and_skips_all_attached_controls() {
    let mut app = App {
        disabled: true,
        ..App::default()
    };
    app.files.set_files([file("locked.png", 3)]);
    let mut rt = mount(app, view);
    rt.drop_file_handles(vec![file("second.png", 2)], rt.find("assets"));
    rt.frame(0.);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    assert!(has_state(&a11y(&rt, "assets-remove-0"), "disabled"));
    assert_eq!(rt.state.files.files().next().unwrap().name(), "locked.png");
    assert_eq!(rt.state.changes, 0);
    assert_frame(&rt, 28.);
}
