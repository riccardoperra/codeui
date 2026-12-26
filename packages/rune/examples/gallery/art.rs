use super::Studio;
use codeui_rune::{
    rune::{Align, Color, El, Path, Shape, Span, TextStyle, col, el, row, text},
    tokens::*,
};

pub(super) struct Sample {
    pub(super) name: &'static str,
    pub(super) filename: &'static str,
    pub(super) code: &'static str,
    keywords: &'static [&'static str],
    calls: &'static [&'static str],
}

pub(super) const SAMPLES: [Sample; 3] = [
    Sample {
        name: "Rust",
        filename: "editor.rs",
        code: r#"fn save(t: &Theme) -> El {
    t.button("save", "Save")
        .primary()
        .on_press(App::save)
        .build()
}"#,
        keywords: &["fn ", "Theme", "El", "App", "->", "&"],
        calls: &["save(", "button", "primary", "on_press", "build"],
    },
    Sample {
        name: "TypeScript",
        filename: "palette.ts",
        code: r#"const palette = [
  "Dawn", "Tide", "Dusk"
]

function next(i: number) {
  return palette[(i + 1) % 3]
}"#,
        keywords: &["const ", "function ", "number", "return "],
        calls: &["next", "palette"],
    },
    Sample {
        name: "Python",
        filename: "colors.py",
        code: r#"def shades(color):
    for i in range(1, 6):
        yield f"{color}-{i}"

for shade in shades("iris"):
    print(shade)"#,
        keywords: &["def ", "for ", "in ", "yield "],
        calls: &["shades", "range", "print"],
    },
];

pub(super) const BACKDROPS: [&str; 3] = ["Dawn", "Tide", "Dusk"];

const SCENERY: [[u32; 6]; 3] = [
    [0x9483d7, 0xffb49a, 0xffedb5, 0xd07996, 0x965493, 0x553f81],
    [0x408fb0, 0xb9efd6, 0xfff6ce, 0x69b6b4, 0x348b98, 0x155470],
    [0x312c62, 0xb487d6, 0xffcfb2, 0x825aab, 0x523e84, 0x282959],
];

fn landscape(index: usize, w: f32, h: f32) -> El {
    let [sky, horizon, sun, far, mid, near] = SCENERY[index].map(Color::srgb);
    let mut hills = Shape::new();
    for (color, [start, a, b, end]) in [
        (far, [0.47, 1.03, 0.27, 0.58]),
        (mid, [0.72, 0.28, 1.08, 0.49]),
        (near, [0.84, 0.51, 1.26, 0.71]),
    ] {
        let path = Path::new()
            .move_to([0., h * start])
            .cubic_to([w * 0.3, h * a], [w * 0.7, h * b], [w, h * end])
            .line_to([w, h])
            .line_to([0., h])
            .close();
        hills = hills.fill_path(&path, color);
    }
    let diameter = w * 0.19;
    el().absolute(0., 0.)
        .size(w, h)
        .gradient(sky, horizon)
        .child(
            el().absolute(w * 0.69, h * 0.1)
                .size(diameter, diameter)
                .radius(diameter / 2.)
                .fill(sun),
        )
        .child(el().absolute(0., 0.).size(w, h).shape(hills))
        .a11y_hidden()
}

fn syntax(sample: &Sample) -> Vec<Span> {
    let mut spans = Vec::new();
    for (words, color) in [(sample.keywords, 0xd6acff), (sample.calls, 0x84cdff)] {
        for word in words {
            for (i, _) in sample.code.match_indices(word) {
                let end = i + word.trim_end_matches('(').len();
                spans.push(Span::new(i, end).color(Color::srgb(color)));
            }
        }
    }
    let mut quotes = sample.code.match_indices('"');
    while let (Some((from, _)), Some((to, _))) = (quotes.next(), quotes.next()) {
        spans.push(Span::new(from, to + 1).color(Color::srgb(0xb1e5c1)));
    }
    spans
}

pub(super) fn artwork(s: &Studio, width: f32) -> El {
    let sample = &SAMPLES[s.sample];
    let padding = s.padding * (width / 640.).min(1.);
    let inset = (width / 22.).clamp(SPACE_3, SPACE_8);
    let visible_width = width - 2. * (padding + inset);
    let columns =
        sample.code.lines().map(str::len).max().unwrap_or_default() + if s.lines { 3 } else { 0 };
    let size = (visible_width / (columns as f32 * 0.62)).clamp(FONT_BADGE, 21.);
    let line = size * 1.6;
    let font = TextStyle::new(size, WEIGHT_NORMAL)
        .mono()
        .lh(line)
        .features("'tnum' 1");
    let muted = Color::srgb(0x9a9aae);
    let mut body = row().gap(size);
    if s.lines {
        let numbers = (1..=sample.code.lines().count())
            .map(|n| n.to_string())
            .collect::<Vec<_>>()
            .join("\n");
        body = body.child(text(numbers).font(font).color(muted).a11y_hidden());
    }
    body = body.child(
        text(sample.code)
            .font(font)
            .color(Color::srgb(0xf4f3fc))
            .spans(syntax(sample)),
    );
    let mut window = col()
        .key("snippet-window")
        .w(width - padding * 2.)
        .padding(inset)
        .gap(inset * 0.7)
        .radius(RADIUS_LG)
        .fill(Color::srgb(0x171723))
        .shadow(10., 28., Color::BLACK.alpha(0.33));
    if s.header {
        let label = if s.filename.text.is_empty() {
            sample.filename
        } else {
            &s.filename.text
        };
        let chrome = row()
            .center_y()
            .gap(SPACE_1_5)
            .children([0xf78280, 0xf6c868, 0x7ad59c].map(|c| {
                el().size(9., 9.)
                    .radius(4.5)
                    .fill(Color::srgb(c))
                    .a11y_hidden()
            }))
            .child(
                text(label)
                    .key("file-title")
                    .font(TextStyle::new((size * 0.8).max(FONT_BADGE), WEIGHT_MEDIUM).mono())
                    .color(muted)
                    .grow(1.)
                    .align(Align::Center)
                    .mr(40.)
                    .truncate()
                    .help_when_truncated(label),
            );
        window = window.child(chrome);
    }
    let h = (width * 0.63).max(line * 7. + inset * 3. + FONT_MD + padding * 1.6);
    col()
        .key("artwork")
        .instant_changes()
        .size(width, h)
        .center()
        .clip_rounded(RADIUS_CARD)
        .child(landscape(s.backdrop, width, h))
        .child(window.child(body))
}
