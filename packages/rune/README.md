# CodeUI for Rune

Build a Rust desktop app with [Inkstone](../kit/DESIGN.md) controls. [Rune](https://github.com/anomalyco/rune) draws the UI, manages windows and routes input. The app runs without a browser, a webview, or a JavaScript runtime. `@codeui/solid` continues to ship separately for the web.

## Explore the catalog

Start with the [Native guides](../../apps/docs/content/docs/native/index.mdx) in Fumadocs. The [API reference for agents](../../apps/docs/content/docs/native/agents.mdx) lists each constructor and its purpose. The docs site serves the index at `/docs/native/agents.md` and the complete native reference at `/llms-native.txt`.

The [component index](docs/components.md) maps all 80 public ready components in `@codeui/solid` to Rust constructors, examples and tests. The native API uses Rust types and Rune state machines. It covers the component families. Compound parts, CSS classes, DOM events and browser form submission belong to the web API.

With [rustup](https://rustup.rs/) and your platform's native build tools installed, run this from the repository root.

```sh
cargo run --locked -p codeui-rune --example catalog
```

Press **⌘K** on macOS or **Ctrl+K** on Windows and Linux to find a page or jump to a component. Try `date-picker`, `color wheel` or `alert-dialog`. Use the arrow keys to navigate, Return to choose and Escape to dismiss. The page selector moves into the header at narrow widths.

| Page | What to try |
| --- | --- |
| Release | Edit a segmented date, open the calendar, paste a code or drop a file. See [fields](docs/fields.md). |
| Code review | Filter a branch, change diff layout, inspect a virtual list or navigate a grid. See [collections](docs/collections.md). |
| Syntax colors | Change hue, enter a hex value or rate the theme. See [colors](docs/colors.md). |
| Overlays | Compare a popover, dialog, drawer and sheet. Pause a notification by focusing it. |
| Editor | Resize a pane with arrows, toggle preferences and compare selection indicators. |
| Project files | Explore a menubar, focus the star button and press Shift+F10 for its context menu. |
| Build report | Explore a set of results and switch between loading and completed views. |
| Notifications | Compare two ways to edit the same multiple selection. |

The [interaction guide](docs/interaction.md) covers focus, shortcuts, modal layers and notifications. Use `-- --scene surfaces` after the Cargo command to open the overlays page directly.

## Run Snippet Studio

```sh
cargo run --locked -p codeui-rune --example gallery
```

On Linux, install the [Rune runtime libraries](https://github.com/anomalyco/rune/blob/fe9b5cfd5409a32d66958d3ecad4645197ae2c75/crates/rune/README.md#linux-system-packages). Debian and Ubuntu use `libxkbcommon0` and `libwayland-client0`. Add `libxkbcommon-x11-0` for X11 and `mesa-vulkan-drivers` for software Vulkan.

Choose a code sample, edit its filename and adjust the artwork. **Copy image** captures the artwork at 2× and encodes the PNG off the UI thread. The **Snippet actions** menu lets you copy the code or reset the artwork. Press **⌘K** on macOS or **Ctrl+K** on Windows and Linux to search commands. Escape dismisses the menu and restores focus.

On quit, Rune saves the selected sample, artwork settings and appearance under `dev.codeui.snippet-studio` in the platform's preferences directory. Edited filenames stay in memory. Use **Use system appearance** in the command menu to follow the OS theme again.

For an optimized executable, run `cargo build --release --locked -p codeui-rune --example gallery`. Cargo places it in `target/release/examples`. The gallery enables Rune's inspection and capture tools. A library consumer chooses its own tooling.

## Use the crate

The crate is experimental and lives in this checkout. Add a path dependency to your desktop app's `Cargo.toml`, adjusting the path to your copy of CodeUI.

```toml
[dependencies]
codeui-rune = { path = "../codeui/packages/rune" }
```

Use the `rune` and `headless` re-exports to keep the runtime and controls on the same [pinned revision](../../Cargo.toml). Paste this into `src/main.rs` and run `cargo run`.

```rust,no_run
use codeui_rune::{
    Theme, root,
    rune::{self, AppSpec, Cx, El},
};

#[derive(Default)]
struct Counter {
    count: u32,
}

fn view(s: &Counter, cx: &mut Cx<Counter>) -> El {
    let theme = if cx.system_dark() {
        Theme::dark()
    } else {
        Theme::light()
    };
    let content = theme
        .island()
        .center()
        .child(theme.text(format!("Count {}", s.count)))
        .child(
            theme
                .button("increment", "Add one")
                .primary()
                .on_press(|s: &mut Counter| s.count += 1)
                .build(),
        );
    root(content, [])
}

fn main() {
    rune::run(AppSpec::new(
        "Counter",
        (360., 240.),
        Counter::default,
        view,
    ));
}
```

## Compose a view

Give each interactive control a stable key and an accessible name. Keep the value in your app state. The view reads it, and event handlers update it for the next frame.

- Use `stack` and `divider` with Rune's `Orientation` for layout. A theme provides `island`, `group`, `heading`, `text`, and `description`.
- Build buttons, icon buttons, checkboxes, switches, text fields, sliders, tabs and segmented controls from the theme. Rune's headless controls provide keyboard interaction and accessibility.
- Collect overlays in a fresh `Vec<El>` during each view and return `codeui_rune::root(content, overlays)`. Themed selects, dropdown menus, popovers and tooltips return a trigger in the layout. Dialogs and command menus mount in the overlay list. Use `menu_config` and `select_config` for the web kit's default placement and gap. You can also pass a configured Rune builder. See [snippet actions](examples/gallery/actions.rs) for an icon button with a tooltip and dropdown.
- Choose `Theme::new(Scheme::IrisDark)` or another Inkstone scheme and use `.with_density(Density::Compact)` for a tighter desktop layout. Inkstone, Iris and Opal support light and dark. Obsidian is dark only.

### Motion and input

`codeui_rune::root` mounts the overlays and keeps ordinary layout changes immediate. Inkstone controls opt into the [shared motion rules](../kit/DESIGN.md#7-motion). Pointer presses and switches take 120 ms. Selection indicators and small popovers take 160 ms, dialogs take 200 ms, and floating surfaces exit in 120 ms. A popup fades and scales from 0.96 to 1 around its resolved edge, including when a collision flips it above the trigger. It exits toward 0.98. Touch controls keep their full hit area while the surrounding surface scales.

Keyboard navigation and the command menu respond immediately. Call `tx.instant()` in app shortcuts that run outside the view's key handlers. For a custom animated subtree, use Rune's `.animated_changes()` with an explicit motion curve. Rune handles reduced motion for the control tracks. The [gallery appearance code](examples/gallery/appearance.rs) shows how to blend colours without moving the layout.

### Host integration

Rune handles windows, keyboard input, IME, clipboard, system appearance, capture and native file dialogs. `FileField` hands the app file handles and leaves reading and validation to its caller. The app supplies decoded pixels to Image and Avatar, handles link destinations and can connect its own eyedropper to ColorPicker. Use a shared Rust library for other services where one exists. Installers, signing and updates belong to the app.

The crate is pinned to one Rune revision. Include keyboard and screen reader checks on the target OS when shipping an app. Runtime tests exercise the semantics tree and host requests in memory. Desktop permissions, screen reader speech and the actual OS file panel need checks on that platform.

## Develop the kit

Rust consumers use checked-in theme data. Node is needed to regenerate or verify those values. A normal web install skips the Rust toolchain. To opt into [pnpm's experimental Cargo support](https://pnpm.io/cargo), keep `CODEUI_NATIVE` set in the shell for installation and subsequent commands.

```sh
export CODEUI_NATIVE=true
pnpm --filter "@codeui/inkstone" install --frozen-lockfile
pnpm native:check
pnpm native:catalog
pnpm native:gallery
```

In PowerShell use `$env:CODEUI_NATIVE = "true"` for the first line. If you already manage Rust with rustup, leave the variable unset and use the same commands. Cargo resolves Rust dependencies from `Cargo.lock`.

After changing Inkstone, run `pnpm --filter @codeui/inkstone build` and `pnpm native:tokens`. Commit the regenerated [Rust tokens](src/foundation/tokens.rs) with the source change.

`pnpm native:lint` checks generated tokens, component coverage, rustfmt, Clippy and rustdoc links. `pnpm native:check` also builds the library without the example tooling, runs both apps' tests and the component tests, and compiles the examples in this README and the guides.

## Add a component

1. Start with the matching [web component](../kit/src/components/) and [Inkstone specification](../kit/DESIGN.md). Reuse Rune's headless control for interaction, focus and accessibility where one exists.
2. Add a private module in [`src/components/`](src/components/) and declare it in [`components.rs`](src/components.rs). Put the constructor on `Theme`. Re-export a new public builder through [`lib.rs`](src/lib.rs) only when callers need to name it.
3. Keep single-use helpers next to their component. [`src/parts/`](src/parts/) holds shared rendering such as floating surfaces. [`src/foundation/`](src/foundation/) holds theme, layout, typography, motion and generated tokens. Keep app-specific behavior in [`examples/gallery/`](examples/gallery/).
4. Register a matching module in [`tests/runtime/main.rs`](tests/runtime/main.rs) and test the public API through Rune. Include disabled controls, keyboard focus, accessible names, and density where applicable.
5. Add an interactive example in [`examples/catalog/`](examples/catalog/). For a Solid entry, map its subpath to the page and a stable, visible key in [`coverage.mjs`](scripts/coverage.mjs). Run `pnpm native:coverage` and commit the generated index and search data. The catalog tests search each subpath and check that its example is on screen.

6. Add a reference page under `apps/docs/content/docs/native/components`, register it in the sidebar and update the agent index. Run `pnpm native:docs` to type-check the Rust examples against the public crate.

## Test without a window

Rune's `Runtime` runs the same view and event handlers in memory. Give it a viewport and advance its virtual clock in seconds.

```rust
use codeui_rune::{
    Theme, root,
    rune::{Env, Runtime, col},
};

let mut app = Runtime::new(
    false,
    |enabled: &bool, _| {
        let control = Theme::light()
            .switch("lines", "Line numbers", *enabled)
            .on_toggle(|enabled: &mut bool| *enabled = !*enabled)
            .build();
        root(col().child(control), [])
    },
    (320., 120.),
    Env::new(false, 1.),
);
app.frame(0.);
app.click("lines");
app.frame(0.);
assert!(app.state);
```

Run one group with `cargo test --locked -p codeui-rune --test runtime segmented_control`. For timing assertions, use [`support::tap`](tests/support/mod.rs) and advance `frame` by a fraction of the token duration. `Runtime::click` first settles running animations, which can hide interruption bugs. The shared `assert_frame` checks accessibility, clipping, keys and portal placement. Gallery clipboard tests intercept writes before they reach the OS.
