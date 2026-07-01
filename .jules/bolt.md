## 2025-02-28 - Avoid Array Allocation in Hot Filter Loops
**Where:** `src/media/document-extractors.runtime.ts` `extractDocumentContent`
**Symptom:** `array.map(transform).includes(value)` creates a completely new array in memory every time it executes.
**Root cause:** Using `.map` for transformations before a `.includes` check forces a full array allocation and prevents short-circuiting.
**Resolution:** fixed — Replaced `.map().includes()` with a `.some()` expression.
**Next time:** Use ripgrep (`grep -Erl "\.map\(.*\.includes\("`) to identify and replace this anti-pattern with `.some()`.
