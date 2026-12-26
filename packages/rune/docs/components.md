# Component index

The 80 component subpaths of `@codeui/solid` map to these native constructors. Select a name to compare the Solid entry, Rust source, catalog example and runtime test.

This index covers the public ready components. Per-platform behavior, compound parts, CSS props and browser-specific integrations differ. See the [native guide](../README.md) for the scope of the port.

Run `pnpm native:coverage` to update the index. The native lint job checks both the index and the catalog search data.

| Solid subpath | Rust entry | Example | Runtime |
| --- | --- | --- | --- |
| [`accordion`](../../kit/src/ready/accordion.ts) | [`Theme::accordion`](../src/components/panels/disclosure.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/panels.rs) |
| [`alert`](../../kit/src/ready/alert.ts) | [`Theme::alert`](../src/components/feedback.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/feedback.rs) |
| [`alert-dialog`](../../kit/src/ready/alert-dialog.ts) | [`Theme::alert_dialog`](../src/components/dialog.rs) | [Surfaces](../examples/catalog/surfaces.rs) | [Test](../tests/runtime/panels.rs) |
| [`avatar`](../../kit/src/ready/avatar.ts) | [`Theme::avatar`](../src/components/display/avatar.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/display.rs) |
| [`badge`](../../kit/src/ready/badge.ts) | [`Theme::badge`](../src/components/display.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/display.rs) |
| [`bar-list`](../../kit/src/ready/bar-list.ts) | [`Theme::bar_list`](../src/components/data/lists.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/data.rs) |
| [`breadcrumbs`](../../kit/src/ready/breadcrumbs.ts) | [`Theme::breadcrumbs`](../src/components/navigation/breadcrumbs.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/navigation.rs) |
| [`button`](../../kit/src/ready/button.ts) | [`Theme::button`](../src/components/button.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/controls.rs) |
| [`calendar`](../../kit/src/ready/calendar.ts) | [`Theme::calendar`](../src/components/fields/calendar.rs) | [Fields](../examples/catalog/fields.rs) | [Test](../tests/runtime/fields/calendar.rs) |
| [`card`](../../kit/src/ready/card.ts) | [`Theme::card`](../src/components/display.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/display.rs) |
| [`checkbox`](../../kit/src/ready/checkbox.ts) | [`Theme::checkbox`](../src/components/toggle/checkbox.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/controls.rs) |
| [`checkbox-group`](../../kit/src/ready/checkbox-group.ts) | [`Theme::checkbox_group`](../src/components/collections/checkbox_group.rs) | [Collections](../examples/catalog/collections.rs) | [Test](../tests/runtime/collections/choices.rs) |
| [`collapsible`](../../kit/src/ready/collapsible.ts) | [`Theme::collapsible`](../src/components/panels/disclosure.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/panels.rs) |
| [`color-area`](../../kit/src/ready/color-area.ts) | [`Theme::color_area`](../src/components/colors/tracks.rs) | [Colors](../examples/catalog/colors.rs) | [Test](../tests/runtime/colors.rs) |
| [`color-channel-field`](../../kit/src/ready/color-channel-field.ts) | [`Theme::color_channel_field`](../src/components/colors/editor.rs) | [Colors](../examples/catalog/colors.rs) | [Test](../tests/runtime/colors.rs) |
| [`color-field`](../../kit/src/ready/color-field.ts) | [`Theme::color_field`](../src/components/colors/editor.rs) | [Colors](../examples/catalog/colors.rs) | [Test](../tests/runtime/colors.rs) |
| [`color-picker`](../../kit/src/ready/color-picker.ts) | [`Theme::color_picker`](../src/components/colors/picker.rs) | [Colors](../examples/catalog/colors.rs) | [Test](../tests/runtime/colors.rs) |
| [`color-slider`](../../kit/src/ready/color-slider.ts) | [`Theme::color_slider`](../src/components/colors/tracks.rs) | [Colors](../examples/catalog/colors.rs) | [Test](../tests/runtime/colors.rs) |
| [`color-swatch`](../../kit/src/ready/color-swatch.ts) | [`Theme::color_swatch`](../src/components/colors/swatch.rs) | [Colors](../examples/catalog/colors.rs) | [Test](../tests/runtime/colors.rs) |
| [`color-swatch-picker`](../../kit/src/ready/color-swatch-picker.ts) | [`Theme::color_swatch_picker`](../src/components/colors/swatch.rs) | [Colors](../examples/catalog/colors.rs) | [Test](../tests/runtime/colors.rs) |
| [`color-wheel`](../../kit/src/ready/color-wheel.ts) | [`Theme::color_wheel`](../src/components/colors/tracks.rs) | [Colors](../examples/catalog/colors.rs) | [Test](../tests/runtime/colors.rs) |
| [`combobox`](../../kit/src/ready/combobox.ts) | [`Theme::combobox`](../src/components/collections/combobox/editor.rs) | [Collections](../examples/catalog/collections.rs) | [Test](../tests/runtime/collections/pickers.rs) |
| [`command-menu`](../../kit/src/ready/command-menu.ts) | [`Theme::command_menu`](../src/components/command_menu.rs) | [Actions](../examples/catalog/actions.rs) | [Test](../tests/runtime/command_menu.rs) |
| [`context-menu`](../../kit/src/ready/context-menu.ts) | [`Theme::context_menu`](../src/components/navigation/context_menu.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/navigation.rs) |
| [`data-list`](../../kit/src/ready/data-list.ts) | [`Theme::data_list`](../src/components/data/lists.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/data.rs) |
| [`date-field`](../../kit/src/ready/date-field.ts) | [`Theme::date_field`](../src/components/fields/date_time.rs) | [Fields](../examples/catalog/fields.rs) | [Test](../tests/runtime/fields/date_time.rs) |
| [`date-picker`](../../kit/src/ready/date-picker.ts) | [`Theme::date_picker`](../src/components/fields/date_time.rs) | [Fields](../examples/catalog/fields.rs) | [Test](../tests/runtime/fields/date_time.rs) |
| [`dialog`](../../kit/src/ready/dialog.ts) | [`Theme::dialog`](../src/components/dialog.rs) | [Surfaces](../examples/catalog/surfaces.rs) | [Test](../tests/runtime/overlays.rs) |
| [`divider`](../../kit/src/ready/divider.ts) | [`divider`](../src/foundation/layout.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/layout.rs) |
| [`drawer`](../../kit/src/ready/drawer.ts) | [`Theme::drawer`](../src/components/panels/sliding.rs) | [Surfaces](../examples/catalog/surfaces.rs) | [Test](../tests/runtime/panels.rs) |
| [`dropdown-menu`](../../kit/src/ready/dropdown-menu.ts) | [`Theme::menu`](../src/components/menu.rs) | [Actions](../examples/catalog/actions.rs) | [Test](../tests/runtime/menu.rs) |
| [`dropdown-picker`](../../kit/src/ready/dropdown-picker.ts) | [`Theme::dropdown_picker`](../src/components/collections/combobox/dropdown_picker.rs) | [Collections](../examples/catalog/collections.rs) | [Test](../tests/runtime/collections/pickers.rs) |
| [`file-field`](../../kit/src/ready/file-field.ts) | [`Theme::file_field`](../src/components/fields/file_field.rs) | [Fields](../examples/catalog/fields.rs) | [Test](../tests/runtime/fields/file_field.rs) |
| [`hover-card`](../../kit/src/ready/hover-card.ts) | [`Theme::hover_card`](../src/components/panels/hover_card.rs) | [Surfaces](../examples/catalog/surfaces.rs) | [Test](../tests/runtime/panels.rs) |
| [`icon-button`](../../kit/src/ready/icon-button.ts) | [`Theme::icon_button`](../src/components/button.rs) | [Surfaces](../examples/catalog/surfaces.rs) | [Test](../tests/runtime/icon_button.rs) |
| [`image`](../../kit/src/ready/image.ts) | [`Theme::image`](../src/components/display.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/display.rs) |
| [`island`](../../kit/src/ready/island.ts) | [`Theme::island`](../src/foundation/layout.rs) | [Actions](../examples/catalog/actions.rs) | [Test](../tests/runtime/layout.rs) |
| [`kbd`](../../kit/src/ready/kbd.ts) | [`Theme::kbd`](../src/components/display.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/display.rs) |
| [`link`](../../kit/src/ready/link.ts) | [`Theme::link`](../src/components/display.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/display.rs) |
| [`listbox`](../../kit/src/ready/listbox.ts) | [`Theme::listbox`](../src/components/collections/listbox.rs) | [Collections](../examples/catalog/collections.rs) | [Test](../tests/runtime/collections/listbox.rs) |
| [`menubar`](../../kit/src/ready/menubar.ts) | [`Theme::menubar`](../src/components/navigation/menubar.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/navigation.rs) |
| [`meter`](../../kit/src/ready/meter.ts) | [`Theme::meter`](../src/components/data/figure.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/data.rs) |
| [`navigation-menu`](../../kit/src/ready/navigation-menu.ts) | [`Theme::navigation_menu`](../src/components/navigation/navigation_menu.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/navigation.rs) |
| [`number-field`](../../kit/src/ready/number-field.ts) | [`Theme::number_field`](../src/components/fields/number.rs) | [Fields](../examples/catalog/fields.rs) | [Test](../tests/runtime/fields/number.rs) |
| [`option-card`](../../kit/src/ready/option-card.ts) | [`Theme::option_card`](../src/components/collections/option_card.rs) | [Collections](../examples/catalog/collections.rs) | [Test](../tests/runtime/collections/choices.rs) |
| [`otp-field`](../../kit/src/ready/otp-field.ts) | [`Theme::otp_field`](../src/components/fields/otp_field.rs) | [Fields](../examples/catalog/fields.rs) | [Test](../tests/runtime/fields/otp_field.rs) |
| [`pagination`](../../kit/src/ready/pagination.ts) | [`Theme::pagination`](../src/components/navigation/pagination.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/navigation.rs) |
| [`password-input`](../../kit/src/ready/password-input.ts) | [`Theme::password_input`](../src/components/fields/password_input.rs) | [Fields](../examples/catalog/fields.rs) | [Test](../tests/runtime/fields/text.rs) |
| [`popover`](../../kit/src/ready/popover.ts) | [`Theme::popover`](../src/components/popover.rs) | [Surfaces](../examples/catalog/surfaces.rs) | [Test](../tests/runtime/overlays.rs) |
| [`progress`](../../kit/src/ready/progress.ts) | [`Theme::progress`](../src/components/feedback/loading.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/feedback.rs) |
| [`radio-list`](../../kit/src/ready/radio-list.ts) | [`Theme::radio_list`](../src/components/collections/radio_list.rs) | [Collections](../examples/catalog/collections.rs) | [Test](../tests/runtime/collections/choices.rs) |
| [`rating`](../../kit/src/ready/rating.ts) | [`Theme::rating`](../src/components/colors/rating.rs) | [Colors](../examples/catalog/colors.rs) | [Test](../tests/runtime/colors.rs) |
| [`resizable`](../../kit/src/ready/resizable.ts) | [`Theme::resizable`](../src/components/panels/resizable.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/panels.rs) |
| [`search`](../../kit/src/ready/search.ts) | [`Theme::search`](../src/components/fields/search.rs) | [Fields](../examples/catalog/fields.rs) | [Test](../tests/runtime/fields/search.rs) |
| [`segment-bar`](../../kit/src/ready/segment-bar.ts) | [`Theme::segment_bar`](../src/components/data/lists.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/data.rs) |
| [`segmented-control`](../../kit/src/ready/segmented-control.ts) | [`Theme::segmented`](../src/components/segmented_control.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/segmented_control.rs) |
| [`select`](../../kit/src/ready/select.ts) | [`Theme::select`](../src/components/select.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/select.rs) |
| [`separator`](../../kit/src/ready/separator.ts) | [`Theme::separator`](../src/components/display.rs) | [Surfaces](../examples/catalog/surfaces.rs) | [Test](../tests/runtime/display.rs) |
| [`settings`](../../kit/src/ready/settings.ts) | [`Theme::settings_row`](../src/components/display/settings.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/display.rs) |
| [`sheet`](../../kit/src/ready/sheet.ts) | [`Theme::sheet`](../src/components/panels/sliding.rs) | [Surfaces](../examples/catalog/surfaces.rs) | [Test](../tests/runtime/panels.rs) |
| [`skeleton`](../../kit/src/ready/skeleton.ts) | [`Theme::skeleton`](../src/components/feedback/loading.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/feedback.rs) |
| [`slider`](../../kit/src/ready/slider.ts) | [`Theme::slider`](../src/components/slider.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/slider.rs) |
| [`spinner`](../../kit/src/ready/spinner.ts) | [`Theme::spinner`](../src/components/feedback/loading.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/feedback.rs) |
| [`stack`](../../kit/src/ready/stack.ts) | [`stack`](../src/foundation/layout.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/layout.rs) |
| [`statistic`](../../kit/src/ready/statistic.ts) | [`Theme::statistic`](../src/components/data/figure.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/data.rs) |
| [`steps`](../../kit/src/ready/steps.ts) | [`Theme::steps`](../src/components/data/steps.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/data.rs) |
| [`svg-icon`](../../kit/src/ready/svg-icon.ts) | [`Theme::svg_icon`](../src/components/display.rs) | [Project](../examples/catalog/project.rs) | [Test](../tests/runtime/display.rs) |
| [`switch`](../../kit/src/ready/switch.ts) | [`Theme::switch`](../src/components/toggle/switch.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/controls.rs) |
| [`table`](../../kit/src/ready/table.ts) | [`Theme::table`](../src/components/collections/table.rs) | [Collections](../examples/catalog/collections.rs) | [Test](../tests/runtime/collections/table.rs) |
| [`tabs`](../../kit/src/ready/tabs.ts) | [`Theme::tabs`](../src/components/tabs.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/tabs.rs) |
| [`text`](../../kit/src/ready/text.ts) | [`Theme::text`](../src/foundation/typography.rs) | [Actions](../examples/catalog/actions.rs) | [Test](../tests/runtime/layout.rs) |
| [`text-area`](../../kit/src/ready/text-area.ts) | [`Theme::text_area`](../src/components/fields/text_area.rs) | [Fields](../examples/catalog/fields.rs) | [Test](../tests/runtime/fields/text.rs) |
| [`text-field`](../../kit/src/ready/text-field.ts) | [`Theme::text_field`](../src/components/text_field.rs) | [Workspace](../examples/catalog/workspace.rs) | [Test](../tests/runtime/text_field.rs) |
| [`time-field`](../../kit/src/ready/time-field.ts) | [`Theme::time_field`](../src/components/fields/date_time.rs) | [Fields](../examples/catalog/fields.rs) | [Test](../tests/runtime/fields/date_time.rs) |
| [`toast`](../../kit/src/ready/toast.ts) | [`Theme::toast`](../src/components/feedback/toast.rs) | [Surfaces](../examples/catalog/surfaces.rs) | [Test](../tests/runtime/feedback.rs) |
| [`toggle-button`](../../kit/src/ready/toggle-button.ts) | [`Theme::toggle_button`](../src/components/collections/toggle_button.rs) | [Collections](../examples/catalog/collections.rs) | [Test](../tests/runtime/collections/choices.rs) |
| [`toggle-group`](../../kit/src/ready/toggle-group.ts) | [`Theme::toggle_group`](../src/components/collections/toggle_button.rs) | [Collections](../examples/catalog/collections.rs) | [Test](../tests/runtime/collections/choices.rs) |
| [`tooltip`](../../kit/src/ready/tooltip.ts) | [`Theme::tooltip`](../src/components/tooltip.rs) | [Surfaces](../examples/catalog/surfaces.rs) | [Test](../tests/runtime/overlays.rs) |
| [`tracker`](../../kit/src/ready/tracker.ts) | [`Theme::tracker`](../src/components/data/tracker.rs) | [Insights](../examples/catalog/insights.rs) | [Test](../tests/runtime/data.rs) |
| [`virtualized-listbox`](../../kit/src/ready/virtualized-listbox.ts) | [`Theme::virtualized_listbox`](../src/components/collections/virtualized_listbox.rs) | [Collections](../examples/catalog/collections.rs) | [Test](../tests/runtime/collections/listbox.rs) |
