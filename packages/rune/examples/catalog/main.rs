//! A native workbench for exercising CodeUI components with realistic state.
mod actions;
mod collections;
mod colors;
mod fields;
mod index;
mod insights;
mod project;
mod surfaces;
mod workspace;

#[cfg(test)]
#[path = "../../tests/support/mod.rs"]
mod support;
#[cfg(test)]
mod tests;

use codeui_rune::{
    Density, LABEL, Scheme, TITLE, Theme,
    feedback::Toaster,
    headless::{ComboboxEvent, ComboboxOption, ComboboxState, MenuItem, TabItem, Tabs},
    icons, menu_config, root,
    rune::{App, AppSpec, Cx, El, KeyEvent, Orientation, ScrollSpec, Tx, col, row, text},
    tokens::*,
};

const SIDEBAR: f32 = 212.;
const MAX_CONTENT: f32 = 860.;
const PAGES: &[(&str, &str, &str)] = &[
    ("fields", "Release", "Search, dates and form fields"),
    ("collections", "Code review", "Lists, choices and tables"),
    ("colors", "Syntax colors", "Color editing and rating"),
    (
        "surfaces",
        "Overlays",
        "Popovers, gestures and focus return",
    ),
    ("workspace", "Editor", "Split panes and preferences"),
    (
        "project",
        "Project files",
        "Navigation, menus and pagination",
    ),
    ("insights", "Build report", "Statistics, loading and status"),
    (
        "actions",
        "Notifications",
        "Commands and multiple selection",
    ),
];

#[derive(Default)]
struct Catalog {
    page: usize,
    commands: ComboboxState,
    search_return: Option<String>,
    toasts: Toaster,
    surfaces: surfaces::State,
    workspace: workspace::State,
    project: project::State,
    insights: insights::State,
    menu: bool,
    dark: Option<bool>,
    collections: collections::State,
    fields: fields::State,
    colors: colors::State,
    actions: actions::State,
}

impl Catalog {
    fn toggle_search(&mut self, opener: Option<&str>) {
        if !self.commands.is_open() {
            self.search_return = opener.map(str::to_owned);
        }
        self.menu = false;
        self.commands.step(ComboboxEvent::Toggle { current: None });
    }
    fn poll(&mut self, _: f64, tx: &mut Tx) -> bool {
        self.toasts.poll(tx) | self.surfaces.poll(tx)
    }
    fn shortcuts(&mut self, event: &KeyEvent, tx: &mut Tx) -> bool {
        if !event.is_command('k') {
            return false;
        }
        // A dialog, menu or picker owns keyboard input until it closes.
        if !self.commands.is_open() && tx.focused().is_some() && !tx.focus_within("catalog") {
            return false;
        }
        if !tx.key_repeat() {
            tx.instant();
            self.toggle_search(tx.focused());
        }
        true
    }
    fn suggestions(query: &str) -> Vec<ComboboxOption> {
        let mut options: Vec<_> = PAGES
            .iter()
            .map(|&(id, name, _)| ComboboxOption::new(id, name))
            .collect();
        if !query.trim().is_empty() {
            let separator = if query.contains('-') { "-" } else { " " };
            options.extend(index::COMPONENTS.iter().map(|&(name, page, _)| {
                let group = PAGES
                    .iter()
                    .find(|p| p.0 == page)
                    .map_or("Catalog", |p| p.1);
                ComboboxOption::new(name, name.replace('-', separator)).detail(group)
            }));
        }
        options
    }

    fn show_example(&mut self, id: &str, tx: &mut Tx) {
        // The previous control may unmount when navigation succeeds.
        tx.focus("search", tx.by_keys());
        if let Some(i) = PAGES.iter().position(|p| p.0 == id) {
            self.page = i;
            return;
        }
        if let Some(&(_, page, target)) = index::COMPONENTS.iter().find(|c| c.0 == id)
            && let Some(i) = PAGES.iter().position(|p| p.0 == page)
        {
            self.page = i;
            match page {
                "workspace" => self.workspace.reveal(id),
                "insights" => self.insights.reveal(id),
                _ => {}
            }
            tx.instant();
            tx.scroll_center_in_instant(format!("page-{page}"), target);
        }
    }

    fn search(&self, t: &Theme, overlays: &mut Vec<El>) {
        if !self.commands.is_open() {
            return;
        }
        t.command_menu(
            "commands",
            "Find an example",
            &self.commands,
            Self::suggestions(&self.commands.search().text),
            |s: &mut Catalog| &mut s.commands,
            Self::show_example,
        )
        .focus_return(self.search_return.as_deref().unwrap_or("search"))
        .build(overlays);
    }
}

