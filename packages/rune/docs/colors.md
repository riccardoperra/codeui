# Colors and ratings

Use Rune’s `Hsva` as the working color. Hue is in degrees. Saturation, brightness and alpha range from zero to one. Convert a code with `Hsva::from_hex` and use `value.to_color()` when painting. Keeping hue in state lets someone drag through gray or black and back without losing their chosen hue.

## A shared color editor

Keep one `ColorState` per edited color. Pass the snapshot and a function that finds the same state on input. The picker updates the state before notifying the app. Calling `set_value` from another control, Undo or a native sampler updates the displayed code.

```rust
use codeui_rune::{
    Theme, root,
    colors::{ColorChannel, ColorOutcome, ColorState, Hsva},
    rune::{El, col},
};

#[derive(Default)]
struct Editor {
    keyword: ColorState,
    saved: Hsva,
}

fn view(s: &Editor, t: &Theme) -> El {
    let mut overlays = Vec::new();
    let picker = t.color_picker("keyword", "Keyword color", &s.keyword, |s: &mut Editor| &mut s.keyword)
        .on_change(|s, color, event| {
            if event == ColorOutcome::Commit {
                s.saved = color;
            }
        })
        .build(&mut overlays);
    let alpha = t.color_slider("alpha", "Opacity", s.keyword.value(), ColorChannel::Alpha)
        .on_change(|s: &mut Editor, color, event| {
            s.keyword.set_value(color);
            if event == ColorOutcome::Commit {
                s.saved = color;
            }
        })
        .build();
    root(col().gap(12.).child(picker).child(alpha), overlays)
}
```

The standalone tracks and palette are controlled. Apply every value received by `on_change` to display a preview, including the restored value on `ColorOutcome::Cancel`. Store a history entry or persist a preference only on `ColorOutcome::Commit`.

| Control | Interaction |
| --- | --- |
| `Theme::color_picker` | Enter or Space opens at the color area. Tab visits hue, alpha, the editor and the Hex/RGB switch. Escape first cancels an active edit, then dismisses and restores trigger focus. Supply `eyedropper` when the host can sample a color. |
| `Theme::color_area` | Left and Right adjust saturation. Up and Down adjust brightness. Shift takes larger steps. Use `plane` for saturation/lightness or two RGB channels. RGB arrows step by one byte. |
| `Theme::color_wheel` | Adjust hue clockwise, starting with red at three o’clock. Arrow keys wrap through zero. |
| `Theme::color_slider` | Set a channel with arrows, Page Up, Page Down, Home or End. Vertical tracks increase upward. Escape cancels a drag on any track. |
| `Theme::color_channel_field` | Edit a channel numerically or use the step buttons. Hue uses degrees, RGB uses bytes and the rest use percentages. Escape restores the original precision. `steppers(false)` keeps keyboard and assistive actions. |
| `Theme::color_field` | Type three or six hex digits to keep the current alpha, or four or eight to replace it. Enter or blur commits valid text. Escape or an invalid commit restores the original color. |
| `Theme::color_swatch` | Inspect a named sample. Add `on_press` for an interactive button. |
| `Theme::color_swatch_picker` | Add a named `swatch` or a disabled `Swatch` through `item`. Arrows move focus through the grid, skipping disabled items. Enter or Space selects. `stack(true)` uses a single column. |

## Ratings

A rating has one Tab stop. Arrows step through the score. Home and End reach the first and last star. Give the preview its own state so hovering never commits a rating.

```rust
use codeui_rune::{Theme, rune::El};

#[derive(Default)]
struct Review {
    score: f32,
    preview: Option<f32>,
}

fn rating(s: &Review, t: &Theme) -> El {
    t.rating("theme-rating", "Theme rating", s.score)
        .allow_half(true)
        .preview(s.preview, |s: &mut Review, value| s.preview = value)
        .on_change(|s: &mut Review, value| s.score = value)
        .build()
}
```
