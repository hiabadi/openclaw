## 2024-06-13 - Replace JSON.parse(JSON.stringify()) with structuredClone()
**Where:** `extensions/google/transport-stream.ts` (cloneGoogleGenerateContentRequest)
**Symptom:** Suboptimal deep cloning of generation requests using `JSON.parse(JSON.stringify())`, which takes ~2000ms for 10k iterations of a deep payload vs ~1200ms using `structuredClone`.
**Root cause:** Using the slower JSON serialization and deserialization methods to copy deep nested `GoogleGenerateContentRequest` objects on the request pipeline hot path.
**Resolution:** Replaced with native `structuredClone()` which is faster for deep payload structures, while ignoring relatively flat payloads where `JSON` might be equivalent or faster.
**Next time:** Continue tracking heavy deep clones via `JSON.parse(JSON.stringify())` on API request/response paths, but ensure a microbenchmark verifies the payload shape benefits from it.
