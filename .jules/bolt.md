## 2026-06-29 - Replace .map().includes() with .some()
**Where:** `src/agents/cli-credentials.test.ts` and `src/media/document-extractors.runtime.ts`
**Symptom:** Unnecessary array allocations when checking for element existence after transformation.
**Root cause:** Using `.map(...).includes(...)` allocates an intermediate array before scanning it.
**Resolution:** fixed — Replaced with `.some(...)` which lazily evaluates and short-circuits. Added `// perf:` comments.
**Next time:** Use `.some()` immediately when mapping to find a value rather than building an intermediate array.
