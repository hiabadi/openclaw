## 2024-07-02 — Avoid array allocation for membership checks
**Where:** Various locations (`extensions/tlon/src/monitor/utils.ts`, `src/media/document-extractors.runtime.ts`, `extensions/signal/src/config-schema.test.ts`, `src/agents/cli-credentials.test.ts`)
**Symptom:** Unnecessary O(n) array allocation and multi-pass iteration.
**Root cause:** Using `.map(...).some(...)` or `.map(...).includes(...)` instead of a single `.some(...)`.
**Resolution:** Replaced the pattern with `.some(...)` which short-circuits and avoids allocations.
**Next time:** Always use `.some(...)` directly on the original array instead of mapping it first.
