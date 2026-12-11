# Agent token cost of using the kit

Coding agents that build UI with `@codeui/solid` in another project read too much documentation. This note records the size of the original docs and explains how the [CodeUI skill](https://github.com/riccardoperra/codeui/pull/177) gives agents a shorter first read.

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

The basic example answers how to import and render the component. The API table and sections on variants, states, and anatomy answer specific follow-up questions.

## Component references

The skill starts at `SKILL.md`. It includes the shared rules and points to `node_modules/@codeui/solid/skills/codeui/references/<component>.md`. Open the index only when choosing a component or looking up its filename.

The kit docs exporter generates each reference from the component page's **When to use** and **Live demo** sections. It links to the API, anatomy, and other relevant sections of the same version's full Markdown. It also generates a review checklist from `DESIGN.md` for screen work.

The original prototype used a CLI to extract specific headings from the shipped Markdown. It reduced the bytes read in a scripted walkthrough. The reference files give agents a direct path to a component's basic usage using their file reader. Both options use the same source pages. The walkthrough measured Markdown size. An end-to-end evaluation would also check whether an agent finds the guidance it needs and produces correct code.
