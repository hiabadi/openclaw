## 2025-05-30 — Avoid `.map().includes()` for mime type checking in document extractors

**Where:** `src/media/document-extractors.runtime.ts`
**Symptom:** Unnecessary array allocation (`.map()`) followed by full iteration (`.includes()`) on hot paths checking document extractors.
**Root cause:** Developer convenience over performance; mapping creates a new array of strings every time `extractDocumentContent` tries to match an extractor.
**Resolution:** Fixed — Replaced `!extractor.mimeTypes.map((entry) => normalizeLowercaseStringOrEmpty(entry)).includes(mimeType)` with `!extractor.mimeTypes.some((entry) => normalizeLowercaseStringOrEmpty(entry) === mimeType)`.
**Next time:** Watch for `.map(fn).includes(val)` patterns across the codebase and convert them to `.some(val => fn(val) === expected)`.
