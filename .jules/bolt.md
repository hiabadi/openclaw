## 2024-05-18 - Avoid array allocation in Tlon group invite checks
**Where:** extensions/tlon/src/monitor/utils.ts (`isGroupInviteAllowed`)
**Symptom:** Unnecessary creation of an intermediate array (`.map().some()`) when checking if a ship is in an allowlist.
**Root cause:** Code unnecessarily used `.map()` to eagerly normalize all elements before checking `.some()`.
**Resolution:** fixed - Combined normalization into the `.some()` condition to allow short-circuiting and avoid O(N) allocation.
**Next time:** Watch out for chained `.map().some()` or `.map().includes()` on frequently executed authorization or evaluation paths.
