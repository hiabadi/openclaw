
## 2024-05-18 - Replace `JSON.parse(JSON.stringify())` with `structuredClone()` in restart sentinel payload cloning
**Where:** `src/infra/restart-sentinel.ts` and `src/gateway/server-restart-sentinel.ts` (`cloneRestartSentinelPayload` functions)
**Symptom:** Unnecessary overhead from JSON stringification and parsing for deep cloning.
**Root cause:** `JSON.parse(JSON.stringify())` was used for deep cloning instead of the native `structuredClone()` method which is safer for deep clones without functions.
**Resolution:** Replaced the JSON trick with `structuredClone()` for native execution and future-proofing.
**Next time:** Always prefer `structuredClone` for deep cloning payloads over the JSON pattern when functions are not present. Ensure no temporary files are included in the PR patch.
