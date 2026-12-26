use super::mount;
use crate::{
    inspect::{a11y, has_state, rect},
    support::{assert_frame, focused, press},
};
use codeui_rune::{
    Density, Theme,
    headless::{ComboboxOption, RadioItem, SegmentedItem},
    root,
    rune::{Key, Orientation, col, el, text},
};

#[test]
fn radio_list_has_one_tab_stop_and_skips_disabled_radios_in_both_directions() {
    let mut rt = mount("left".to_owned(), |id, _| {
        let t = Theme::dark();
        let radio = t
            .radio_list("side", "Alignment")
            .selected_id(Some(id))
            .item(RadioItem::new("left", "Left"))
            .item(RadioItem::new("center", "Center").disabled(true))
            .item(RadioItem::new("right", "Right").description("End"))
            .on_select(|s: &mut String, _, id| *s = id.into())
            .build();
        root(
            col()
                .padding(16.)
                .child(radio)
                .child(t.button("next", "Next").build()),
            [],
        )
    });
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("side-item-left"));
    press(&mut rt, Key::Right);
    assert_eq!(rt.state, "right");
    assert_eq!(focused(&rt).as_deref(), Some("side-item-right"));
    assert!(has_state(&a11y(&rt, "side-item-right"), "checked"));
    press(&mut rt, Key::Home);
    assert_eq!(rt.state, "left");
    press(&mut rt, Key::Up);
    assert_eq!(rt.state, "right");
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("next"));
    rt.click("side-item-center");
    assert_eq!(rt.state, "right");
    assert_frame(&rt, 28.);
}

#[test]
fn cards_support_custom_previews_disabled_choices_and_manual_activation() {
    let mut rt = mount("compact".to_owned(), |id, _| {
        let t = Theme::light().with_density(Density::Touch);
        let cards = t
            .option_card_group("layout", "Layout")
            .item(RadioItem::new("compact", "Compact"))
            .item(RadioItem::new("wide", "Wide").disabled(true))
            .item(RadioItem::new("full", "Full").description("More space"))
            .selected_id(Some(id))
            .no_focus_follows()
            .render_item(move |item| {
                let preview = el().size(32., 16.).radius(4.).fill(t.muted);
                let badge = (item.id == "full").then(|| text("New"));
                t.option_card(item, Some(preview), badge)
                    .key(format!("card-{}", item.id))
            })
            .on_select(|s: &mut String, _, id| *s = id.into())
            .build();
        root(col().padding(16.).child(cards), [])
    });
    let before = rect(&rt, "card-full");
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Right);
    assert_eq!(focused(&rt).as_deref(), Some("card-full"));
    assert_eq!(rt.state, "compact");
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state, "full");
    assert_eq!(rect(&rt, "card-full"), before);
    assert!(has_state(&a11y(&rt, "card-full"), "checked"));
    rt.click("card-wide");
    assert_eq!(rt.state, "full");
    rt.click("card-compact");
    rt.frame(0.);
    assert_eq!(rt.state, "compact");
    assert_frame(&rt, 40.);
}

#[test]
fn checkbox_group_preserves_other_values_and_independent_tab_stops() {
    let mut rt = mount(vec!["read".to_owned()], |selected, _| {
        let group = Theme::light()
            .with_density(Density::Touch)
            .checkbox_group("access", "Access")
            .selected(selected)
            .options([
                ComboboxOption::new("read", "Read").detail("View only"),
                ComboboxOption::new("write", "Write").disabled(true),
                ComboboxOption::new("share", "Share"),
            ])
            .orientation(Orientation::Horizontal)
            .on_toggle(|values: &mut Vec<String>, id, checked, _| {
                if checked {
                    values.push(id.into());
                } else {
                    values.retain(|v| v != id);
                }
            })
            .build();
        root(col().padding(16.).child(group), [])
    });
    assert_eq!(a11y(&rt, "access")["name"], "Access");
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("access-item-read"));
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("access-item-share"));
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(rt.state, ["read", "share"]);
    assert!(has_state(&a11y(&rt, "access-item-share"), "checked"));
    rt.click("access-item-write");
    rt.click("access-item-read");
    rt.frame(0.);
    assert_eq!(rt.state, ["share"]);
    assert_frame(&rt, 40.);
}

#[test]
fn toggle_button_reports_pressed_and_skips_the_disabled_button() {
    let mut rt = mount(false, |pressed, _| {
        let theme = Theme::dark();
        let disabled = theme
            .toggle_button("locked", "Locked", true)
            .disabled(true)
            .on_toggle(|s: &mut bool| *s = !*s)
            .build();
        let active = theme
            .toggle_button("pin", "Pin", *pressed)
            .on_toggle(|s: &mut bool| *s = !*s)
            .build();
        root(col().padding(16.).gap(8.).child(disabled).child(active), [])
    });
    press(&mut rt, Key::Tab);
    assert_eq!(focused(&rt).as_deref(), Some("pin"));
    press(&mut rt, Key::Enter);
    assert!(rt.state);
    assert!(has_state(&a11y(&rt, "pin"), "checked"));
    rt.click("locked");
    assert!(rt.state);
    rt.click("pin");
    rt.frame(0.);
    assert!(!rt.state);
    assert_frame(&rt, 28.);
}

#[test]
fn toggle_group_moves_focus_independently_of_multiple_pressed_values() {
    let mut rt =
        mount([true, false, false], |selected, _| {
            let group =
                Theme::dark()
                    .toggle_group("style", "Style")
                    .items(["Bold", "Italic", "Underline"].into_iter().enumerate().map(
                        |(i, label)| {
                            SegmentedItem::new(label, label)
                                .disabled(i == 1)
                                .selected(selected[i])
                        },
                    ))
                    .on_select(|s: &mut [bool; 3], index, _| s[index] = !s[index])
                    .build();
            root(col().padding(16.).child(group), [])
        });
    press(&mut rt, Key::Tab);
    press(&mut rt, Key::Right);
    assert_eq!(focused(&rt).as_deref(), Some("style-item-Underline"));
    assert_eq!(rt.state, [true, false, false]);
    press(&mut rt, Key::Text(" ".into()));
    assert_eq!(rt.state, [true, false, true]);
    for label in ["Bold", "Underline"] {
        assert!(has_state(
            &a11y(&rt, &format!("style-item-{label}")),
            "checked"
        ));
    }
    press(&mut rt, Key::Home);
    press(&mut rt, Key::Enter);
    assert_eq!(rt.state, [false, false, true]);
    assert_frame(&rt, 28.);
}
