use super::{SAMPLES, Studio};
use codeui_rune::{
    Density, Theme,
    headless::{Menu, MenuItem, Placement, TooltipEffect, TooltipEvent},
    rune::{El, Icon, Tx},
};

const LABEL: &str = "Snippet actions";
static MORE: Icon = Icon {
    name: "more",
    view: 16.,
    body: r#"<path d="M3 8h.1M8 8h.1M13 8h.1" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>"#,
};
pub(super) const ITEMS: [(&str, &str); 3] = [
    ("code", "Copy code"),
    ("filename", "Edit file name"),
    ("reset", "Reset artwork"),
];

impl Studio {
    pub(super) fn run_action(&mut self, id: &str, tx: &mut Tx) {
        self.actions_open = false;
        match id {
            "code" => tx.copy(SAMPLES[self.sample].code),
            "filename" => tx.focus("filename", true),
            "reset" => {
                self.lines = true;
                self.header = true;
                self.padding = 48.;
                self.backdrop = 0;
            }
            _ => (),
        }
    }

    fn hint(&mut self, event: TooltipEvent, tx: &mut Tx) {
        for effect in self.actions_hint.step(event) {
            match effect {
                TooltipEffect::WakeAt(when) => tx.wake_at(when),
                // Only the first delayed hover pops. A repeat within Rune's
                // skip-delay window and a keyboard focus both open immediately.
                TooltipEffect::Opened if matches!(event, TooltipEvent::Tick { .. }) => {
                    tx.animated()
                }
                TooltipEffect::Opened => tx.instant(),
                TooltipEffect::Closed if tx.by_keys() => tx.instant(),
                TooltipEffect::Closed => {}
            }
        }
    }

    pub(super) fn update_hint(&mut self, tx: &mut Tx) -> bool {
        let now = tx.clock();
        if self.actions_hint.next_due().is_some_and(|due| now >= due) {
            self.hint(TooltipEvent::Tick { now }, tx);
            return true;
        }
        false
    }

    pub(super) fn actions(&self, theme: &Theme, overlays: &mut Vec<El>) -> El {
        let trigger = theme
            .icon_button("more", LABEL, &MORE)
            .on_press(|s: &mut Studio| {
                s.actions_hint.reset();
                s.actions_open = !s.actions_open;
            })
            .build();
        let menu = Menu::new("snippet")
            .label(LABEL)
            .open(self.actions_open)
            .placement(Placement::BottomEnd)
            .items(ITEMS.map(|(id, label)| MenuItem::new(id, label)))
            .on_choose_tx(|s: &mut Studio, _, id, tx| s.run_action(id, tx))
            .on_close(|s: &mut Studio| s.actions_open = false);
        let menu = theme.menu(menu, trigger, overlays);
        let hover = theme.density != Density::Touch;
        theme
            .tooltip("snippet-hint", LABEL, menu)
            .open(self.actions_hint.is_open() && !self.actions_open && !self.commands.is_open())
            .on_trigger_hover(move |s: &mut Studio, over, tx| {
                if over && !hover {
                    return;
                }
                let now = tx.clock();
                s.hint(
                    if over {
                        TooltipEvent::TriggerEnter { now }
                    } else {
                        TooltipEvent::TriggerLeave { now }
                    },
                    tx,
                );
            })
            .on_trigger_focus(|s: &mut Studio, focus, tx| {
                if focus && !tx.focus_visible() {
                    return;
                }
                let now = tx.clock();
                s.hint(
                    if focus {
                        TooltipEvent::Focus { now }
                    } else {
                        TooltipEvent::Blur { now }
                    },
                    tx,
                );
            })
            .on_escape(|s: &mut Studio, tx| s.hint(TooltipEvent::Escape { now: tx.clock() }, tx))
            .build(overlays)
    }
}
