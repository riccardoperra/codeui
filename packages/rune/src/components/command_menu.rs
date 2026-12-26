use std::rc::Rc;

use crate::{Density, LABEL, MICRO, Theme, foundation::typography::QUERY, tokens::*};
use rune::{
    Align, AutoComplete, Cursor, El, ScrollSpec, Spring, Transition, Tx, col, el, row, text,
    text_input,
};
use rune_headless::{
    ComboboxFilter, ComboboxOption, ComboboxSearchKeyConfig, ComboboxSearchKeyOutcome,
    ComboboxState, Dialog, ListboxItem, combobox_option_key, dialog_focus_shield,
    filter_combobox_options, handle_combobox_search_key_with, on_combobox_option_hover,
    on_combobox_search_change,
};

const PAGE_SIZE: usize = 6;
const FILTER: ComboboxFilter = ComboboxFilter::BuiltIn;

impl Theme {
    /// The app supplies stable IDs and owns the search state.
    /// Set `.focus_return(...)` when the menu has a fixed trigger.
    pub fn command_menu<S: 'static>(
        &self,
        key: &str,
        label: &str,
        state: &ComboboxState,
        options: impl Into<Rc<[ComboboxOption]>>,
        access: fn(&mut S) -> &mut ComboboxState,
        choose: impl Fn(&mut S, &str, &mut Tx) + 'static,
    ) -> Dialog {
        let dialog = Dialog::new(key).label(label).open(state.is_open());
        if !state.is_open() {
            return dialog;
        }

        let options = options.into();
        let choose = Rc::new(choose);
        let matches: Rc<[usize]> = filter_combobox_options(&options, &state.search().text).into();
        let active = state.active_index(&options, &matches);
        let list_key = format!("{key}-list");
        let height = self.control_height() + SPACE_1;
        let mut query = text_input(state.search(), QUERY)
            .key(format!("{key}-search"))
            .single_line()
            .align_y(Align::Center)
            .autofocus()
            .label(label)
            .placeholder(label, self.muted)
            .auto_complete(AutoComplete::List)
            .controls(&list_key)
            .h(height)
            .px(SPACE_3)
            .radius(self.radius(RADIUS_MD))
            .fill(self.dialog)
            .color(self.text)
            .focus_ring(FOCUS_WIDTH, FOCUS_OFFSET, self.focus)
            .on_edit(move |s: &mut S| access(s).search_mut())
            .on_input_change({
                let (options, key) = (options.clone(), key.to_owned());
                move |s: &mut S, tx| {
                    on_combobox_search_change(access(s), &options, &FILTER, &key, tx)
                }
            })
            .on_input_key({
                let (options, key, choose) = (options.clone(), key.to_owned(), choose.clone());
                move |s: &mut S, ev, tx| {
                    match handle_combobox_search_key_with(
                        access(s),
                        &options,
                        &FILTER,
                        &key,
                        PAGE_SIZE,
                        ev,
                        tx,
                        ComboboxSearchKeyConfig {
                            close_on_choose: false,
                            ..Default::default()
                        },
                    ) {
                        ComboboxSearchKeyOutcome::Ignored => return false,
                        ComboboxSearchKeyOutcome::Handled
                        | ComboboxSearchKeyOutcome::RemoveLast(_) => (),
                        ComboboxSearchKeyOutcome::Choose(id) => {
                            access(s).close();
                            choose(s, &id, tx);
                        }
                    }
                    true
                }
            });
        if let Some(i) = active {
            query = query.active_descendant(combobox_option_key(key, &options[i].id));
        }

        let mut list = col()
            .key(list_key)
            .role("listbox")
            .label(label)
            .preserve_focus_on_press(true)
            .reveal_selected(true)
            .min_h(0.)
            .h(PAGE_SIZE as f32 * height)
            .scroll(ScrollSpec::default());
        if matches.is_empty() {
            list = list.child(self.description("No matching commands").padding(SPACE_3));
        }
        for (index, &i) in matches.iter().enumerate() {
            let option = &options[i];
            let highlighted = active == Some(i);
            let mut item = ListboxItem::new(&option.id, &option.label)
                .description(&option.detail)
                .disabled(option.disabled)
                .visual(self.command_row(option, highlighted, height))
                .build_virtual_option(index, matches.len(), highlighted)
                .key(combobox_option_key(key, &option.id));
            if !option.disabled {
                let (options, matches, choose) = (options.clone(), matches.clone(), choose.clone());
                let id = option.id.clone();
                item = item
                    .cursor(Cursor::Pointer)
                    // Keyboard scrolling moves rows beneath a stationary pointer.
                    // Only an actual pointer move may replace the active command.
                    .on_pointer_move_local(move |s: &mut S, _, tx| {
                        let state = access(s);
                        if state.active() == Some(&options[matches[index]].id) {
                            tx.live_only();
                        } else {
                            on_combobox_option_hover(state, &options, &matches, index)
                        }
                    })
                    .on_press(move |s: &mut S, tx: &mut Tx| {
                        access(s).close();
                        choose(s, &id, tx);
                    });
            }
            list = list.child(item);
        }

        let layer = if self.density == Density::Touch {
            col().padding(SPACE_2)
        } else {
            col().padding(SPACE_4).justify_end()
        };
        let panel = self
            .floating(RADIUS_COMMAND, SPACE_2)
            .w_full()
            .max_w(640.)
            .gap(SPACE_2)
            .child(dialog_focus_shield())
            .child(query)
            .child(list)
            .child(self.command_footer());
        // The palette, search results and active row respond in the input frame.
        dialog
            .scrim(el().transition(Transition::none()))
            .layer_box(
                layer
                    .items_center()
                    .transition(Transition::none())
                    .instant_changes()
                    .motion(Spring::NONE),
            )
            .content(panel)
            .on_close(move |s: &mut S| access(s).close())
    }

    fn command_row(&self, option: &ComboboxOption, active: bool, height: f32) -> El {
        let mut item = row()
            .min_h(height)
            .px(SPACE_3)
            .gap(SPACE_2)
            .center_y()
            .justify_between()
            .radius(self.radius(RADIUS_NAV))
            .child(
                text(&option.label)
                    .truncate()
                    .min_w(0.)
                    .font(LABEL)
                    .color(if option.disabled {
                        self.disabled
                    } else {
                        self.text
                    })
                    .a11y_hidden(),
            );
        if active {
            item = item.fill(self.field_hover);
        }
        if !option.detail.is_empty() {
            item = item.child(self.description(&option.detail).truncate().a11y_hidden());
        }
        item
    }

    fn command_footer(&self) -> El {
        let mut footer = row().center_y().gap(SPACE_3).px(SPACE_2).pb(SPACE_1);
        for (keys, label) in [("↑↓", "Navigate"), ("↵", "Run"), ("Esc", "Close")] {
            let cap = text(keys)
                .font(MICRO)
                .color(self.muted)
                .fill(self.field)
                .radius(self.radius(RADIUS_BADGE))
                .px(SPACE_1)
                .py(SPACE_0_5);
            footer = footer.child(
                row()
                    .center_y()
                    .gap(SPACE_1)
                    .child(cap)
                    .child(self.description(label)),
            );
        }
        footer
    }
}
