# CodeUI for Rune

Build a Rust desktop app with [Inkstone](../kit/DESIGN.md) controls. [Rune](https://github.com/anomalyco/rune) draws the UI, manages windows and routes input. The app runs without a browser, a webview, or a JavaScript runtime. `@codeui/solid` continues to ship separately for the web.

## Run the gallery

With [rustup](https://rustup.rs/) and your platform's native build tools installed, run this from the repository root.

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
- Collect overlays in a fresh `Vec<El>` during each view and return `codeui_rune::root(content, overlays)`. Themed selects, dropdown menus, popovers and tooltips return a trigger in the layout. Dialogs and command menus mount in the overlay list. See the [gallery](examples/gallery/main.rs) for selection, text editing and command search, or [snippet actions](examples/gallery/actions.rs) for an icon button with a tooltip and dropdown.
- Choose `Theme::new(Scheme::IrisDark)` or another Inkstone scheme and use `.with_density(Density::Compact)` for a tighter desktop layout. Inkstone, Iris and Opal support light and dark. Obsidian is dark only.

### Motion and input

`codeui_rune::root` mounts the overlays and keeps ordinary layout changes immediate. Inkstone controls opt into the [shared motion rules](../kit/DESIGN.md#7-motion). Pointer presses and switches take 120 ms. Selection indicators and small popovers take 160 ms, dialogs take 200 ms, and floating surfaces exit in 120 ms. At touch density, floating surfaces fade in place to keep hit targets at full size.

Keyboard navigation and the command menu respond immediately. Call `tx.instant()` in app shortcuts that run outside the view's key handlers. For a custom animated subtree, use Rune's `.animated_changes()` with an explicit motion curve. Rune handles reduced motion for the control tracks. The [gallery appearance code](examples/gallery/appearance.rs) shows how to blend colours without moving the layout.

Use Rune for operations it already handles, such as clipboard writes, subtree capture and system appearance. Keep additional OS integrations in the app. A shared Rust library can cover a platform service. Add a target-specific adapter only when the service needs one. Installers, signing and updates belong to the desktop app.

## Develop the kit

Rust consumers use checked-in theme data. Node is needed to regenerate or verify those values. A normal web install skips the Rust toolchain. To opt into [pnpm's experimental Cargo support](https://pnpm.io/cargo), keep `CODEUI_NATIVE` set in the shell for installation and subsequent commands.

```sh
export CODEUI_NATIVE=true
pnpm --filter "@codeui/inkstone" install --frozen-lockfile
pnpm native:check
pnpm native:gallery
```

In PowerShell use `$env:CODEUI_NATIVE = "true"` for the first line. If you already manage Rust with rustup, leave the variable unset and use the same commands. Cargo resolves Rust dependencies from `Cargo.lock`.

After changing Inkstone, run `pnpm --filter @codeui/inkstone build` and `pnpm native:tokens`. Commit the regenerated [Rust tokens](src/foundation/tokens.rs) with the source change.

`pnpm native:lint` checks generated tokens, rustfmt, Clippy and rustdoc links. `pnpm native:check` also builds the library without the gallery features, runs the gallery and component tests, and checks both Rust examples in this README.

## Add a component

1. Start with the matching [web component](../kit/src/components/) and [Inkstone specification](../kit/DESIGN.md). Reuse Rune's headless control for interaction, focus and accessibility where one exists.
2. Add a private module in [`src/components/`](src/components/) and declare it in [`components.rs`](src/components.rs). Put the constructor on `Theme`. Re-export a new public builder through [`lib.rs`](src/lib.rs) only when callers need to name it.
3. Keep single-use helpers next to their component. [`src/parts/`](src/parts/) holds shared rendering such as floating surfaces. [`src/foundation/`](src/foundation/) holds theme, layout, typography, motion and generated tokens. Keep app-specific behavior in [`examples/gallery/`](examples/gallery/).
4. Register a matching module in [`tests/runtime/main.rs`](tests/runtime/main.rs) and test the public API through Rune. Include disabled controls, keyboard focus, accessible names, and density where applicable.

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
