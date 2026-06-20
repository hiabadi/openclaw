## 2025-06-20 - Optimize array mapping before short-circuit operations
**Where:** `extensions/tlon/src/monitor/utils.ts` and `src/media/document-extractors.runtime.ts`
**Symptom:** Unnecessary array allocation when mapping over arrays just to immediately call `.some()` or `.includes()`.
**Root cause:** Mapping an array creates a whole new array before doing the lookup check, wasting both memory and losing the short-circuiting advantage of `.some()`.
**Resolution:** fixed - Used `.some()` directly with the transformation mapped inside it, preventing array allocation and stopping iteration upon matching.
**Next time:** Always check `\.map\(.*\)\.(some|includes|every)\(` and transform directly inside the boolean method.
