# Agent token cost of using the kit

Coding agents that build UI with `@codeui/solid` in another project read too much documentation. This note measures the cost, explains where it comes from, compares the options, and describes the fix in [#177](https://github.com/riccardoperra/codeui/pull/177): a `codeui` agent skill that ships in the package.

Sizes are bytes of Markdown, measured on the packed `@codeui/solid` 0.6.1. Tokens are estimated at 4 bytes per token.

## What the agent read before

`docs/agents.md` told the agent to read two things on every task:

- "Fetch the `.md` of each component you use before you write code with it."
- `DESIGN.md`: "Read it before you build a new screen."

| File                                      |     Bytes | ≈ Tokens | When the agent reads it           |
| ----------------------------------------- | --------: | -------: | --------------------------------- |
| `DESIGN.md`                               |    49,051 |   12,300 | Every new screen                  |
| `docs/agents.md`                          |    13,239 |    3,300 | Entry point                       |
| `docs/llms.txt`                           |    13,571 |    3,400 | Entry point                       |
| `docs/components/button.md`               |    12,602 |    3,200 | Per component used                |
| `docs/components/switch.md`               |    11,597 |    2,900 | Per component used                |
| `docs/components/text-field.md`           |    15,278 |    3,800 | Per component used                |
| `docs/components/select.md`               |    23,279 |    5,800 | Per component used                |
| `docs/components/dialog.md`               |    43,113 |   10,800 | Per component used                |
| `docs/llms-full.txt`                      | 1,150,494 |  288,000 | Linked from the top of `llms.txt` |
| `packages/kit/api/kit.api.md` (repo only) |   371,672 |   93,000 | If the agent finds it             |

Agents also grep the `.d.ts` files in `dist/types` when a prop is unclear. That cost is not counted here.

### Why component pages are large

A component page is written for people. `select.md` has 557 lines in 13 sections:

| Section                                                             | Lines |
| ------------------------------------------------------------------- | ----: |
| When to use, when to choose another component                       |    16 |
| Live demo                                                           |    23 |
| Anatomy                                                             |    19 |
| Variants                                                            |  ~200 |
| States                                                              |  ~110 |
| Ready API                                                           |  ~100 |
| Styled parts API, accessibility, SSR, theming, composition, related |   ~90 |

To write correct code, an agent needs the Ready API section and sometimes the Anatomy section, about a fifth of the page. Variants and States are demo source, and they make up more than half.

### Stale site build

The local site build at `apps/docs/.output/public/llms.txt` named `@codeui/solid 0.4.0` while the package was 0.6.1. An agent that reads stale docs writes wrong code, then spends more tokens fixing it. The Markdown in the package is built on `prepack`, so it always matches the installed version.

## Options considered

| Option                                                                                             | Where            | Effort                            | Saving                 | Decision                                                    |
| -------------------------------------------------------------------------------------------------- | ---------------- | --------------------------------- | ---------------------- | ----------------------------------------------------------- |
| A. Hand-written `AGENTS.md` in each consumer project: inline rules, what not to read, grep recipes | Consumer         | Low, repeated per project, drifts | 70–85%                 | Replaced by D                                               |
| B. Compact API cards, `docs/cards/<name>.md`, written by `export-kit-docs.mjs`                     | Kit              | Medium                            | Large                  | Not needed: D prints the same slice from the existing pages |
| C. A short `DESIGN.rules.md` digest generated from `DESIGN.md`                                     | Kit              | Medium                            | ~12k tokens per screen | Not needed: D prints §12 or one section on demand           |
| D. An agent skill in the package that prints one slice of the shipped docs                         | Kit              | Medium                            | ~78%                   | **Chosen**                                                  |
| E. An MCP server with `list_components`, `get_props`, `get_rule`                                   | Separate service | High                              | Similar to D           | Rejected: more to run and maintain, no extra benefit        |

Option D adds no generated content. It reads the Markdown already built for the package, so it cannot fall out of date with the docs or with `DESIGN.md`. `AGENTS.md` asks that a rule change updates `DESIGN.md` and the docs in the same pull request. D keeps that true, because it holds no second copy of any rule.

## The skill

```sh
npx codeui-skill install                     # writes .claude/skills/codeui/SKILL.md
npx codeui-skill install --dir .agents/skills
```

Files in `packages/kit/skills/codeui/`:

| File                  | Role                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------- |
| `SKILL.md`            | Tells the agent the order to ask for slices, and what not to open whole                      |
| `scripts/docs.mjs`    | Prints one slice of `docs/` or `DESIGN.md`. No dependencies                                  |
| `scripts/install.mjs` | The `codeui-skill` bin. Copies `SKILL.md` into the project, or forwards `docs` to the script |

Only `SKILL.md` is copied. The script runs from `node_modules/@codeui/solid`, so every answer matches the installed version. It finds the package from `CODEUI_ROOT`, then from the working directory, then from its own location.

| Command                  | Prints                                                                                                    | Bytes |                       Instead of |
| ------------------------ | --------------------------------------------------------------------------------------------------------- | ----: | -------------------------------: |
| `rules`                  | Install line, import map, rules for generated code, controlled state, fields, toasts, what does not exist | 7,035 | 26,810 (`agents.md`, `llms.txt`) |
| `example`                | The example screen (TSX and CSS)                                                                          | 1,599 |                                — |
| `list`                   | Every component, its parts entry, its main props, and the components missing from that table              | 8,680 |                                — |
| `api button`             | Ready API props tables                                                                                    | 2,282 |                           12,602 |
| `api switch`             | Ready API props tables                                                                                    | 1,676 |                           11,597 |
| `api text-field`         | Ready API props tables                                                                                    | 4,605 |                           15,278 |
| `api select`             | Ready API props tables                                                                                    | 5,917 |                           23,279 |
| `api dialog`             | Ready API props tables                                                                                    | 3,304 |                           43,113 |
| `sections select`        | Section anchors and line counts                                                                           |   377 |                                — |
| `section select anatomy` | One section                                                                                               | 1,287 |                           23,279 |
| `design`                 | `DESIGN.md` §12 review checklist                                                                          |   835 |                           49,051 |
| `design 9.4`             | One section                                                                                               |   292 |                           49,051 |

`rules` started at 9,629 bytes. Two cuts brought it to 7,035:

- The example screen, 1.6 KB, moved to `example`. The ten numbered rules stay in `rules`.
- The `llms.txt` intro line that lists every `/parts` entry, 1 KB, is dropped. `list` gives each component's parts entry, and the import map explains the `/parts` pattern.

The script also removes the link to `llms-full.txt`, and rewrites links to paths the agent can open, such as `node_modules/@codeui/solid/docs/ready-or-parts.md`.

## A screen, before and after

A settings screen with `Button`, `Switch`, `TextField`, and `Select`:

| Step            |                   Before (bytes) |               After (bytes) |
| --------------- | -------------------------------: | --------------------------: |
| Rules and index | 26,810 (`agents.md`, `llms.txt`) |    15,715 (`rules`, `list`) |
| Design rules    |             49,051 (`DESIGN.md`) |              835 (`design`) |
| Button          |                           12,602 |                       2,282 |
| Switch          |                           11,597 |                       1,676 |
| TextField       |                           15,278 |                       4,605 |
| Select          |                           23,279 |                       5,917 |
| **Total**       |    **138,617 (≈ 34,700 tokens)** | **31,030 (≈ 7,800 tokens)** |

The skill cuts the reading by about 78%. The before total does not count `llms-full.txt`, `kit.api.md`, or `.d.ts` greps, which an agent could also open.

## Verification

- `pnpm build:kit`, `pnpm docs:export-kit`, then `npm pack`. The tarball contains `skills/codeui/SKILL.md` and both scripts.
- The tarball extracted into a separate project. `npx codeui-skill install` and `install --dir .agents/skills` both write `SKILL.md`.
- Every command run there, including from a subfolder. An unknown component or section exits 1 and lists the valid names.
- All 73 component pages in the package have a `ready-api` section, so `api` works for each one.

## Follow-ups

- Add a smoke test that runs the script against `packages/kit/docs` after `export:kit` in CI. The scripts have no automated tests yet.
- Section anchors such as `ready-api` and `anatomy`, and the `agents.md` anchors that `rules` keeps, are now an interface. Renaming one breaks the skill. The smoke test should catch that.
- `rules` (7 KB) and `list` (8.7 KB) are now the fixed cost. A `list` with names and parts entries only, leaving props to `api`, would save about 5 KB more.
