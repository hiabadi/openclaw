## 2026-06-18 — Missing frontmatter in Markdown files
**Surface:** docs/
**Insight:** Files inside `docs/` lacking valid YAML front matter cause the `scripts/docs-list.js` script to report 'missing front matter' errors. These errors occur because Mintlify requires a `title` and `summary` (and locally `read_when`) at the start of each file.
**Constraint / convention:** Mintlify docs must have front matter. English titles added to markdown front matter must also be present in `docs/.i18n/glossary.zh-CN.json` to pass the `pnpm docs:check-i18n-glossary` check.
**Next time:** Before validating docs, always make sure that the newly added front matter `title` is strictly synced in the translation glossary JSON.