fn sidebar(s: &Catalog, t: Theme, body: El) -> El {
    let mut tabs = Tabs::new("examples")
        .label("Examples")
        .orientation(Orientation::Vertical)
        .selected(s.page)
        .tablist(col().gap(SPACE_0_5))
        .render_tab(move |tab| {
            let item = row()
                .h(t.control_height())
                .center_y()
                .px(SPACE_3)
                .radius(t.radius(RADIUS_NAV))
                .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, t.focus)
                .child(
                    text(tab.label)
                        .font(LABEL)
                        .color(if tab.selected { t.text } else { t.muted })
                        .a11y_hidden(),
                );
            if tab.selected {
                item.fill(t.field)
            } else {
                item.hover_fill(t.field_hover)
            }
        })
        .on_select(|s: &mut Catalog, i, _| s.page = i);
    for &(id, label, _) in PAGES {
        tabs = tabs.tab(TabItem::new(id, label));
    }
    let nav = t
        .island()
        .w(SIDEBAR)
        .h_full()
        .gap(SPACE_3)
        .child(t.heading("Examples"))
        .child(tabs.build_tablist())
        .child(rune::spacer())
        .child(
            row()
                .center_y()
                .gap(SPACE_2)
                .child(t.kbd(if cfg!(target_os = "macos") {
                    "⌘ K"
                } else {
                    "Ctrl K"
                }))
                .child(t.description("Find an example")),
        );
    row()
        .grow(1.)
        .min_h(0.)
        .gap(SPACE_1_5)
        .child(nav)
        .child(body.grow(1.).min_w(0.))
}

fn navigation(s: &Catalog, t: &Theme, overlays: &mut Vec<El>) -> El {
    let trigger = t
        .button("pages", PAGES[s.page].1)
        .on_press(|s: &mut Catalog| s.menu = !s.menu)
        .build();
    let menu = menu_config("pages-menu")
        .label("Examples")
        .open(s.menu)
        .items(PAGES.iter().map(|&(id, name, _)| MenuItem::new(id, name)))
        .on_choose(|s: &mut Catalog, i, _| {
            s.menu = false;
            s.page = i;
        })
        .on_close(|s: &mut Catalog| s.menu = false);
    t.menu(menu, trigger, overlays)
}

fn view(s: &Catalog, cx: &mut Cx<Catalog>) -> El {
    let (width, height) = cx.window_size();
    let narrow = width <= BREAKPOINT_MD;
    let dark = s.dark.unwrap_or_else(|| cx.system_dark());
    let t = Theme::new(if dark {
        Scheme::InkstoneDark
    } else {
        Scheme::InkstoneLight
    })
    .with_density(if narrow {
        Density::Touch
    } else {
        Density::Comfortable
    });
    let (id, name, description) = PAGES[s.page];
    let mut overlays = Vec::new();
    let gap = SPACE_1_5;
    let available = width - if narrow { 2. * gap } else { 3. * gap + SIDEBAR };
    let inner = (available - 2. * gap).min(MAX_CONTENT);
    let mut header = row().center_y().gap(SPACE_2).px(SPACE_2).py(SPACE_1);
    header = if narrow {
        header.child(navigation(s, &t, &mut overlays))
    } else {
        header
            .child(t.text("CodeUI").font(TITLE))
            .child(t.badge("Rune"))
    };
    let mode = if dark { "Light theme" } else { "Dark theme" };
    header = header
        .child(rune::spacer())
        .child(
            t.icon_button("search", "Find an example", &icons::SEARCH)
                .on_press(|s: &mut Catalog| s.toggle_search(Some("search")))
                .build()
                .help("Find an example"),
        )
        .child(
            t.button("theme", mode)
                .on_press(move |s: &mut Catalog| s.dark = Some(!dark))
                .build(),
        );
    let content = match id {
        "collections" => collections::view(s, &t, inner, &mut overlays),
        "colors" => colors::view(s, &t, inner, &mut overlays),
        "workspace" => workspace::view(s, &t, inner, &mut overlays),
        "insights" => insights::view(s, &t),
        "project" => project::view(s, &t, &mut overlays),
        "surfaces" => surfaces::view(s, &t, (width, height), &mut overlays),
        "actions" => actions::view(s, &t, &mut overlays),
        _ => fields::view(s, &t, inner, &mut overlays),
    };
    let title = col()
        .gap(SPACE_1)
        .child(t.heading(name).font(TITLE).color(t.text))
        .child(t.description(description));
    let context = col().w(inner).gap(SPACE_4).child(title).child(content);
    let body = col()
        .key(format!("page-{id}"))
        .role("region")
        .label(name)
        .scroll(ScrollSpec::default())
        .padding(gap)
        .items_center()
        .child(context);
    let canvas = if narrow {
        body.grow(1.).min_h(0.)
    } else {
        sidebar(s, t, body)
    };
    t.toaster(
        "notices",
        "Notifications",
        width,
        &s.toasts,
        |s: &mut Catalog| &mut s.toasts,
        &mut overlays,
    );
    s.search(&t, &mut overlays);
    root(
        col()
            .key("catalog")
            .padding(gap)
            .gap(gap)
            .fill(t.page)
            .child(header)
            .child(canvas),
        overlays,
    )
}

fn main() {
    App::new(AppSpec {
        min_size: Some((360., 480.)),
        poll: Some(Catalog::poll),
        on_key: Some(Catalog::shortcuts),
        scenes: &[
            ("fields", |s: &mut Catalog| s.page = 0),
            ("collections", |s| s.page = 1),
            ("colors", |s| s.page = 2),
            ("surfaces", |s| s.page = 3),
            ("workspace", |s| s.page = 4),
            ("project", |s| s.page = 5),
            ("insights", |s| s.page = 6),
            ("actions", |s| s.page = 7),
            ("dark", |s| s.dark = Some(true)),
            ("light", |s| s.dark = Some(false)),
        ],
        ..AppSpec::new(
            "CodeUI · Native catalog",
            (1100., 812.),
            Catalog::default,
            view,
        )
    })
    .run();
}
