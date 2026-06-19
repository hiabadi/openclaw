## 2025-02-20 - Optimize `isGroupInviteAllowed` checking in tlon monitor
**Where:** `extensions/tlon/src/monitor/utils.ts` -> `isGroupInviteAllowed`
**Symptom:** Unnecessary array allocation due to chaining `.map()` before `.some()`. O(N) operations and memory use before checking the predicate.
**Root cause:** Using `.map()` generated an intermediate array of all ships mapped to normalized strings before they were passed to `.some()`, bypassing the fast short-circuiting advantage of `.some()`.
**Resolution:** fixed - moved `normalizeShip` directly into the `.some()` condition to enable immediate short-circuiting and remove the intermediate array allocation.
**Next time:** Look for `.map(...).some(...)`, `.map(...).includes(...)`, or `.map(...).find(...)` chains and consolidate them to immediately invoke the test inside the short-circuiting method.
