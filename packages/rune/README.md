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
    Theme,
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
    theme
        .island()
        .center()
        .child(theme.text(format!("Count {}", s.count)))
        .child(
            theme
                .button("increment", "Add one")
                .primary()
                .on_press(|s: &mut Counter| s.count += 1)
                .build(),
        )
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
- Collect overlays in a fresh `Vec<El>` during each view and return `headless::root(content, overlays)`. Themed selects, dropdown menus, popovers and tooltips return a trigger in the layout. Dialogs and command menus mount in the overlay list. See the [gallery](examples/gallery/main.rs) for selection, text editing and command search, or [snippet actions](examples/gallery/actions.rs) for an icon button with a tooltip and dropdown.
- Choose `Theme::new(Scheme::IrisDark)` or another Inkstone scheme and use `.with_density(Density::Compact)` for a tighter desktop layout. Inkstone, Iris and Opal support light and dark. Obsidian is dark only.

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

`pnpm native:lint` checks generated tokens, rustfmt and Clippy. Use Rune's clock and scheduled wakes for deterministic interactions. `pnpm native:check` also builds the library without the gallery features, runs the example and component tests, and compiles the counter above. The tests drive Rune directly and check keyboard focus, pointer input, accessibility, layout, and idle frames. Clipboard tests intercept the write before it reaches the operating system.
