use super::Studio;
use codeui_rune::{
    Scheme, Theme,
    rune::Tx,
    tokens::{EASE_OUT, MOTION_NORMAL},
};
use std::time::Duration;

pub(super) const PALETTES: [(&str, Scheme, Scheme); 3] = [
    ("Inkstone", Scheme::InkstoneLight, Scheme::InkstoneDark),
    ("Iris", Scheme::IrisLight, Scheme::IrisDark),
    ("Opal", Scheme::OpalLight, Scheme::OpalDark),
];

// Rune's built-in colour motion accepts only a spring. Sample the same Inkstone
// curve as the selection indicator, leaving control geometry and artwork alone.
pub(super) struct ThemeFade {
    from: Theme,
    started: f64,
    amount: f32,
}

impl Studio {
    pub(super) fn theme(&self, dark: bool) -> Theme {
        let (_, day, night) = PALETTES[self.palette];
        let target = Theme::new(if dark { night } else { day });
        match &self.fade {
            Some(fade) => fade.from.mix_colors(&target, fade.amount),
            None => target,
        }
    }

    pub(super) fn toggle_dark(&mut self, dark: bool, tx: &mut Tx) {
        self.begin_fade(dark, tx);
        self.dark = Some(!dark);
    }

    pub(super) fn set_palette(&mut self, index: usize, dark: bool, tx: &mut Tx) {
        if index != self.palette {
            self.begin_fade(dark, tx);
            self.palette = index;
        }
    }

    fn begin_fade(&mut self, dark: bool, tx: &mut Tx) {
        self.fade = (!tx.by_keys()).then(|| {
            tx.wake_after(Duration::ZERO);
            ThemeFade {
                from: self.theme(dark),
                started: tx.clock(),
                amount: 0.,
            }
        });
    }

    pub(super) fn poll_theme(&mut self, tx: &mut Tx) -> bool {
        let Some(fade) = &mut self.fade else {
            return false;
        };
        let progress = (tx.clock() - fade.started) as f32 / MOTION_NORMAL;
        if progress >= 1. {
            self.fade = None;
        } else {
            fade.amount = EASE_OUT.eval(progress);
            tx.wake_after(Duration::ZERO);
        }
        true
    }
}
