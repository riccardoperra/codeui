//! A paginated project browser with keyboard and context actions.
use super::Catalog;
use codeui_rune::{
    Density, Theme,
    headless::MenuItem,
    icons,
    navigation::{ContextMenuState, MenuSection, MenubarState, NavigationState},
    rune::{El, Pixels, SurfaceFit, col, row},
    tokens::*,
};
pub(super) struct State {
    bar: MenubarState,
    nav: NavigationState,
    context: ContextMenuState,
    page: usize,
    focus: usize,
    starred: [bool; 9],
    grid: bool,
    mark: Pixels,
}
impl Default for State {
    fn default() -> Self {
        // A small project identicon supplied to the raster Image control.
        let mut pixels = Vec::with_capacity(8 * 8 * 4);
        for y in 0..8 {
            for x in 0..8 {
                let blue = matches!((x, y), (2..=5, 1 | 6) | (1 | 6, 2..=5) | (3..=4, 3..=4));
                pixels.extend_from_slice(if blue {
                    &[113, 196, 255, 255]
                } else {
                    &[25, 52, 80, 255]
                });
            }
        }
        Self {
            bar: Default::default(),
            nav: Default::default(),
            context: Default::default(),
            page: 1,
            focus: 0,
            starred: [false; 9],
            grid: false,
            mark: Pixels::from_rgba(8, 8, pixels),
        }
    }
}
const FILES: [&str; 9] = [
    "Cargo.toml",
    "README.md",
    "src/lib.rs",
    "src/layout.rs",
    "src/menu.rs",
    "src/panels.rs",
    "docs/index.md",
    "docs/ui.md",
    "tests/app.rs",
];

impl State {
    fn turn(&mut self, page: usize) {
        self.page = page;
        self.focus = (page - 1) * 3;
    }
    fn action(&mut self, id: &str) {
        match id {
            "next" => self.turn(self.page % 3 + 1),
            "previous" => self.turn((self.page + 1) % 3 + 1),
            "star" => self.starred[self.focus] = !self.starred[self.focus],
            "details" => self.grid = !self.grid,
            _ => {}
        }
    }
}

fn file_actions(s: &State) -> [MenuItem; 2] {
    [
        MenuItem::new(
            "star",
            if s.starred[s.focus] {
                "Remove star"
            } else {
                "Star file"
            },
        ),
        MenuItem::new(
            "details",
            if s.grid {
                "Hide details"
            } else {
                "Show details"
            },
        ),
    ]
}

pub(super) fn view(s: &Catalog, t: &Theme, overlays: &mut Vec<El>) -> El {
    let s = &s.project;
    let bar = t
        .menubar("project-actions", "Project actions")
        .section(MenuSection::new("file", "File", file_actions(s)))
        .section(MenuSection::new(
            "go",
            "Go",
            [
                MenuItem::new("previous", "Previous page"),
                MenuItem::new("next", "Next page"),
            ],
        ))
        .build(
            &s.bar,
            |s: &mut Catalog| &mut s.project.bar,
            |s, _, id| s.project.action(id),
            overlays,
        );
    let nav = t
        .navigation_menu("project-nav", "Project sections")
        .link(
            t.link("project-home", "Source", "/source")
                .on_press(|s: &mut Catalog| s.project.turn(1)),
            s.page == 1,
        )
        .panel(
            "jump",
            "Go to",
            col()
                .gap(SPACE_2)
                .child(
                    t.button("jump-source", "Modules")
                        .on_press(|s: &mut Catalog| {
                            s.project.turn(2);
                            s.project.nav.close();
                        })
                        .build(),
                )
                .child(
                    t.button("jump-docs", "Documentation")
                        .on_press(|s: &mut Catalog| {
                            s.project.turn(3);
                            s.project.nav.close();
                        })
                        .build(),
                ),
        )
        .build(&s.nav, |s: &mut Catalog| &mut s.project.nav, overlays);
    let home = t
        .link("repository", "Project", "/project")
        .on_press(|s: &mut Catalog| s.project.turn(1));
    let path = t.breadcrumbs("Current path", [home], FILES[s.focus]);
    let header = if t.density == Density::Touch {
        col().gap(SPACE_2)
    } else {
        row().center_y().gap(SPACE_4)
    };
    let mut list = t
        .card()
        .key("project-files")
        .label("Files")
        .child(header.child(bar).child(nav))
        .child(path);
    for (index, &name) in FILES.iter().enumerate().skip((s.page - 1) * 3).take(3) {
        let mut line = row()
            .gap(SPACE_2)
            .center_y()
            .child(t.svg_icon(&icons::FILE, SPACE_4, ""))
            .child(
                t.button(format!("choose-{index}"), name)
                    .on_press(move |s: &mut Catalog| s.project.focus = index)
                    .build(),
            )
            .child(rune::spacer());
        if s.starred[index] {
            line = line.child(t.badge("Starred"));
        }
        if index == s.focus {
            line = line.child(t.svg_icon(&icons::CHECK, SPACE_4, "Selected"));
        }
        list = list.child(line.key(format!("row-{index}")));
    }
    let pages = t
        .pagination("files", "Files", s.page, 3)
        .on_change(|s: &mut Catalog, page| s.project.turn(page));
    let context = t
        .context_menu(
            "file-context",
            "File actions",
            t.button(
                "toggle-star",
                if s.starred[s.focus] {
                    "Remove star"
                } else {
                    "Star file"
                },
            )
            .on_press(|s: &mut Catalog| s.project.action("star"))
            .build(),
        )
        .items(file_actions(s))
        .build(
            &s.context,
            |s: &mut Catalog| &mut s.project.context,
            |s, id| s.project.action(id),
            overlays,
        );
    let mut chosen = t
        .card()
        .key("chosen-file")
        .label("Selected file")
        .child(
            row()
                .gap(SPACE_2)
                .center_y()
                .child(
                    t.image(&s.mark, "Project mark", SurfaceFit::Fit)
                        .size(SPACE_8, SPACE_8)
                        .clip_rounded(RADIUS_SM),
                )
                .child(t.heading(FILES[s.focus]).truncate().min_w(0.))
                .child(t.badge("File"))
                .child(rune::spacer())
                .child(t.avatar("Ada Lovelace").identifier("user-17").build()),
        )
        .child(context)
        .child(
            t.description("Right-click the star button or press Shift + F10 for file actions.")
                .wrap(),
        );
    if s.grid {
        chosen = chosen.child(t.data_list(
            "Details",
            [
                ("Author".into(), t.text("Ada Lovelace")),
                ("Status".into(), t.text("Tracked")),
            ],
        ));
    }
    col().gap(SPACE_4).child(list.child(pages)).child(chosen)
}
