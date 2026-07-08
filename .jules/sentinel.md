## 2025-02-14 — Command injection via cmd.exe in cross-platform paths
**Class:** CWE-78 Command Injection
**Finding:** Unsafe `shell: true` and direct `spawn("cmd.exe", ...)` usage on Windows platforms to wrap scripts.
**Why it existed:** Fallbacks for restarting services and wrapping executable paths required `.cmd`/`.bat` resolution that historically relied on the OS shell, which is inherently vulnerable to untrusted argv injection.
**Action:** fixed
**Lesson:** Always use `resolveWindowsSpawnProgram({ allowShellFallback: false })` and `materializeWindowsSpawnProgram` instead of passing `shell: true` or manually calling `cmd.exe /c`. Cross-platform modules must correctly fallback without breaking Linux/macOS users.
