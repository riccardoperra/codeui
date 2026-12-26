//! Local example data for a build dashboard.
use super::Catalog;
use codeui_rune::{
    Theme,
    data::{Check, CheckState, Datum},
    feedback::Tone,
    headless::TabItem,
    rune::{El, col, row},
    tokens::*,
};

#[derive(Default)]
pub(super) struct State {
    selected: Option<usize>,
    step: usize,
    loading: bool,
}
impl State {
    pub(super) fn reveal(&mut self, id: &str) {
        match id {
            "spinner" | "skeleton" => self.loading = true,
            "bar-list" | "data-list" | "segment-bar" => self.loading = false,
            _ => {}
        }
    }
}

fn history(s: &State, t: &Theme) -> El {
    let checks = (1..=28).map(|build| {
        let (state, label) = match build {
            10 | 21 => (CheckState::Failed, "failed"),
            15 => (CheckState::Warning, "warning"),
            6 => (CheckState::Missing, "skipped"),
            _ => (CheckState::Ok, "passed"),
        };
        Check::new(state, format!("Run {build} · {label}"))
    });
    let tracker = t
        .tracker("history", "Build history", "24 passed", checks)
        .inspected(s.selected)
        .on_inspect(|s: &mut Catalog, i| s.insights.selected = i);
    t.card().label("Build history").child(tracker).child(
        t.meter("Storage", 82.)
            .value_text("8.2 GB")
            .target(70.)
            .warn_at(80., "Clean up old artifacts")
            .build(),
    )
}
fn stages(s: &State, t: &Theme) -> El {
    let phase = t
        .steps("build-steps", "Run details", s.step)
        .tab(TabItem::new("build", "Build").panel(t.text("Compiled 12 packages")))
        .tab(TabItem::new("test", "Test").panel(t.text("68 checks passed")))
        .tab(TabItem::new("ship", "Publish").panel(t.text("Available to the team")))
        .on_select(|s: &mut Catalog, i, _| s.insights.step = i)
        .build();
    let progress = t.progress("Pipeline", Some((s.step + 1) as f32 / 3.));
    let actions = row()
        .gap(SPACE_2)
        .child(
            t.button("previous-step", "Previous")
                .disabled(s.step == 0)
                .on_press(|s: &mut Catalog| s.insights.step = s.insights.step.saturating_sub(1))
                .build(),
        )
        .child(
            t.button("next-step", "Next")
                .disabled(s.step == 2)
                .on_press(|s: &mut Catalog| s.insights.step = (s.insights.step + 1).min(2))
                .build(),
        );
    t.card()
        .label("Build stages")
        .child(phase)
        .child(progress)
        .child(actions)
}
pub(super) fn view(s: &Catalog, t: &Theme) -> El {
    let s = &s.insights;
    let figures = t
        .statistic_group("Run statistics")
        .key("statistics")
        .child(
            t.statistic("Duration", "2m 18s")
                .trend(Some(-8.), "vs prior run")
                .build(),
        )
        .child(
            t.statistic("Artifacts", "12")
                .unit("files")
                .trend(Some(0.), "")
                .build(),
        );
    let control = t
        .switch("loading", "Show loading state", s.loading)
        .on_toggle(|s: &mut Catalog| s.insights.loading = !s.insights.loading)
        .build();
    let mut breakdown = t
        .card()
        .key("artifacts")
        .label("Artifact summary")
        .child(control);
    if s.loading {
        breakdown = breakdown
            .busy(true)
            .child(
                row()
                    .center_y()
                    .gap(SPACE_2)
                    .child(t.spinner(SPACE_4, "Loading"))
                    .child(t.text("Reading artifacts")),
            )
            .child(t.skeleton(SPACE_3))
            .child(t.skeleton(SPACE_3).w_frac(0.65));
    } else {
        breakdown = breakdown
            .child(
                t.segment_bar(
                    "By file type",
                    [
                        Datum::new("Source maps", 148.),
                        Datum::new("JavaScript", 98.),
                        Datum::new("Styles", 24.),
                    ],
                )
                .build(),
            )
            .child(t.heading("Build times"))
            .child(t.bar_list(
                "Build times",
                [
                    Datum::new("Editor", 76.).formatted("76 s"),
                    Datum::new("Docs", 42.).formatted("42 s"),
                    Datum::new("CLI", 20.).formatted("20 s"),
                ],
            ))
            .child(t.data_list(
                "Run",
                [
                    ("Trigger".to_owned(), t.text("Push")),
                    ("Branch".to_owned(), t.text("main")),
                ],
            ));
    }
    col()
        .gap(SPACE_4)
        .child(figures)
        .child(history(s, t))
        .child(stages(s, t))
        .child(breakdown)
        .child(
            t.alert(
                Tone::Neutral,
                "Sample run",
                "This preview uses local example data.",
            )
            .key("run-summary"),
        )
}
