<p>
  <img width="100%" src="codeui.png" alt="CodeUI Monorepo">
</p>

<div align="center">

# CodeUI - [CodeImage](https://github.com/riccardoperra/codeimage) UI Kit

[![pnpm](https://img.shields.io/badge/maintained%20with-pnpm-cc00ff.svg?logo=pnpm)](https://pnpm.io/)

> **Warning** This is Still WIP

</div>

## Choose a kit

Use [`@codeui/solid`](packages/kit) for the web or [`codeui-rune`](packages/rune) for a native Rust desktop app. Both use the [Inkstone design system](packages/kit/DESIGN.md) and have independent component APIs and release schedules.

To try the native snippet editor with Rust installed, run `cargo run --locked -p codeui-rune --example gallery`. The [native guide](packages/rune/README.md) also covers the optional pnpm toolchain, platform requirements, and a standalone app.

## Try packages from a pull request

Use the `pkg.pr.new` install command in the **CodeUI package preview** comment on the pull request. It points to a specific commit. The kit preview includes matching previews of `@codeui/styles` and `@codeui/inkstone` as dependencies. The Solid 2 kit requires both `solid-js@^2` and `@solidjs/web@^2`.

You can also download the `codeui-preview` artifact from the **Package preview** run on the pull request. Extract the ZIP in your consumer project and install all three tarballs together.

```sh
npm install ./.codeui-preview/*.tgz
```

The run summary includes a GitHub CLI command that downloads the tarballs to that directory. The artifact expires after 14 days. Repository maintainers can enable direct install URLs by installing the [pkg.pr.new GitHub App](https://github.com/apps/pkg-pr-new) for CodeUI.

## Project commands

Run these commands from the repository root.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Builds the docs dependencies and starts workspace development tasks. |
| `pnpm build` | Builds the web workspace in dependency order. |
| `pnpm build:kit` | Builds Inkstone, styles, and the Solid kit. |
| `pnpm build:docs` | Builds the docs and the packages and apps it reads. |
| `pnpm native:gallery` | Opens the native Rune example. |
| `pnpm native:check` | Checks native tokens, formatting, Clippy, the library build, and Rune tests. |
| `pnpm test` | Builds the kit and runs package tests and Storybook tests. |
| `pnpm typecheck` | Builds the kit and checks workspace types. |
| `pnpm build-test` | Builds, tests, and checks types across the workspace. |
| `pnpm format` | Formats packages and apps with Prettier. |
| `pnpm changeset` | Creates a changeset. |
| `pnpm version-packages` | Applies changesets and refreshes the lockfile. |
| `pnpm release` | Builds the kit and publishes eligible packages to npm. |
| `pnpm update-deps` | Updates dependencies within their version ranges. |

## Local development

### Web quickstart

1. Install Node.js `^24.15.0` or `>=26.0.0` and the pnpm version pinned in `package.json`.
2. Install dependencies and Chromium from the repository root. Chromium is required for browser tests.

   ```bash
   pnpm install
   pnpm exec playwright install chromium
   ```

3. Start the development environment:

   ```bash
   pnpm run dev
   ```

4. Open the docs at http://localhost:6150 or Storybook at http://localhost:6006.

### What `pnpm run dev` starts

`pnpm dev` builds the packages the docs read, including the Solid kit, the demos, and the example apps. It then runs workspace development tasks in parallel.

| Package                        | Path                 | Service                                   | URL                   |
| ------------------------------ | -------------------- | ----------------------------------------- | --------------------- |
| `@codeui/solid`                | `packages/kit`       | tsdown watches and rebuilds `dist/`.     | No server             |
| `@codeui/docs`                 | `apps/docs`          | Documentation site (Vite, TanStack Start) | http://localhost:6150 |
| `@codeui/examples`             | `apps/examples`      | Example apps (Vite)                       | http://localhost:6160 |
| `@codeui/storybook-playground` | `packages/storybook` | Storybook                                 | http://localhost:6006 |

Before the docs server starts, `apps/docs` also generates its props tables, copies the examples and generates the palette CSS.

`@codeui/styles`, `@codeui/inkstone` and `@codeui/docs-demos` have no `dev` script. After changing styles or Inkstone, run `pnpm build:kit`. After changing a demo, run `pnpm --filter "@codeui/docs-demos..." run build`.

If a port is in use, Vite and Storybook move to the next free port. Check the terminal output for the URL in use.

Open the docs and the examples at `localhost`, not `127.0.0.1`. Vite listens on the address that `localhost` resolves to, which can be the IPv6 address `::1` only.

To start one service only, filter by package name:

```bash
pnpm --filter "@codeui/docs^..." run build
pnpm --filter @codeui/docs dev
```
