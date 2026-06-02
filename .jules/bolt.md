## 2025-06-02 - Avoid JSON.parse/stringify for payload cloning
**Where:** src/infra/restart-sentinel.ts, src/gateway/server-restart-sentinel.ts, extensions/google/transport-stream.ts
**Symptom:** ~490-540ms used when deeply cloning large payload structures via JSON.parse(JSON.stringify(...)) in a tight loop.
**Root cause:** JSON round-tripping is unnecessarily slow compared to the built-in structuredClone.
**Resolution:** fixed - Replaced JSON.parse/stringify with structuredClone for payload copying operations, saving significant runtime without violating deep clone semantics.
**Next time:** Always prefer `structuredClone` for deep cloning over JSON stringify/parse, but be careful not to use manual object spreading unless you are 100% sure it covers all nested objects, otherwise it leaves deep objects passed by reference.
