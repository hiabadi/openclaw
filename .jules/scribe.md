## 2026-05-12 — Markdown front matter requirements
**Surface:** docs/**/*.md
**Insight:** All Markdown files within `docs/` require front matter fields (`title`, `summary`, and `read_when` as a YAML list) to pass `scripts/docs-list.js`. When adding or editing the English title in the front matter, the exact English title must be mapped in `docs/.i18n/glossary.zh-CN.json` to pass `pnpm docs:check-i18n-glossary`. Avoid mapping English to English (unless the title is a non-translatable filename like `AGENTS.md`).
**Next time:** Always add front matter with `title`, `summary`, and `read_when` to any new or existing `docs/**/*.md` files. Always map the title to Chinese in `docs/.i18n/glossary.zh-CN.json`.
