## 2026-06-16 - [Avoid intermediate array allocation on mapped membership checks]
**Where:** src/agents/cli-credentials.test.ts, src/media/document-extractors.runtime.ts
**Symptom:** Unnecessary array allocation in hot paths.
**Root cause:** Using `.map(...).includes(...)` allocates a full array before checking membership.
**Resolution:** Replaced with `.some(...)` to allow short-circuiting and prevent array allocation.
**Next time:** Actively look for `map` followed by `includes` or `indexOf` and refactor to `some`.
