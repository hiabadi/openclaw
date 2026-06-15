## 2024-06-15 - Replace array mapping with some for short-circuit evaluation
**Where:** `src/media/document-extractors.runtime.ts` `extractDocumentContent` function
**Symptom:** Unnecessary O(n) memory allocation and exhaustive iteration.
**Root cause:** Using `.map(...).includes(...)` creates an intermediate array of length `n` and traverses the original array multiple times.
**Resolution:** Replaced with `.some(...)` to allow short-circuiting and eliminate the intermediate array allocation.
**Next time:** Look for `.map(...).includes(...)` patterns across the codebase and systematically replace them with `.some(...)` where applicable.
