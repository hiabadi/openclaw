## 2024-05-18 — Removed `shell: true` option in local auth spawn
**Class:** CWE-78 (Command Injection)
**Finding:** Spawning `.cmd` or `.bat` CLI wrappers on Windows previously forced `shell: true`.
**Why it existed:** Native `spawn` doesn't resolve `.cmd`/`.bat` extensions without `shell: true`.
**Action:** fixed
**Lesson:** Always use the local `resolveWindowsSpawnProgram` SDK utility to securely invoke Windows scripts instead of relying on `shell: true`.
