## 2025-02-20 — Refactor TUI Local Auth Windows Spawn

**Class:** CWE-78 / Command Injection
**Finding:** Unsafe `shell: true` usage in `src/tui/tui.ts` for spawning `.cmd`/`.bat` wrappers on Windows.
**Why it existed:** It was a naive workaround to spawn wrappers that required a shell to execute properly on Windows without realizing the security implications of `shell: true` exposing arguments to cmd.exe injection.
**Action:** fixed
**Lesson:** When spawning processes on Windows, avoid using `shell: true` or `shell: process.platform === 'win32'` to prevent command injection. Instead, use `resolveWindowsSpawnProgram` with `allowShellFallback: false` and `materializeWindowsSpawnProgram` from `openclaw/plugin-sdk/windows-spawn` to safely resolve and construct arguments for Windows executables, shims, and node entrypoints.
