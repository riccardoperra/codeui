use super::*;

#[test]
fn sample_is_an_accessible_image_until_given_an_action() {
    let mut rt = mount(Subject::Sample(false), rgb("#fff8"));
    assert!(rt.find_by_role("img", "Sample").is_ok());
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    let mut rt = mount(Subject::Sample(true), rgb("#fff8"));
    assert!(rt.find_by_role("button", "Sample").is_ok());
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(rt.state.presses, 1);
    tap(&mut rt, "control");
    rt.frame(0.);
    assert_eq!(rt.state.presses, 2);
}

#[test]
fn palette_uses_visual_rows_skips_disabled_and_only_commits_on_activation() {
    let mut rt = mount(Subject::Palette(false), rgb("#f00"));
    assert!(rt.find_by_role("listbox", "Palette").is_ok());
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("control-item-0"));
    let [x, y, _, _] = rect(&rt, "control-item-0");
    let [x3, y3, _, _] = rect(&rt, "control-item-3");
    assert_eq!(x, x3);
    assert!(y3 > y);
    for (key, i) in [
        (Key::Right, 2),
        (Key::Down, 5),
        (Key::Up, 2),
        (Key::Home, 0),
        (Key::Down, 3),
    ] {
        press(&mut rt, key);
        assert_eq!(focused(&rt), Some(format!("control-item-{i}")));
    }
    assert!(rt.state.outcomes.is_empty());
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.color.value().hex(), "#00ff0080");
    assert_eq!(rt.state.outcomes, [ColorOutcome::Commit]);
    assert!(has_state(&a11y(&rt, "control-item-3"), "selected"));
    assert!(!has_state(&a11y(&rt, "control-item-2"), "selected"));
    press(&mut rt, Key::Left);
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(rt.state.color.value().hex(), "#00ff00ff");
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    audit(&rt);
}

#[test]
fn stack_moves_vertically_without_wrapping_and_allows_read_only_inspection() {
    let mut rt = mount(Subject::Palette(true), rgb("#f00"));
    rt.update(|s, _| s.read_only = true);
    rt.frame(0.);
    for key in [Key::Tab, Key::Left, Key::Up, Key::Right] {
        press(&mut rt, key);
        assert_eq!(focused(&rt).as_deref(), Some("control-item-0"));
    }
    press(&mut rt, Key::Down);
    assert_eq!(focused(&rt).as_deref(), Some("control-item-2"));
    press(&mut rt, Key::Enter);
    tap(&mut rt, "control-item-5");
    rt.frame(0.);
    assert!(rt.state.outcomes.is_empty());
    rt.update(|s, _| s.read_only = false);
    rt.frame(0.);
    tap(&mut rt, "control-item-5");
    rt.frame(0.);
    assert_eq!(rt.state.color.value().hex_rgb(), "#ffffff");
}

#[test]
fn ratings_are_one_radio_stop_including_half_star_steps() {
    let mut rt = mount(Subject::Stars(true), rgb("#fff"));
    assert!(rt.find_by_role("radiogroup", "Overall score").is_ok());
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("control-2"));
    for (key, value, focus) in [
        (Key::Right, 2.5, 3),
        (Key::Down, 3., 3),
        (Key::Left, 2.5, 3),
        (Key::Up, 2., 2),
        (Key::End, 5., 5),
        (Key::Right, 5., 5),
        (Key::Home, 1., 1),
        (Key::Left, 0.5, 1),
        (Key::Left, 0., 1),
    ] {
        press(&mut rt, key);
        assert_eq!(rt.state.rating, value);
        assert_eq!(focused(&rt), Some(format!("control-{focus}")));
        if value == 2.5 {
            assert!(rt.find_by_role("radio", "2.5 stars").is_ok());
            assert!(has_state(&a11y(&rt, "control-3"), "checked"));
            press(&mut rt, Key::Text(" ".into()));
            assert_eq!(rt.state.rating, 2.5);
        }
    }
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(rt.state.rating, 1.);
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    audit(&rt);
}

#[test]
fn pointer_previews_and_half_stars_do_not_mutate_a_read_only_rating() {
    let mut rt = mount(Subject::Stars(true), rgb("#fff"));
    let [x, y, w, h] = rect(&rt, "control-4");
    let (left, right, y) = (x + w * 0.25, x + w * 0.75, y + h / 2.);
    rt.pointer_move(left, y);
    rt.frame(0.);
    assert_eq!(rt.state.preview, Some(3.5));
    assert_eq!(rt.state.rating, 2.);
    rt.pointer_down(left, y);
    rt.pointer_up(left, y);
    rt.frame(0.);
    assert_eq!(rt.state.rating, 3.5);
    rt.pointer_move(0., 0.);
    rt.frame(0.);
    assert_eq!(rt.state.preview, None);
    rt.pointer_down(right, y);
    rt.pointer_up(right, y);
    rt.frame(0.);
    assert_eq!(rt.state.rating, 4.);
    rt.update(|s, _| s.read_only = true);
    rt.frame(0.);
    press(&mut rt, Key::End);
    tap(&mut rt, "control-1");
    rt.frame(0.);
    assert_eq!(rt.state.rating, 4.);
    assert_eq!(rt.state.presses, 2);
}
