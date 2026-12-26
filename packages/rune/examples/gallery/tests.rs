use super::support::{focused, press};
use super::{CopyState, SAMPLES, Studio, shortcut, support, view};
use codeui_rune::tokens::{BREAKPOINT_MD, EASE_OUT, MOTION_NORMAL};
use rune::{Env, Key, KeyEvent, Mods, Runtime};
use std::{
    sync::{Arc, mpsc},
    time::Duration,
};

fn mount(size: (f32, f32), dark: bool) -> Runtime<Studio> {
    let mut rt = Runtime::new(Studio::default(), view, size, Env::new(dark, 1.));
    rt.on_key = Some(shortcut);
    rt.poll = Some(Studio::poll);
    rt.enable_key_warnings();
    rt.frame(0.);
    rt
}

#[test]
fn gallery_passes_rune_audits_and_rests_without_an_animation_loop() {
    for size in [(1440., 900.), (1024., 768.), (390., 844.), (360., 480.)] {
        let minimum = if size.0 <= BREAKPOINT_MD { 40. } else { 28. };
        for dark in [false, true] {
            let mut rt = mount(size, dark);
            support::assert_frame(&rt, minimum);
            assert!(!rt.animating());
            let frame = rt.presented("artwork").unwrap().0;
            rt.click("open-commands");
            rt.frame(0.);
            assert!(rt.state.commands.is_open());
            assert_eq!(frame, rt.presented("artwork").unwrap().0);
            support::assert_frame(&rt, minimum);
        }
    }
}

#[test]
fn every_sample_fits_at_both_ends_of_the_padding_range() {
    for size in [(360., 480.), (770., 540.), (1440., 900.)] {
        let mut rt = mount(size, false);
        let target = if size.0 <= BREAKPOINT_MD { 40. } else { 28. };
        for sample in SAMPLES {
            rt.click("sample-trigger");
            rt.frame(0.);
            support::assert_frame(&rt, target);
            rt.click(&format!("sample-option-{}", sample.filename));
            rt.frame(0.);
            assert_eq!(rt.state.filename.text, sample.filename);
            let mut last = f32::INFINITY;
            for padding in [16., 56., 60., 64.] {
                rt.update(|s, _| s.padding = padding);
                rt.frame(0.);
                let width = rt.presented("snippet-window").unwrap().0[2];
                assert!(
                    width < last,
                    "padding {padding} at {size:?} changed width from {last} to {width}"
                );
                last = width;
                support::assert_frame(&rt, target);
            }
        }
    }
}

#[test]
fn editing_and_commands_update_the_same_preview() {
    let mut rt = mount((1024., 768.), false);
    rt.click("filename");
    rt.frame(0.);
    press(&mut rt, Key::Text("demo".into()));
    assert!(rt.state.filename.text.contains("demo"));
    rt.key(KeyEvent {
        key: Key::Command('k'),
        mods: Mods::CMD,
    });
    rt.frame(0.);
    assert!(rt.state.commands.is_open());
    press(&mut rt, Key::Text("python".into()));
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state.filename.text, "colors.py");
    assert!(!rt.state.commands.is_open());
    assert_eq!(focused(&rt).as_deref(), Some("filename"));
    rt.click("backdrop-item-2");
    rt.frame(0.);
    assert_eq!(rt.state.backdrop, 2);
    rt.click("mode");
    rt.frame(0.);
    assert_eq!(rt.state.dark, Some(true));
}

#[test]
fn snippet_menu_shares_actions_and_preserves_focus() {
    let mut rt = mount((1024., 768.), true);
    let [x, y, ..] = rt.presented("more").unwrap().0;
    rt.pointer_move(x + 2., y + 2.);
    rt.frame(0.);
    assert!(!rt.state.actions_hint.is_open());
    rt.frame(1.);
    assert!(rt.find_by_role("tooltip", "Snippet actions").is_ok());
    support::assert_frame(&rt, 28.);
    rt.click("more");
    rt.frame(0.);
    assert!(rt.state.actions_open);
    assert!(rt.find_by_role("tooltip", "Snippet actions").is_err());
    support::assert_frame(&rt, 28.);
    rt.click("snippet-content-item-filename");
    rt.frame(0.);
    assert!(!rt.state.actions_open);
    assert_eq!(focused(&rt).as_deref(), Some("filename"));

    rt.click("line-numbers");
    rt.frame(0.);
    assert!(!rt.state.lines);
    rt.click("more");
    rt.frame(0.);
    rt.click("snippet-content-item-reset");
    rt.frame(0.);
    assert!(rt.state.lines);
    assert_eq!(focused(&rt).as_deref(), Some("more"));
    rt.click("more");
    rt.frame(0.);
    rt.key(KeyEvent {
        key: Key::Command('k'),
        mods: Mods::CMD,
    });
    rt.frame(0.);
    assert!(rt.state.commands.is_open());
    assert!(!rt.state.actions_open);
    support::assert_frame(&rt, 28.);
}

