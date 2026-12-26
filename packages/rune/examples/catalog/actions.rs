//! The same local actions are available from a dropdown or a command palette.
use super::Catalog;
use codeui_rune::{
    Theme,
    collections::Combobox,
    headless::{ComboboxEvent, ComboboxOption, ComboboxState, MenuItem, SelectOption, SelectState},
    menu_config,
    rune::{El, Tx, col, row},
    tokens::*,
};

const MODES: [(&str, &str, &str); 3] = [
    (
        "all",
        "All activity",
        "Receive updates from every selected channel.",
    ),
    (
        "mentions",
        "Mentions only",
        "Only messages that mention you will appear.",
    ),
    ("mute", "Mute", "Notifications are paused."),
];
const CHANNELS: [&str; 4] = ["Builds", "Deployments", "Reviews", "Releases"];

pub(super) struct State {
    mode: usize,
    menu: bool,
    commands: ComboboxState,
    selected: Vec<String>,
    select: SelectState,
    query: ComboboxState,
}

impl Default for State {
    fn default() -> Self {
        Self {
            mode: 1,
            menu: false,
            commands: ComboboxState::default(),
            selected: vec!["Builds".into(), "Reviews".into()],
            select: SelectState::default(),
            query: ComboboxState::default(),
        }
    }
}

fn toggle(s: &mut Catalog, id: &str, _: &mut Tx) {
    let ids = &mut s.actions.selected;
    if let Some(i) = ids.iter().position(|v| v == id) {
        ids.remove(i);
    } else {
        ids.push(id.into());
    }
}

fn modes(s: &State, t: &Theme, overlays: &mut Vec<El>) -> El {
    let button = t
        .button("mode-trigger", "Change mode")
        .on_press(|s: &mut Catalog| s.actions.menu = !s.actions.menu)
        .build();
    let menu = menu_config("modes")
        .label("Notification mode")
        .open(s.menu)
        .items(MODES.map(|(id, name, _)| MenuItem::new(id, name)))
        .on_choose(|s: &mut Catalog, i, _| {
            s.actions.mode = i;
            s.actions.menu = false;
        })
        .on_close(|s: &mut Catalog| s.actions.menu = false);
    let list = t.menu(menu, button, overlays);
    let search = t
        .button("find-mode", "Find a mode")
        .on_press(|s: &mut Catalog| {
            s.actions
                .commands
                .step(ComboboxEvent::Toggle { current: None });
        })
        .build();
    t.command_menu(
        "mode-palette",
        "Find a mode",
        &s.commands,
        MODES.map(|(id, name, _)| ComboboxOption::new(id, name)),
        |s: &mut Catalog| &mut s.actions.commands,
        |s, id, _| {
            if let Some(index) = MODES.iter().position(|m| m.0 == id) {
                s.actions.mode = index;
            }
        },
    )
    .focus_return("find-mode")
    .build(overlays);
    let (_, mode, description) = MODES[s.mode];
    t.island()
        .key("notification-mode")
        .role("region")
        .label("Notification mode")
        .child(t.heading("Notification mode"))
        .child(
            col()
                .gap(SPACE_1)
                .child(t.text(mode).role("status"))
                .child(t.description(description).wrap()),
        )
        .child(row().gap(SPACE_2).child(list).child(search))
}

pub(super) fn view(s: &Catalog, t: &Theme, overlays: &mut Vec<El>) -> El {
    let s = &s.actions;
    let select = t
        .multi_select("channels", "Notification channels")
        .placeholder("Choose channels")
        .options(CHANNELS.map(|name| SelectOption::new(name, name)))
        .selected(&s.selected)
        .build(
            &s.select,
            |s: &mut Catalog| &mut s.actions.select,
            toggle,
            overlays,
        );
    let options = Combobox::new(
        "channel-search",
        "Search channels",
        &s.query,
        CHANNELS.map(|name| ComboboxOption::new(name, name)),
        |s: &mut Catalog| &mut s.actions.query,
    )
    .placeholder("Search channels")
    .selected(&s.selected)
    .on_choose(toggle);
    let picker = t.dropdown_picker(options, overlays);
    col().gap(SPACE_4).child(modes(s, t, overlays)).child(
        t.card()
            .label("Channels")
            .child(t.heading("Channels"))
            .child(
                t.description("Both controls edit the same selection.")
                    .wrap(),
            )
            .child(select)
            .child(t.text("Filter by channel name"))
            .child(picker)
            .child(
                t.description("Press Return to toggle each choice and Escape to finish.")
                    .wrap(),
            ),
    )
}
