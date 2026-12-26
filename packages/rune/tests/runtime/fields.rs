use super::{
    inspect::{a11y, has_state, node, rect},
    support::{assert_frame, focused, press, tap},
};
use codeui_rune::{
    Density, Theme, headless, root,
    rune::{Cx, El, Env, Key, Runtime, col},
};

mod calendar;
mod date_time;
mod file_field;
mod number;
mod otp_field;
mod search;
mod text;

fn mount<S: 'static>(app: S, view: fn(&S, &mut Cx<S>) -> El) -> Runtime<S> {
    let mut rt = Runtime::new(app, view, (390., 844.), Env::new(true, 1.));
    rt.enable_key_warnings();
    rt.frame(0.);
    rt
}

fn form(t: &Theme, input: El) -> El {
    col()
        .padding(16.)
        .gap(12.)
        .child(input)
        .child(t.button("next", "Next").build())
}
