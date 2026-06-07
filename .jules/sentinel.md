## 2024-05-24 — Fixed Weak Crypto in Chat Attachment ID Generation
**Class:** CWE-338
**Finding:** Replaced `Math.random()` with `crypto.randomUUID()` in `generateAttachmentId` inside `ui/src/ui/views/chat.ts`.
**Why it existed:** It was previously using a predictable combination of `Date.now()` and `Math.random()` to generate IDs.
**Action:** fixed
**Lesson:** Always use `crypto.randomUUID()` or `crypto.randomBytes()` instead of `Math.random()` when generating identifiers or tokens to ensure unpredictability and security.
