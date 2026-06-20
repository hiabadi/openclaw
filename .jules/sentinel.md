## 2025-02-14 — Windows local shell command injection in CLI auth
**Class:** CWE-78 Command Injection
**Finding:** Replaced `shell: true` with secure `resolveWindowsSpawnProgram` for `.cmd` shim spawning in `runAuthFlow` (`src/tui/tui.ts`).
**Why it existed:** The code relied on Node.js's `shell: true` option to correctly execute `.bat`/`.cmd` files on Windows. `shell: true` uses `cmd.exe /c`, opening a pathway for command injection via `argv`.
**Action:** fixed
**Lesson:** Never use `shell: true` on Windows, even just to trigger `.cmd` execution. Always use `resolveWindowsSpawnProgram` / `materializeWindowsSpawnProgram` from the plugin SDK to safely resolve and launch the underlying Windows executable.
