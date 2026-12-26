use super::{SAMPLES, Studio};
use codeui_rune::{
    Theme,
    headless::{MenuItem, Placement},
    menu_config,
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

    pub(super) fn actions(&self, theme: &Theme, overlays: &mut Vec<El>) -> El {
        let trigger = theme
            .icon_button("more", LABEL, &MORE)
            .on_press(|s: &mut Studio| {
                s.actions_hint.reset();
                s.actions_open = !s.actions_open;
            })
            .build();
        let menu = menu_config("snippet")
            .label(LABEL)
            .open(self.actions_open)
            .placement(Placement::BottomEnd)
            .items(ITEMS.map(|(id, label)| MenuItem::new(id, label)))
            .on_choose_tx(|s: &mut Studio, _, id, tx| s.run_action(id, tx))
            .on_close(|s: &mut Studio| s.actions_open = false);
        let menu = theme.menu(menu, trigger, overlays);
        let hint = theme.tooltip("snippet-hint", LABEL, menu);
        if self.actions_open || self.commands.is_open() {
            hint.build(overlays)
        } else {
            self.actions_hint.bind_tooltip(
                hint,
                theme.density,
                |s: &mut Studio| &mut s.actions_hint,
                overlays,
            )
        }
    }
}
