use super::{BACKDROPS, PALETTES, SAMPLES, Studio, actions};
use codeui_rune::{
    Theme,
    headless::{ComboboxEvent, ComboboxOption},
    rune::{El, KeyEvent, Tx},
};

impl Studio {
    pub(super) fn toggle_commands(&mut self) {
        self.actions_open = false;
        self.actions_hint.reset();
        self.picker.close();
        self.commands.step(ComboboxEvent::Toggle { current: None });
    }

    pub(super) fn command_menu(&self, t: &Theme, dark: bool, overlays: &mut Vec<El>) {
        if !self.commands.is_open() {
            return;
        }
        let mut options = vec![
            ComboboxOption::new("copy", "Copy image").disabled(self.copy.busy()),
            ComboboxOption::new("lines", "Toggle line numbers"),
            ComboboxOption::new("header", "Toggle window header"),
            ComboboxOption::new("dark", "Toggle dark mode"),
            ComboboxOption::new("system", "Use system appearance").disabled(self.dark.is_none()),
            ComboboxOption::new("padding", "Adjust padding"),
        ];
        options.extend(actions::ITEMS.map(|(id, label)| ComboboxOption::new(id, label)));
        options.extend(
            SAMPLES
                .iter()
                .map(|sample| ComboboxOption::new(sample.filename, sample.name).detail("Sample")),
        );
        options.extend(BACKDROPS.map(|name| ComboboxOption::new(name, name).detail("Backdrop")));
        options
            .extend(PALETTES.map(|(name, ..)| ComboboxOption::new(name, name).detail("Interface")));
        t.command_menu(
            "commands",
            "Search commands",
            &self.commands,
            options,
            |s: &mut Studio| &mut s.commands,
            move |s, id, tx| match id {
                "copy" => s.copy_image(tx),
                "lines" => s.lines = !s.lines,
                "header" => s.header = !s.header,
                "dark" => s.toggle_dark(dark, tx),
                "system" => {
                    s.fade = None;
                    s.dark = None;
                }
                "padding" => tx.focus(id, true),
                id => {
                    if let Some(i) = SAMPLES.iter().position(|sample| sample.filename == id) {
                        s.change_sample(i);
                    } else if let Some(i) = BACKDROPS.iter().position(|name| *name == id) {
                        s.backdrop = i;
                    } else if let Some(i) = PALETTES.iter().position(|(name, ..)| *name == id) {
                        s.set_palette(i, dark, tx);
                    } else {
                        s.run_action(id, tx);
                    }
                }
            },
        )
        .build(overlays);
    }
}

pub(super) fn shortcut(s: &mut Studio, key: &KeyEvent, tx: &mut Tx) -> bool {
    if !key.is_command('k') {
        return false;
    }
    if !tx.key_repeat() {
        tx.instant();
        s.toggle_commands();
    }
    true
}
