//! Floating controls and modal examples.
use super::Catalog;
use codeui_rune::{
    Density, Theme,
    headless::{DrawerState, SheetMetrics, SheetState},
    icons,
    panels::Hint,
    rune::{El, Orientation, Tx, col, row},
    tokens::*,
};

pub(super) struct State {
    drawer: DrawerState,
    sheet: SheetState,
    dialog_trigger: Option<&'static str>,
    alert: bool,
    popover: bool,
    card: Hint,
    tip: Hint,
    notice: usize,
    muted: bool,
}

impl Default for State {
    fn default() -> Self {
        Self {
            drawer: DrawerState::default(),
            sheet: SheetState::default(),
            dialog_trigger: None,
            alert: false,
            popover: false,
            card: Hint::hover_card(),
            tip: Hint::tooltip(),
            notice: 0,
            muted: false,
        }
    }
}
impl State {
    pub(super) fn poll(&mut self, tx: &mut Tx) -> bool {
        self.card.poll(tx) | self.tip.poll(tx)
    }
}

fn floating(s: &State, t: &Theme, overlays: &mut Vec<El>) -> El {
    let muted = s.muted;
    let name = if muted {
        "Resume updates"
    } else {
        "Mute updates"
    };
    let update = t
        .button("mute", name)
        .on_press(|s: &mut Catalog| {
            s.surfaces.muted = !s.surfaces.muted;
            s.surfaces.popover = false;
        })
        .build()
        .autofocus();
    let trigger = t
        .button("preferences", "Notifications")
        .on_press(|s: &mut Catalog| s.surfaces.popover = !s.surfaces.popover)
        .build();
    let pop = t
        .popover(
            "activity",
            "Notifications",
            col()
                .gap(SPACE_3)
                .child(t.heading("Notifications"))
                .child(t.text(if muted {
                    "Updates are muted."
                } else {
                    "Updates are enabled."
                }))
                .child(update),
        )
        .trigger(trigger)
        .open(s.popover)
        .on_close(|s: &mut Catalog| s.surfaces.popover = false)
        .build(overlays);
    let tip = t.tooltip(
        "help",
        "Review permissions",
        t.icon_button("help-button", "Review permissions", &icons::INFO)
            .on_press(|s: &mut Catalog| {
                s.surfaces.tip.reset();
                s.surfaces.dialog_trigger = Some("help-button");
            })
            .build(),
    );
    let tip = s.tip.bind_tooltip(
        tip,
        t.density,
        |s: &mut Catalog| &mut s.surfaces.tip,
        overlays,
    );
    let card = t.hover_card(
        "author",
        "Author details",
        t.button("preview", "Ada Lovelace")
            .on_press(|s: &mut Catalog| {
                s.surfaces.card.reset();
                s.surfaces.dialog_trigger = Some("preview");
            })
            .build(),
        row()
            .gap(SPACE_3)
            .center_y()
            .child(
                t.avatar("Ada Lovelace")
                    .identifier("user-17")
                    .size(HEIGHT_MD)
                    .build(),
            )
            .child(
                col()
                    .gap(SPACE_1)
                    .child(t.heading("Ada Lovelace"))
                    .child(t.description("Project maintainer")),
            ),
    );
    let card = s.card.bind_hover_card(
        card,
        t.density,
        |s: &mut Catalog| &mut s.surfaces.card,
        overlays,
    );
    t.card()
        .label("Floating panels")
        .child(t.heading("Project access"))
        .child(row().center_y().gap(SPACE_2).child(card).child(tip))
        .child(
            t.description("Hover over a name or focus it to see the profile.")
                .wrap(),
        )
        .child(pop)
}
fn modals(s: &State, t: &Theme, size: (f32, f32), overlays: &mut Vec<El>) -> El {
    let done = t
        .button("access-done", "Done")
        .primary()
        .on_press(|s: &mut Catalog| s.surfaces.dialog_trigger = None)
        .build();
    t.dialog(
        "access-dialog",
        "Project permissions",
        col()
            .gap(SPACE_3)
            .child(t.heading("Project permissions"))
            .child(
                t.text("Ada can publish releases and approve changes.")
                    .wrap(),
            )
            .child(done.autofocus()),
    )
    .open(s.dialog_trigger.is_some())
    .focus_return(s.dialog_trigger.unwrap_or_default())
    .on_close(|s: &mut Catalog| s.surfaces.dialog_trigger = None)
    .build(overlays);
    let cancel = t
        .button("cancel", "Cancel")
        .on_press(|s: &mut Catalog| s.surfaces.alert = false)
        .build()
        .autofocus();
    let clear = t
        .button("clear", "Clear")
        .destructive()
        .on_press(|s: &mut Catalog, tx: &mut Tx| {
            s.surfaces.alert = false;
            s.toasts.clear(tx);
        })
        .build();
    let actions = if t.density == Density::Touch {
        col()
    } else {
        row().child(rune::spacer())
    };
    t.alert_dialog(
        "clear-alert",
        "Clear notifications?",
        col()
            .gap(SPACE_3)
            .child(t.heading("Clear notifications?"))
            .child(
                t.text("All notifications in this example will close.")
                    .wrap(),
            )
            .child(actions.gap(SPACE_2).child(cancel).child(clear)),
    )
    .open(s.alert)
    .focus_return("clear-notices")
    .on_close(|s: &mut Catalog| s.surfaces.alert = false)
    .build(overlays);
    let body = col()
        .gap(SPACE_3)
        .child(t.heading("Review activity"))
        .child(t.text("Ada approved the latest changes.").wrap())
        .child(
            t.button("close-drawer", "Done")
                .on_press(|s: &mut Catalog| drop(s.surfaces.drawer.close()))
                .build()
                .autofocus(),
        );
    t.drawer(
        "activity-drawer",
        "Review activity",
        size.0,
        &s.drawer,
        |s: &mut Catalog| &mut s.surfaces.drawer,
        body,
    )
    .focus_return("drawer")
    .build(overlays);
    let body = col()
        .gap(SPACE_3)
        .child(t.heading("Change summary"))
        .child(t.text("Three files changed in the last revision.").wrap())
        .child(
            t.button("close-sheet", "Done")
                .on_press(|s: &mut Catalog| drop(s.surfaces.sheet.close()))
                .build(),
        );
    t.sheet(
        "summary-sheet",
        "Change summary",
        SheetMetrics::new(size, [0.; 4], 0.),
        &s.sheet,
        |s: &mut Catalog| &mut s.surfaces.sheet,
        body,
    )
    .focus_return("sheet")
    .build(overlays);
    t.card()
        .label("Modal panels")
        .child(t.heading("Review"))
        .child(
            row()
                .gap(SPACE_2)
                .child(
                    t.button("drawer", "Open drawer")
                        .on_press(|s: &mut Catalog| drop(s.surfaces.drawer.open()))
                        .build(),
                )
                .child(
                    t.button("sheet", "Open sheet")
                        .on_press(|s: &mut Catalog| drop(s.surfaces.sheet.open()))
                        .build(),
                ),
        )
        .child(
            t.description("Drag the handle to dismiss a panel or press Escape.")
                .wrap(),
        )
}
pub(super) fn view(s: &Catalog, t: &Theme, size: (f32, f32), overlays: &mut Vec<El>) -> El {
    let push = t
        .button("notify", "Add notification")
        .on_press(|s: &mut Catalog, tx: &mut Tx| {
            s.surfaces.notice += 1;
            let n = s.surfaces.notice;
            s.toasts.show(
                format!("notice-{n}"),
                format!("Revision {n} saved"),
                Some(6.),
                tx,
            );
        })
        .build();
    let clear = t
        .button("clear-notices", "Clear all")
        .on_press(|s: &mut Catalog| s.surfaces.alert = true)
        .build();
    col()
        .gap(SPACE_4)
        .child(floating(&s.surfaces, t, overlays))
        .child(modals(&s.surfaces, t, size, overlays))
        .child(
            t.card()
                .label("Notification stack")
                .child(t.heading("Notifications"))
                .child(
                    t.description(
                        "Add several notices, then hover or focus the stack to pause it.",
                    )
                    .wrap(),
                )
                .child(t.separator(Orientation::Horizontal, true))
                .child(row().gap(SPACE_2).child(push).child(clear)),
        )
}
