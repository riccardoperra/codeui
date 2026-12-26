use codeui_rune::rune::{A11yAuditOptions, Key, KeyEvent, Runtime};

pub fn press<S: 'static>(rt: &mut Runtime<S>, key: Key) {
    rt.key(KeyEvent::from(key));
    rt.frame(0.);
}

pub fn focused<S: 'static>(rt: &Runtime<S>) -> Option<String> {
    rt.elements().into_iter().find(|e| e.focused)?.key
}

pub fn assert_frame<S: 'static>(rt: &Runtime<S>, min_target: f32) {
    let rules = A11yAuditOptions::all().min_target_size(min_target);
    let issues = rt.a11y_audit_with(&rules);
    assert!(issues.is_empty(), "accessibility issues: {issues:#?}");
    assert!(
        rt.duplicate_keys().is_empty(),
        "duplicate keys: {:?}",
        rt.duplicate_keys()
    );
    if let Some(keys) = rt.key_warnings() {
        assert!(keys.is_empty(), "unstable element keys: {keys:#?}");
    }
    let overflow = rt.overflow_warnings();
    assert!(overflow.is_empty(), "overflow: {overflow:#?}");
    let widths = rt.default_width_warnings();
    assert!(widths.is_empty(), "unconstrained inputs: {widths:#?}");
    assert!(
        rt.portal_warnings().is_empty(),
        "portal errors: {:?}",
        rt.portal_warnings()
    );
}

/// Send real pointer events without advancing or settling the simulation.
/// Rune's `Runtime::click` first finishes every animation in the window.
pub fn tap<S: 'static>(rt: &mut Runtime<S>, key: &str) {
    let (x, y) = rt
        .find(key)
        .unwrap_or_else(|| panic!("missing target {key}"));
    rt.pointer_move(x, y);
    rt.pointer_down(x, y);
    rt.pointer_up(x, y);
}
