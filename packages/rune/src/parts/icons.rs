//! Compact monochrome glyphs for Inkstone controls.
//! Pass a reference to [`crate::Theme::icon_button`] or Rune's [`rune::icon`].
use rune::Icon;

macro_rules! stroke_icon {
    ($name:ident, $id:literal, $path:literal) => {
        pub static $name: Icon = Icon {
            name: concat!("codeui-", $id),
            view: 16.,
            body: concat!(
                r#"<path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d=""#,
                $path,
                r#""/>"#,
            ),
        };
    };
}

stroke_icon!(LEFT, "left", "M10 3.5 5.5 8l4.5 4.5");
stroke_icon!(RIGHT, "right", "M6 3.5 10.5 8 6 12.5");
stroke_icon!(DOWN, "down", "M4 6l4 4 4-4");
stroke_icon!(UP, "up", "M4 10l4-4 4 4");
stroke_icon!(PLUS, "plus", "M3 8h10M8 3v10");
stroke_icon!(MINUS, "minus", "M3 8h10");
stroke_icon!(CLOSE, "close", "M4 4l8 8M12 4l-8 8");
stroke_icon!(CHECK, "check", "M3 8l3.5 3.5L13 5");
stroke_icon!(
    EYE,
    "eye",
    "M1 8Q8-2 15 8Q8 18 1 8ZM10 8a2 2 0 1 0-4 0a2 2 0 1 0 4 0"
);
stroke_icon!(
    EYE_OFF,
    "eye-off",
    "M2 2l12 12M6 3.5Q11 2.5 15 8L13 10.5M10 12.5Q5 13.5 1 8l2.5-3"
);
stroke_icon!(UPLOAD, "upload", "M8 10V2M4.5 5.5 8 2l3.5 3.5M2 10v3h12v-3");
stroke_icon!(
    CALENDAR,
    "calendar",
    "M2 3.5h12v10.5H2ZM5 2v3M11 2v3M2 7h12"
);
stroke_icon!(
    SEARCH,
    "search",
    "M11.25 7a4.25 4.25 0 1 1-8.5 0a4.25 4.25 0 1 1 8.5 0M10.25 10.25l3.25 3.25"
);
stroke_icon!(WARNING, "warning", "M8 1.5 15 14H1ZM8 6v3m0 2.5v0.1");
stroke_icon!(
    INFO,
    "info",
    "M14.5 8a6.5 6.5 0 1 0-13 0a6.5 6.5 0 1 0 13 0M8 7v4M8 4.5v0.1"
);
stroke_icon!(FILE, "file", "M3 1.5h6L13 5.5V14.5H3ZM9 1.5v4h4");
