---
"@codeui/solid": patch
---

Ship the kit docs as Markdown in the package. `docs/llms.txt` indexes one `.md` file per page with relative links, and `docs/llms-full.txt` holds every page in one file. Both are generated from the docs site source on pack, so they match the package version. They are also exported as `@codeui/solid/docs/*`.
