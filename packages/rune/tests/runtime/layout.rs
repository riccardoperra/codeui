use super::support::assert_frame;
use codeui_rune::{
    Theme, divider,
    rune::{El, Env, Orientation, Runtime},
    stack,
    tokens::SPACE_2,
};

#[test]
fn stacks_and_separators_use_the_same_spacing_in_both_directions() {
    use Orientation::{Horizontal, Vertical};
    for (axis, divider_axis, position, size) in
        [(Horizontal, Vertical, 0, 2), (Vertical, Horizontal, 1, 3)]
    {
        let mut rt = Runtime::new(
            (axis, divider_axis),
            |&(axis, split), _| -> El {
                let t = Theme::light();
                stack(axis)
                    .child(t.text("First").key("first"))
                    .child(divider(split).key("break"))
                    .child(t.text("Last").key("last"))
            },
            (360., 160.),
            Env::new(false, 1.),
        );
        rt.enable_key_warnings();
        rt.frame(0.);
        let first = rt.presented("first").unwrap().0;
        let last = rt.presented("last").unwrap().0;
        let separator = rt.presented("break").unwrap().0;
        assert_eq!(separator[size], SPACE_2);
        assert_eq!(last[position] - first[position] - first[size], 3. * SPACE_2);
        assert_frame(&rt, 28.);
    }
}

#[test]
fn island_keeps_its_child_inside_the_shared_padding() {
    let mut rt = Runtime::new(
        (),
        |_, _| {
            let t = Theme::light();
            t.island().child(t.text("Content").key("inside"))
        },
        (360., 144.),
        Env::new(false, 1.),
    );
    rt.frame(0.);
    let [x, y, ..] = super::inspect::rect(&rt, "inside");
    assert_eq!([x, y], [codeui_rune::tokens::SPACE_4; 2]);
    assert_frame(&rt, 28.);
}