#[test]
fn copy_exports_only_the_artwork_at_double_resolution() {
    let mut rt = mount((1024., 768.), true);
    let (wake, encoded) = mpsc::channel();
    rt.state.wake = Some(Arc::new(move || wake.send(()).unwrap()));
    let [_, _, w, h] = rt.presented("artwork").unwrap().0;
    rt.click("copy");
    for _ in 0..3 {
        rt.frame(0.);
    }
    encoded
        .recv_timeout(Duration::from_secs(30))
        .expect("image encoder should wake the app");
    rt.frame(0.);
    let write = rt
        .take_copy_request()
        .expect("gallery should request an image write");
    let (width, height) = write.content().image().expect("missing image").size();
    assert_eq!(width, (w * 2.).round() as u32);
    assert!((height as f32 - h * 2.).abs() <= 2.);
    assert!(rt.complete_copy(write.id().unwrap(), Ok(())));
    rt.frame(0.);
    assert!(matches!(rt.state.copy, CopyState::Copied(_)));
}

#[test]
fn the_two_segmented_controls_animate_independently_and_retarget() {
    let mut rt = mount((1024., 768.), false);
    let at = |rt: &Runtime<Studio>, key: &str| rt.presented(key).unwrap().0;
    let original = at(&rt, "backdrop-item-0/indicator");
    let other = at(&rt, "theme-item-0/indicator");
    let end = at(&rt, "backdrop-item-2");
    let label = at(&rt, "backdrop-item-2/label");
    let step = f64::from(MOTION_NORMAL) / 4.;
    support::tap(&mut rt, "backdrop-item-2");
    rt.frame(step);
    let moving = at(&rt, "backdrop-item-2/indicator");
    let progress = (moving[0] - original[0]) / (end[0] - original[0]);
    assert!(
        (progress - EASE_OUT.eval(0.25)).abs() < 0.001,
        "progress {progress}"
    );
    assert_eq!(at(&rt, "theme-item-0/indicator"), other);
    assert_eq!(at(&rt, "backdrop-item-2/label"), label);
    support::assert_frame(&rt, 28.);

    support::tap(&mut rt, "backdrop-item-0");
    rt.frame(step);
    let returning = at(&rt, "backdrop-item-0/indicator");
    assert!((original[0]..moving[0]).contains(&returning[0]));
    rt.frame(f64::from(MOTION_NORMAL));
    assert_eq!(at(&rt, "backdrop-item-0/indicator"), original);
    assert_eq!(at(&rt, "theme-item-0/indicator"), other);
}

#[test]
fn theme_colors_follow_the_inkstone_curve_and_retarget_from_the_visible_color() {
    let mut rt = mount((1024., 768.), false);
    let artwork = rt.presented("artwork").unwrap();
    let page = |s: &Studio| s.theme(s.dark.unwrap_or(false)).page;
    let light = page(&rt.state);
    let dark = codeui_rune::Theme::dark().page;
    let duration = f64::from(MOTION_NORMAL);
    support::tap(&mut rt, "mode");
    // Process the click at time zero. Runtime timestamps queued input at the
    // requested frame, then polls timers against that same logical clock.
    rt.frame(0.);
    assert_eq!(page(&rt.state), light);
    rt.frame(duration / 4.);
    let during = page(&rt.state);
    assert_eq!(during, light.mix_premul(dark, EASE_OUT.eval(0.25)));
    assert_eq!(artwork, rt.presented("artwork").unwrap());
    support::tap(&mut rt, "mode");
    rt.frame(0.);
    assert_eq!(page(&rt.state), during);
    rt.frame(duration);
    assert_eq!(page(&rt.state), light);
    assert!(rt.state.fade.is_none());
    assert_eq!(rt.next_wake(), None);
    assert!(!rt.animating());
}

