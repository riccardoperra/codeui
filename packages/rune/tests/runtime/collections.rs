mod choices;
mod layout;
mod listbox;
mod multiple;
mod pickers;
mod table;

use codeui_rune::rune::{Cx, El, Env, Runtime};

fn mount<S: 'static>(app: S, view: fn(&S, &mut Cx<S>) -> El) -> Runtime<S> {
    let mut rt = Runtime::new(app, view, (480., 560.), Env::new(false, 1.));
    rt.enable_key_warnings();
    rt.frame(0.);
    rt
}
