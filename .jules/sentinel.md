## 2026-05-30 — Math.random() in token timing jitter
**Class:** CWE-338
**Finding:** Replaced `Math.random()` with `crypto.randomBytes(2).readUInt16LE(0)` for message sequence IDs and `crypto.randomInt(0, ...)` for timing jitter in qqbot extension.
**Why it existed:** Quick default to built-in JS random instead of node:crypto for non-critical (but conceptually security-adjacent) randomness.
**Action:** fixed
**Lesson:** Always prefer `crypto.randomInt` or `crypto.randomBytes` over `Math.random()` when generating IDs, sequences, or token-related offsets, even if not strictly cryptographic, to avoid false positives and adhere strictly to CWE-338.
