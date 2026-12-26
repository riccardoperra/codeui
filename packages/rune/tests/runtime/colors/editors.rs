use super::*;

#[test]
fn picker_opens_by_keyboard_and_returns_focus_on_escape() {
    let mut rt = mount(Subject::Picker, rgb("#0000ff"));
    let initial = rect(&rt, "control");
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Enter);
    assert_eq!(focused(&rt).as_deref(), Some("control-area"));
    assert!(rt.find_by_role("dialog", "Ink").is_ok());
    assert_eq!(rt.state.color.format(), ColorFormat::Hex);
    assert_eq!(initial, rect(&rt, "control"));
    audit(&rt);
    press(&mut rt, Key::Escape);
    assert_eq!(focused(&rt).as_deref(), Some("control"));
    assert_eq!(rt.state.openings, [true, false]);
}

fn type_text(rt: &mut Runtime<App>, text: &str) {
    press(rt, Key::Command('a'));
    press(rt, Key::Text(text.into()));
}

#[test]
fn hex_edits_preserve_implicit_alpha_normalize_and_commit_once() {
    let mut rt = mount(Subject::Hex, rgb("#12345680"));
    assert!(rt.find_by_role("textbox", "Hex input").is_ok());
    press(&mut rt, Key::Tab);
    type_text(&mut rt, "#abc");
    assert_eq!(rt.state.color.hex_text(), "#abc");
    assert_eq!(rt.state.color.value().hex(), "#aabbcc80");
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.color.hex_text(), "#aabbcc80");
    press(&mut rt, Key::Tab);
    assert_eq!(
        rt.state.outcomes,
        [ColorOutcome::Live, ColorOutcome::Commit]
    );
    press(
        &mut rt,
        KeyEvent {
            key: Key::Tab,
            mods: Mods::SHIFT,
        },
    );
    type_text(&mut rt, "A053");
    press(&mut rt, Key::Tab);
    assert_eq!(rt.state.color.value().hex(), "#aa005533");
    assert_eq!(rt.state.outcomes.last(), Some(&ColorOutcome::Commit));
}

#[test]
fn invalid_or_escaped_hex_drafts_restore_the_previous_color() {
    let base = Hsva::new(251., 0.9, 0.5, 0.33);
    let mut rt = mount(Subject::Hex, base);
    press(&mut rt, Key::Tab);
    type_text(&mut rt, "#fff");
    assert_ne!(rt.state.color.value(), base);
    press(&mut rt, Key::Escape);
    assert_eq!(rt.state.color.value(), base);
    assert_eq!(rt.state.outcomes.last(), Some(&ColorOutcome::Cancel));
    type_text(&mut rt, "#ff00fg");
    assert!(has_state(&a11y(&rt, "control"), "invalid"));
    press(&mut rt, Key::Tab);
    assert_eq!(rt.state.color.value(), base);
    assert_eq!(rt.state.color.hex_text(), base.hex());
    assert!(!has_state(&a11y(&rt, "control"), "invalid"));
    assert!(!rt.state.outcomes.contains(&ColorOutcome::Commit));
}

#[test]
fn numeric_channel_supports_typing_stepping_and_assistive_set_value() {
    let mut rt = mount(Subject::Numeric(ColorChannel::Red), rgb("#11223380"));
    assert!(rt.find_by_role("spinbutton", "Numeric").is_ok());
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Up);
    assert_eq!(rt.state.color.value().hex(), "#12223380");
    type_text(&mut rt, "234");
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.color.value().hex(), "#ea223380");
    numeric_value(&mut rt, "control", 99.);
    assert_eq!(rt.state.color.value().hex(), "#63223380");
    tap(&mut rt, "control-decrement");
    rt.frame(0.);
    assert_eq!(rt.state.color.value().hex(), "#62223380");
    assert_eq!(rt.state.outcomes.last(), Some(&ColorOutcome::Commit));
    assert_eq!(focused(&rt).as_deref(), Some("control"));
    audit(&rt);
}

#[test]
fn read_only_inputs_preserve_copy_and_reject_edits() {
    let base = rgb("#123456");
    for subject in [Subject::Hex, Subject::Numeric(ColorChannel::Blue)] {
        let mut rt = mount(subject, base);
        rt.update(|app, _| app.read_only = true);
        rt.frame(0.);
        press(&mut rt, Key::Tab);
        assert_eq!(focused(&rt).as_deref(), Some("control"));
        type_text(&mut rt, "123");
        press(&mut rt, Key::Up);
        press(&mut rt, Key::Enter);
        assert!(rt.state.outcomes.is_empty());
        assert_eq!(rt.state.color.value(), base);
    }
}

