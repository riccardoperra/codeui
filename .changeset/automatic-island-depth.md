---
"@codeui/inkstone": minor
"@codeui/styles": minor
"@codeui/solid": minor
---

Solid islands now follow their parent automatically. A root uses `main`, nested groups use `default`, and deeper groups use `raised`. Use `inset` for recessed content. Obsidian keeps black on the page and uses a darker main canvas with separate group and inset tokens.

If an outer panel explicitly uses `default`, change it to `main` or omit the variant. Plain CSS and style helpers use explicit levels for nested groups.
