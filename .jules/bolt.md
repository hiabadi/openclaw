## $(date +%Y-%m-%d) - Optimize device pairing scope resolution
**Where:** `src/infra/device-pairing.ts` (`resolveApprovedTokenScopes`)
**Symptom:** `Array.includes` inside `.filter()` caused $O(N \times M)$ complexity when checking if requested scopes were already in the approved baseline.
**Root cause:** Using `Array.includes` inside an array iteration over a separate array creates nested iteration.
**Resolution:** fixed - Converted `approvedBaseline` to a `Set` before the filter loop to achieve $O(1)$ lookups and overall $O(N + M)$ compute time.
**Next time:** Look for `Array.prototype.includes` inside iterative methods like `.filter()`, `.map()`, or `for` loops. If the array being checked via `includes` is stable and has multiple elements, pulling it into a `Set` outside the loop is often a cheap, measurable win.
