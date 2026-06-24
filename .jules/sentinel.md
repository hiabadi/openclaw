## 2025-02-23 — Prevent Command Injection in Windows LSP Spawn
**Class:** CWE-78 Command Injection
**Finding:** `allowShellFallback: true` was used in `spawnLspServerProcess`, mapping arbitrary LSP `command` or `args` directly into shell processes on Windows.
**Why it existed:** It was a convenience feature to execute language servers installed globally via package managers (like `.cmd` wrappers) without explicit programmatic discovery, shifting the resolution burden to the host shell.
**Action:** fixed
**Lesson:** Never configure `allowShellFallback: true` for `resolveWindowsSpawnProgram` if the tool path or arguments cross a trust boundary (like user configuration files). Always enforce explicit command resolution on Windows.
