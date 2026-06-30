## 2025-02-14 — Command Injection Risk in Azure CLI Executions
**Class:** CWE-78 Command Injection
**Finding:** Conditionally enabled `shell: true` for Azure CLI (`az`) process executions (via `execFile`, `execFileSync`, and `spawn`) on Windows in `extensions/microsoft-foundry/cli.ts`.
**Why it existed:** Attempt to resolve `az` (which might be a `.cmd` wrapper on Windows) without failing on the default Node.js Windows execution path.
**Action:** fixed
**Lesson:** Never use `shell: process.platform === "win32"` to resolve command wrappers on Windows. Always use the project's internal SDK `resolveWindowsSpawnProgram` with `allowShellFallback: false` and `materializeWindowsSpawnProgram` from `openclaw/plugin-sdk/windows-spawn` to construct safe, shell-less Windows spawn parameters.
