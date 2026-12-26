//! Queries for the active layout and the exported accessibility tree.
use codeui_rune::rune::{Runtime, rune_json::Value};

pub(super) fn rect<S: 'static>(rt: &Runtime<S>, key: &str) -> [f32; 4] {
    rt.elements()
        .into_iter()
        .find(|e| e.key.as_deref() == Some(key) && !e.exiting)
        .unwrap_or_else(|| panic!("missing {key}"))
        .rect
}

pub(super) fn node<'a>(v: &'a Value, key: &str) -> Option<&'a Value> {
    if v["key"] == key {
        return Some(v);
    }
    v["children"].as_array()?.iter().find_map(|c| node(c, key))
}

pub(super) fn a11y<S: 'static>(rt: &Runtime<S>, key: &str) -> Value {
    node(&rt.accessibility_json(), key)
        .unwrap_or_else(|| panic!("missing {key}"))
        .clone()
}

pub(super) fn has_state(v: &Value, state: &str) -> bool {
    v["states"]
        .as_array()
        .is_some_and(|states| states.iter().any(|s| s == state))
}
