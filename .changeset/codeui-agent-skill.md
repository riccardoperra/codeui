---
"@codeui/solid": minor
---

Ship a `codeui` agent skill. `npx codeui-skill install` writes `.claude/skills/codeui/SKILL.md`, which points the agent to `skills/codeui/scripts/docs.mjs`. The script prints only the slice of the bundled docs the agent needs (rules, component list, one component's API, one section, or the design checklist) instead of whole pages.
