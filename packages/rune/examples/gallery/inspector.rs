use super::{BACKDROPS, PADDING, PALETTES, SAMPLES, STEP, Studio};
use codeui_rune::{
    META, Theme,
    headless::{SegmentedItem, SelectOption},
    rune::{El, Tx, col, row},
    select_config,
    tokens::*,
};

fn choice<const N: usize>(
    t: &Theme,
    key: &str,
    label: &str,
    names: [&str; N],
    index: usize,
    select: impl Fn(&mut Studio, usize, &mut Tx) + 'static,
) -> El {
    let mut group = t.segmented(key, label).selected(index);
    for name in names {
        group = group.item(SegmentedItem::new(name, name));
    }
    group
        .on_select_tx(move |s, i, _, tx| select(s, i, tx))
        .build()
}

fn snippet(s: &Studio, t: &Theme, overlays: &mut Vec<El>) -> El {
    let sample = t.select(
        select_config("sample")
            .label("Sample")
            .options(
                SAMPLES
                    .each_ref()
                    .map(|item| SelectOption::new(item.filename, item.name)),
            )
            .current(Some(SAMPLES[s.sample].filename))
            .open_state(&s.picker, |s: &mut Studio| &mut s.picker)
            .on_choose(|s: &mut Studio, id, _| {
                if let Some(i) = SAMPLES.iter().position(|sample| sample.filename == id) {
                    s.change_sample(i);
                }
            }),
        overlays,
    );
    let file = t
        .text_field("filename", "File name", &s.filename)
        .placeholder(SAMPLES[s.sample].filename, t.muted)
        .on_edit(|s: &mut Studio| &mut s.filename)
        .build();
    t.group()
        .gap(SPACE_3)
        .child(sample)
        .child(
            col()
                .gap(SPACE_1_5)
                .child(t.description("File name"))
                .child(file),
        )
        .child(
            t.checkbox("show-header", "Window header", s.header)
                .on_toggle(|s: &mut Studio| s.header = !s.header)
                .build(),
        )
        .child(
            t.checkbox("line-numbers", "Line numbers", s.lines)
                .on_toggle(|s: &mut Studio| s.lines = !s.lines)
                .build(),
        )
}

fn backdrop(s: &Studio, t: &Theme) -> El {
    t.group()
        .child(choice(
            t,
            "backdrop",
            "Backdrop",
            BACKDROPS,
            s.backdrop,
            |s, i, _| s.backdrop = i,
        ))
        .child(
            row()
                .justify_between()
                .mt(SPACE_1)
                .child(t.text("Padding"))
                .child(
                    t.description(format!("{} px", s.padding))
                        .font(META.features("'tnum' 1")),
                ),
        )
        .child(
            t.slider("padding", "Padding", s.padding, PADDING)
                .step(STEP)
                .value_text(format!("{} px", s.padding))
                .on_change(|s: &mut Studio, v, _| s.padding = v)
                .build(),
        )
}

fn appearance(s: &Studio, t: &Theme, dark: bool) -> El {
    t.group()
        .child(choice(
            t,
            "theme",
            "Interface theme",
            PALETTES.map(|(name, ..)| name),
            s.palette,
            move |s, i, tx| s.set_palette(i, dark, tx),
        ))
        .child(
            t.switch("mode", "Dark mode", dark)
                .on_toggle(move |s: &mut Studio, tx: &mut Tx| s.toggle_dark(dark, tx))
                .build(),
        )
}

pub(super) fn inspector(s: &Studio, t: &Theme, dark: bool, overlays: &mut Vec<El>) -> El {
    let heading = row()
        .center_y()
        .justify_between()
        .child(t.heading("Snippet"))
        .child(s.actions(t, overlays));
    t.island()
        .key("inspector")
        .gap(SPACE_3)
        .child(heading)
        .child(snippet(s, t, overlays))
        .child(t.heading("Backdrop"))
        .child(backdrop(s, t))
        .child(t.heading("Interface"))
        .child(appearance(s, t, dark))
}
