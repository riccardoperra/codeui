use crate::support::{assert_frame, press};
use codeui_rune::{
    Density, Scheme, Theme,
    collections::{Combobox, VirtualizedListboxState},
    headless::{
        ComboboxOption, ComboboxState, ListboxItem, RadioItem, SegmentedItem, TableColumnSpec,
        TableState,
    },
    root,
    rune::{Cx, El, Env, Key, Runtime, col},
};

struct Showcase {
    theme: Theme,
    combo: ComboboxState,
    list: VirtualizedListboxState,
    table: TableState,
}

fn view(s: &Showcase, _: &mut Cx<Showcase>) -> El {
    let t = s.theme;
    let mut overlays = Vec::new();
    let options = ["North", "South"].map(|id| ComboboxOption::new(id, id));
    let field = t.combobox(
        Combobox::new(
            "place",
            "Place",
            &s.combo,
            options.clone(),
            |s: &mut Showcase| &mut s.combo,
        ),
        &mut overlays,
    );
    let list = t
        .virtualized_listbox(
            "list",
            "Location",
            &s.list,
            options.clone(),
            |s: &mut Showcase| &mut s.list,
        )
        .build();
    let checks = t
        .checkbox_group("checks", "Visible")
        .options(options)
        .build();
    let card = t
        .option_card_group("cards", "Format")
        .items(["Plain", "Wide", "Tall"].map(|id| RadioItem::new(id, id)))
        .build();
    let style = t
        .toggle_group("style", "Style")
        .items(["Bold", "Italic"].map(|id| SegmentedItem::new(id, id)))
        .build();
    let radio = t
        .radio_list("sort", "Sort")
        .items(["Up", "Down"].map(|id| RadioItem::new(id, id)))
        .build();
    let choices = t
        .listbox("type", "Type")
        .item(ListboxItem::new("file", "File"))
        .build();
    let grid = t
        .table("files", "Files", 2)
        .columns([
            TableColumnSpec::new("name", "Name"),
            TableColumnSpec::new("size", "Size"),
        ])
        .cells(&s.table, |_: &Showcase, i, key| format!("{i} {key}"));
    let button = t.toggle_button("pin", "Pin", true).build();
    root(
        col().padding(16.).gap(8.).children([
            field, list, checks, radio, card, style, choices, button, grid,
        ]),
        overlays,
    )
}

#[test]
fn collections_fit_inkstone_viewports_and_respect_touch_targets() {
    for dark in [false, true] {
        for (size, density) in [
            ((1440., 900.), Density::Comfortable),
            ((1024., 768.), Density::Compact),
            ((390., 844.), Density::Touch),
        ] {
            let scheme = if dark {
                Scheme::InkstoneDark
            } else {
                Scheme::InkstoneLight
            };
            let state = Showcase {
                theme: Theme::new(scheme).with_density(density),
                list: VirtualizedListboxState::default(),
                combo: ComboboxState::default(),
                table: TableState::default(),
            };
            let mut rt = Runtime::new(state, view, size, Env::new(dark, 1.));
            rt.enable_key_warnings();
            rt.frame(0.);
            let target = if density == Density::Touch { 40. } else { 28. };
            assert_frame(&rt, target);
            press(&mut rt, Key::Tab);
            press(&mut rt, Key::Down);
            assert!(rt.state.combo.is_open());
            assert_frame(&rt, target);
        }
    }
}
