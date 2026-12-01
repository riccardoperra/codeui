<p>
  <img width="100%" src="codeui.png" alt="CodeUI Monorepo">
</p>

<div align="center">

# CodeUI - [CodeImage](https://github.com/riccardoperra/codeimage) UI Kit

[![pnpm](https://img.shields.io/badge/maintained%20with-pnpm-cc00ff.svg?logo=pnpm)](https://pnpm.io/)
[![turborepo](https://img.shields.io/badge/built%20with-turborepo-cc00ff.svg?logo=turborepo)](https://turborepo.org/)

> **Warning** This is Still WIP

</div>

## Try packages from a pull request

Use the `pkg.pr.new` install command in the **CodeUI package preview** comment on the pull request. It points to a specific commit. The kit preview includes matching previews of `@codeui/styles` and `@codeui/inkstone` as dependencies. The Solid 2 kit requires both `solid-js@^2` and `@solidjs/web@^2`.

You can also download the `codeui-preview` artifact from the **Package preview** run on the pull request. Extract the ZIP in your consumer project and install all three tarballs together.

```sh
npm install ./.codeui-preview/*.tgz
```

The run summary includes a GitHub CLI command that downloads the tarballs to that directory. The artifact expires after 14 days. Repository maintainers can enable direct install URLs by installing the [pkg.pr.new GitHub App](https://github.com/apps/pkg-pr-new) for CodeUI.

## Project Commands

List of cli commands available from a project root.

To use the commands, first install [pnpm](https://pnpm.io) and install dependencies with `pnpm i`.

```bash
pnpm run dev
# Builds all packages in watch mode, and starts all playgrounds
# turbo run dev --parallel

pnpm run build
# Builds all the packages in the monorepo
# turbo run build --filter=!./playgrounds/*

pnpm run test
# Runs tests for all the packages in the monorepo
# turbo run test --filter=!./playgrounds/*

pnpm run typecheck
# Runs TS typecheck for all the packages in the monorepo
# turbo run typecheck --filter=!./playgrounds/*

pnpm run build-test
# Runs build, typecheck and test commands for all the packages in the monorepo
# "turbo run build test typecheck --filter=!./playgrounds/*

pnpm run format
# Formats the reposotory with prettier
# prettier -w \"packages/**/*.{js,ts,json,css,tsx,jsx,md}\" \"playgrounds/**/*.{js,ts,json,css,tsx,jsx,md}\"

pnpm run changeset
# Creates a changeset
# changeset

pnpm run version-packages
# Applies changesets to bump package versions and update CHANGELOGs
# "changeset version && pnpm i

pnpm run release
# Builds and publishes changed packages to npm
# pnpm run build-test && changeset publish

pnpm run update-deps
# Updates all dependencies in the repository
# taze -w -r && pnpm i
```

## Local development

### Quickstart

1. Install Node.js `^24.11.0` or `>=26.0.0`. Install pnpm `10.x`. The exact version is in the `packageManager` field of `package.json`.
2. Install dependencies from the repository root:

   ```bash
   pnpm i
   ```

3. Start the development environment:

   ```bash
   pnpm run dev
   ```

4. Open the docs at http://localhost:6150 or Storybook at http://localhost:6006.

### What `pnpm run dev` starts

`pnpm run dev` first runs `pnpm build:kit`. This builds `@codeui/solid` and the packages it depends on (`@codeui/styles`, `@codeui/inkstone`). The docs need this build to generate their props tables. Then `turbo run dev --parallel` starts every workspace package that has a `dev` script:

| Package                        | Path                 | Service                                   | URL                   |
| ------------------------------ | -------------------- | ----------------------------------------- | --------------------- |
| `@codeui/solid`                | `packages/kit`       | Rollup in watch mode. Rebuilds `dist/`.   | No server             |
| `@codeui/docs`                 | `apps/docs`          | Documentation site (Vite, TanStack Start) | http://localhost:6150 |
| `@codeui/examples`             | `apps/examples`      | Example apps (Vite)                       | http://localhost:6160 |
| `@codeui/storybook-playground` | `packages/storybook` | Storybook                                 | http://localhost:6006 |

Before the docs server starts, `apps/docs` also generates its props tables, copies the examples and generates the palette CSS.

`@codeui/styles`, `@codeui/inkstone` and `@codeui/docs-demos` have no `dev` script. After you change one of them, run `pnpm build:kit` or `pnpm build` again.

If a port is in use, Vite and Storybook move to the next free port. Check the terminal output for the URL in use.

Open the docs and the examples at `localhost`, not `127.0.0.1`. Vite listens on the address that `localhost` resolves to, which can be the IPv6 address `::1` only.

To start one service only, filter by package name:

```bash
pnpm build:kit
pnpm --filter @codeui/docs dev
```
