use crate::Density;
use rune::{El, Tx};
use rune_headless::{HoverCard, Tooltip, TooltipEffect, TooltipEvent, TooltipState};

/// Connect Rune's delay and focus state to a tooltip or interactive preview.
/// Keep one instance per trigger, then call [`Hint::poll`] in the app poll hook.
pub struct Hint(TooltipState);

impl Hint {
    pub fn tooltip() -> Self {
        Self(TooltipState::tooltip())
    }
    pub fn hover_card() -> Self {
        Self(TooltipState::hover_card().open_on_focus(true))
    }
    pub fn is_open(&self) -> bool {
        self.0.is_open()
    }
    /// The next scheduled wake in Rune clock seconds, if any.
    pub fn next_due(&self) -> Option<f64> {
        self.0.next_due()
    }

    pub fn reset(&mut self) {
        self.0.reset();
    }

    fn step(&mut self, event: TooltipEvent, tx: &mut Tx) {
        for effect in self.0.step(event) {
            match effect {
                TooltipEffect::WakeAt(when) => tx.wake_at(when),
                TooltipEffect::Opened if matches!(event, TooltipEvent::Tick { .. }) => {
                    tx.animated()
                }
                TooltipEffect::Opened => tx.instant(),
                TooltipEffect::Closed if tx.by_keys() => tx.instant(),
                TooltipEffect::Closed => {}
            }
        }
    }

    pub fn poll(&mut self, tx: &mut Tx) -> bool {
        let now = tx.clock();
        if self.0.next_due().is_some_and(|due| now >= due) {
            self.step(TooltipEvent::Tick { now }, tx);
            true
        } else {
            false
        }
    }

    fn focus(&mut self, focus: bool, tx: &mut Tx) {
        if focus && !tx.focus_visible() {
            return;
        }
        let now = tx.clock();
        self.step(
            if focus {
                TooltipEvent::Focus { now }
            } else {
                TooltipEvent::Blur { now }
            },
            tx,
        );
    }
    fn hover(&mut self, over: bool, content: bool, density: Density, tx: &mut Tx) {
        if over && density == Density::Touch {
            return;
        }
        let now = tx.clock();
        self.step(
            match (over, content) {
                (true, false) => TooltipEvent::TriggerEnter { now },
                (false, false) => TooltipEvent::TriggerLeave { now },
                (true, true) => TooltipEvent::ContentEnter { now },
                (false, true) => TooltipEvent::ContentLeave { now },
            },
            tx,
        );
    }

    /// Wire a tooltip to focus, pointer, Escape and the presentation clock.
    pub fn bind_tooltip<S: 'static>(
        &self,
        tip: Tooltip,
        density: Density,
        access: fn(&mut S) -> &mut Self,
        overlays: &mut Vec<El>,
    ) -> El {
        tip.open(self.is_open())
            .on_trigger_hover(move |s: &mut S, over, tx| access(s).hover(over, false, density, tx))
            .on_content_hover(move |s: &mut S, over, tx| access(s).hover(over, true, density, tx))
            .on_trigger_focus(move |s: &mut S, focus, tx| access(s).focus(focus, tx))
            .on_escape(move |s: &mut S, tx| {
                access(s).step(TooltipEvent::Escape { now: tx.clock() }, tx)
            })
            .build(overlays)
    }
    /// Keep a keyboard-opened preview visible while focus is in its content.
    pub fn bind_hover_card<S: 'static>(
        &self,
        card: HoverCard,
        density: Density,
        access: fn(&mut S) -> &mut Self,
        overlays: &mut Vec<El>,
    ) -> El {
        card.open(self.is_open())
            .on_trigger_hover_tx(move |s: &mut S, over, tx| {
                access(s).hover(over, false, density, tx)
            })
            .on_hover_tx(move |s: &mut S, over, tx| access(s).hover(over, true, density, tx))
            .on_trigger_focus_tx(move |s: &mut S, focus, tx| access(s).focus(focus, tx))
            .on_escape(move |s: &mut S, tx| {
                access(s).step(TooltipEvent::Escape { now: tx.clock() }, tx)
            })
            .build(overlays)
    }
}
