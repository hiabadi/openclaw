## 2024-06-22 - Optimize array .includes() and .some() usage on mapped arrays
**Where:** src/media/document-extractors.runtime.ts, extensions/tlon/src/monitor/utils.ts
**Symptom:** Unnecessary intermediate array allocation using `.map().includes()` and `.map().some()` patterns on arrays.
**Root cause:** Calling `.map(...)` evaluates the mapping function for all elements and creates a new array before checking it.
**Resolution:** Fixed by replacing `.map(f).includes(v)` with `.some(x => f(x) === v)` and `.map(f).some(p)` with `.some(x => p(f(x)))`, which avoids array allocation and short-circuits.
**Next time:** Look for `.map().includes()` or `.map().some()` in hot paths and proactively replace them with a single `.some()` check.