#[test]
fn picker_shares_value_and_drafts_across_area_strips_editors_and_sampler() {
    let mut rt = mount(Subject::Picker, rgb("#ff0000"));
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(focused(&rt).as_deref(), Some("control-area"));
    press(&mut rt, Key::Left);
    near(rt.state.color.value().s, 0.99);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("control-hue"));
    numeric_value(&mut rt, "control-hue", 180.);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("control-alpha"));
    numeric_value(&mut rt, "control-alpha", 50.);
    assert_eq!(rt.state.color.hex_text(), "#03ffff80");
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("control-hex"));
    type_text(&mut rt, "#468");
    press(&mut rt, Key::Enter);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("control-format"));
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.color.format(), ColorFormat::Rgb);
    audit(&rt);
    for (key, n) in [
        ("control-red", 34.),
        ("control-blue", 17.),
        ("control-green", 68.),
    ] {
        numeric_value(&mut rt, key, n);
    }
    assert_eq!(rt.state.color.value().hex(), "#22441180");
    tap(&mut rt, "control-eyedropper");
    rt.frame(0.);
    assert_eq!(rt.state.color.value().hex_rgb(), "#ff0099");
    tap(&mut rt, "control-format");
    rt.frame(0.);
    assert_eq!(rt.state.color.hex_text(), "#ff0099");
    assert_eq!(rt.state.color.format(), ColorFormat::Hex);
    rt.pointer_down(380., 820.);
    rt.pointer_up(380., 820.);
    rt.frame(0.);
    assert_eq!(rt.state.openings, [true, false]);
    assert!(!rt.state.color.is_open());
}

#[test]
fn escape_restores_numeric_color_preview_without_rounding_or_committing() {
    let original = Hsva::new(72.155, 0.4834, 0.5447, 0.43);
    let mut rt = mount(Subject::Numeric(ColorChannel::Red), original);
    press(&mut rt, Key::Tab);
    type_text(&mut rt, "24");
    assert_ne!(rt.state.color.value(), original);
    press(&mut rt, Key::Escape);
    assert_eq!(rt.state.color.value(), original);
    assert_eq!(rt.state.outcomes.last(), Some(&ColorOutcome::Cancel));
    assert!(!rt.state.outcomes.contains(&ColorOutcome::Commit));
    press(&mut rt, Key::Tab);
    assert_eq!(rt.state.outcomes.last(), Some(&ColorOutcome::Cancel));
}

#[test]
fn picker_escape_cancels_the_edit_before_dismissing_the_dialog() {
    let original = rgb("#123456");
    let mut rt = mount(Subject::Picker, original);
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Enter);
    for _ in 0..3 {
        press(&mut rt, Key::Tab);
    }
    type_text(&mut rt, "#fff");
    assert_ne!(rt.state.color.value(), original);
    press(&mut rt, Key::Escape);
    assert_eq!(rt.state.color.value(), original);
    assert_eq!(rt.state.outcomes.last(), Some(&ColorOutcome::Cancel));
    assert!(rt.state.color.is_open());
    press(&mut rt, Key::Escape);
    assert!(!rt.state.color.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("control"));
}

#[test]
fn an_outside_press_blurs_the_draft_before_removing_the_popup() {
    for (text, expected, last) in [
        ("#abc", "#aabbcc", ColorOutcome::Commit),
        ("#a", "#123456", ColorOutcome::Cancel),
    ] {
        let mut rt = mount(Subject::Picker, rgb("#123456"));
        press(&mut rt, Key::Tab);
        press(&mut rt, Key::Enter);
        for _ in 0..3 {
            press(&mut rt, Key::Tab);
        }
        type_text(&mut rt, text);
        rt.pointer_down(380., 820.);
        rt.pointer_up(380., 820.);
        rt.frame(0.);
        assert!(!rt.state.color.is_open());
        assert_eq!(rt.state.outcomes.last(), Some(&last));
        assert_eq!(rt.state.color.hex_text(), expected);
    }
}

#[test]
fn touch_opens_the_editor_and_drags_the_hue_slider() {
    use codeui_rune::{rune::TouchPhase::*, tokens::MOTION_NORMAL};
    let mut rt = configured(
        Subject::Picker,
        rgb("#ff0000"),
        Theme::dark().with_density(Density::Touch),
        (390., 844.),
        false,
    );
    let [x, y, w, h] = rect(&rt, "control");
    rt.touch(1, Started, x + w / 2., y + h / 2., 0.);
    rt.touch(1, Ended, x + w / 2., y + h / 2., 0.05);
    rt.frame(f64::from(MOTION_NORMAL));
    assert!(rt.state.color.is_open());
    let [x, y, w, h] = rect(&rt, "control-hue");
    rt.touch(2, Started, x + w * 0.25, y + h / 2., 0.4);
    rt.touch(2, Moved, x + w * 0.5, y + h / 2., 0.45);
    rt.touch(2, Ended, x + w * 0.5, y + h / 2., 0.5);
    rt.frame(0.);
    near(rt.state.color.value().h, 180.);
    assert_eq!(rt.state.outcomes.last(), Some(&ColorOutcome::Commit));
    rt.touch(3, Started, 380., 820., 0.6);
    rt.touch(3, Ended, 380., 820., 0.65);
    rt.frame(0.);
    assert!(!rt.state.color.is_open());
}
