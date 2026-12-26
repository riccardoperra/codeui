# Interaction and accessibility

Use stable keys for focus, overlay anchors and selection. Label the control in the same language as the surrounding content. The app owns values, callbacks and side effects. Rune owns input routing, the accessibility tree and the operating system bridges.

## Keyboard and focus

- Use Tab and Shift+Tab to enter and leave groups. Respect the user's platform setting for which controls take Tab focus. Keep focus rings visible. Give icon buttons a name even if a tooltip repeats it.
- Tabs, segmented controls, radio groups and listboxes use arrow keys and skip disabled items. Arrow keys move the highlighted choice in a picker. Return commits it. The [collections guide](collections.md) distinguishes selection from focus.
- Each accordion header remains a button. Up, Down, Home and End move among enabled headers. Return and Space toggle the focused section. Collapsed content leaves the focus order.
- Use Left and Right for the menubar and Up or Down to open a menu. Right-click or press Shift+F10 on the context trigger. If an action is important, provide a visible way to reach it too.
- A resizable divider responds to arrows on its axis. Assistive increment and decrement actions resize by the same step. Page Up and Page Down resize by ten steps. Home and End move to the configured limits. Return collapses the primary pane or restores its size. Supply a label identifying that pane.
- Use a descriptive value for a meter or tracker. Include the date and result in each tracker label. Arrows, Home and End inspect results. Escape returns to the summary.
- See [fields](fields.md) for IME, validation, calendar navigation and file selection, and [colors](colors.md) for the controls' channel and rating shortcuts.

## Overlays

Create an overlay list every frame and pass it to `root` after building the view. Provide a close action and a return key. If multiple buttons open one dialog, remember which one the user activated. Use a distinct key for each live popup.

```rust
use codeui_rune::{Theme, root, rune::El};

#[derive(Default)]
struct Editor {
    confirm: bool,
}

fn view(s: &Editor, t: &Theme) -> El {
    let mut overlays = Vec::new();
    let trigger = t.button("discard", "Discard changes")
        .on_press(|s: &mut Editor| s.confirm = true)
        .build();
    let cancel = t.button("cancel", "Keep editing")
        .on_press(|s: &mut Editor| s.confirm = false)
        .build()
        .autofocus();
    let body = t.group()
        .child(t.heading("Discard changes?"))
        .child(cancel)
        .child(t.button("confirm", "Discard")
            .destructive()
            .on_press(|s: &mut Editor| *s = Editor::default())
            .build());
    t.alert_dialog("confirmation", "Discard changes?", body)
        .open(s.confirm)
        .focus_return("discard")
        .on_close(|s: &mut Editor| s.confirm = false)
        .build(&mut overlays);
    root(t.island().child(trigger), overlays)
}
```

Alert dialogs ignore outside presses. Escape cancels the top layer. Give the least destructive action initial focus. For a drawer or sheet, keep Rune's `DrawerState` or `SheetState` in the app. A sheet's handle supports Up, Down, Home, End and Return for changing height. Pass `SheetMetrics` with the window size, safe area and keyboard inset. Provide a visible dismiss button for users who cannot drag.

## Hover, focus and time

A tooltip describes a trigger. Put essential actions on the trigger or in a reachable panel. Use `Hint::tooltip()` or `Hint::hover_card()` for focus, hover delay, pointer travel and Escape. Touch density skips hover opening. Keyboard focus can still show the content.

Call every time-based controller from `AppSpec::poll`. They schedule their own wake-ups on the runtime clock. Evaluate both controllers on every poll so a change in one cannot starve the other.

```rust
use codeui_rune::{
    Theme, feedback::Toaster, panels::Hint, root,
    rune::{El, Tx},
};

struct App {
    hint: Hint,
    notices: Toaster,
}

impl App {
    fn poll(&mut self, _: f64, tx: &mut Tx) -> bool {
        self.hint.poll(tx) | self.notices.poll(tx)
    }

    fn view(&self, t: &Theme, width: f32) -> El {
        let mut overlays = Vec::new();
        let show = t.button("example", "Show notification")
            .on_press(|s: &mut App, tx: &mut Tx| {
                s.notices.show("sample", "Example notification", Some(5.), tx);
            })
            .build();
        let trigger = self.hint.bind_tooltip(
            t.tooltip("tip", "Show for five seconds", show),
            t.density, |s: &mut App| &mut s.hint, &mut overlays,
        );
        t.toaster("notices", "Notifications", width, &self.notices,
            |s: &mut App| &mut s.notices, &mut overlays);
        root(t.island().child(trigger), overlays)
    }
}
```

Use a stable notice ID to update a message. The stack pauses on hover or focus. Give important results a persistent place in the UI. Use `Tone::Danger` or `Tone::Caution` for urgent alerts, and the polite status role for routine updates. Mark a loading region busy and give its spinner a name. Skeletons are decorative.

## Verify the app

Run the [catalog](../examples/catalog/main.rs) with the keyboard, change the window size and check both appearances. Confirm that focus returns after each dismissal and that reduced motion removes travel. The [runtime suite](../tests/runtime/main.rs) tests the semantic tree, target sizes, clipping, event handlers and timing. When releasing an app, also test the platform's screen reader, input method and system panels on the actual operating systems you support.
