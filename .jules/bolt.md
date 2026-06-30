## 2024-07-01 — Replace `.map().includes()` and `.map().some()` with a single `.some()`
**Where:** `src/media/document-extractors.runtime.ts`, `extensions/tlon/src/monitor/utils.ts`, `src/agents/cli-credentials.test.ts`, `extensions/signal/src/config-schema.test.ts`
**Symptom:** Intermediate array allocations (`.map()`) inside loops.
**Root cause:** Using `.map(...).includes(...)` or `.map(...).some(...)` which requires iterating over the array to build a new one and then iterating again for the check.
**Resolution:** fixed - Rewrote to a single `.some(...)` call, avoiding the intermediate allocation and allowing early termination.
**Next time:** Search for `\.map\s*\([\s\S]*?\)\s*\.(includes|some)\s*\(` early to find these optimization opportunities.
