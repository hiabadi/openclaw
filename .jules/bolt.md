## 2024-06-24 - Array Map vs Some allocation bottleneck
**Where:** `extensions/tlon/src/monitor/utils.ts` in `isGroupInviteAllowed`
**Symptom:** Unnecessary full map allocation and iteration when searching for a match.
**Root cause:** Pattern `arr.map(fn).some(matchFn)` allocates an intermediate array and iterates the whole array rather than taking advantage of `some`'s short-circuit capability.
**Resolution:** fixed - folded the `fn` into the `matchFn` via `arr.some((item) => matchFn(fn(item)))`, eliminating memory allocation overhead and speeding up resolution when items match early.
**Next time:** Standard grep for `\.map\(.*\)\.some\(` should quickly flag this class of algorithm bottleneck across the code base.