#[test]
fn keyboard_changes_theme_instantly_even_during_a_pointer_transition() {
    let mut rt = mount((1024., 768.), false);
    support::tap(&mut rt, "theme-item-1");
    rt.frame(f64::from(MOTION_NORMAL) / 4.);
    assert_eq!(rt.state.palette, 1);
    assert!(rt.state.fade.is_some());
    rt.update(|_, tx| tx.focus("theme-item-1", true));
    rt.frame(0.);
    press(&mut rt, Key::Right);
    assert_eq!(rt.state.palette, 2);
    assert!(rt.state.fade.is_none());
    rt.update(|_, tx| tx.focus("mode", true));
    rt.frame(0.);
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(rt.state.dark, Some(true));
    assert!(rt.state.fade.is_none());
}

#[test]
fn tooltip_pops_after_the_delay_but_reopens_immediately() {
    let mut rt = mount((1024., 768.), false);
    let (x, y) = rt.find("more").unwrap();
    let key = "snippet-hint-tooltip";
    rt.pointer_move(x, y);
    rt.frame(0.);
    let due = rt.state.actions_hint.next_due().unwrap();
    assert!(rt.presented(key).is_none());
    let step = f64::from(MOTION_NORMAL) / 4.;
    rt.frame(due - rt.clock() - step);
    assert!(rt.presented(key).is_none());
    rt.frame(step);
    let opacity = rt.presented(key).unwrap().1;
    assert!(
        (opacity - EASE_OUT.eval(0.25)).abs() < 0.001,
        "opacity {opacity}"
    );
    rt.frame(f64::from(MOTION_NORMAL));
    rt.pointer_move(0., 0.);
    rt.frame(0.);
    rt.frame(f64::from(MOTION_NORMAL));
    assert!(rt.presented(key).is_none());
    rt.pointer_move(x, y);
    rt.frame(0.);
    assert_eq!(rt.presented(key).unwrap().1, 1.);
}

#[test]
fn touch_density_skips_hover_hints_and_preserves_keyboard_descriptions() {
    let mut rt = mount((390., 844.), false);
    let (x, y) = rt.find("more").unwrap();
    rt.pointer_move(x, y);
    rt.frame(0.);
    assert!(rt.state.actions_hint.next_due().is_none());
    rt.frame(1.);
    assert!(!rt.state.actions_hint.is_open());
    for key in ["open-commands", "copy", "more"] {
        press(&mut rt, Key::Tab);
        assert_eq!(focused(&rt).as_deref(), Some(key));
    }
    assert_eq!(rt.presented("snippet-hint-tooltip").unwrap().1, 1.);
    support::assert_frame(&rt, 40.);
}

#[test]
fn desktop_and_narrow_popups_scale_from_the_resolved_edge_without_shrinking_touch_targets() {
    for size in [(1180., 760.), (390., 844.), (360., 480.)] {
        let touch = size.0 <= BREAKPOINT_MD;
        for (trigger, key, item, pivot_x, gutter) in [
            (
                "sample-trigger",
                "sample-content",
                "sample-option-editor.rs",
                0.5,
                8.,
            ),
            (
                "more",
                "snippet-content",
                "snippet-content-item-code",
                1.,
                6.,
            ),
        ] {
            let mut rt = mount(size, false);
            let anchor = rt.presented(trigger).unwrap().0;
            let (x, y) = rt.find(trigger).unwrap();
            rt.pointer_move(x, y);
            rt.frame(0.25);
            rt.pointer_down(x, y);
            rt.frame(0.05);
            rt.pointer_up(x, y);
            rt.frame(0.016);
            let (frame, alpha) = rt.presented(key).unwrap();
            let progress = EASE_OUT.eval(0.016 / MOTION_NORMAL);
            assert!((alpha - progress).abs() < 0.001);
            if touch {
                assert!(rt.presented(item).unwrap().0[3] >= 40.);
            }
            support::assert_frame(&rt, if touch { 40. } else { 28. });
            rt.frame(f64::from(MOTION_NORMAL));
            let (end, alpha) = rt.presented(key).unwrap();
            assert_eq!(alpha, 1.);
            let above = end[1] < anchor[1];
            assert_eq!(above, size.1 == 480.);
            let edge = if above {
                anchor[1] - gutter
            } else {
                anchor[1] + anchor[3] + gutter
            };
            let scale = 0.96 + 0.04 * progress;
            assert!((frame[2] - end[2] * scale).abs() < 0.03);
            assert!((frame[3] - end[3] * scale).abs() < 0.03);
            assert!(
                (frame[0] + frame[2] * pivot_x - (anchor[0] + anchor[2] * pivot_x)).abs() < 0.03
            );
            assert!((frame[1] + if above { frame[3] } else { 0. } - edge).abs() < 0.03);
            assert_eq!(rt.presented(trigger).unwrap().0, anchor);
        }
    }
}
