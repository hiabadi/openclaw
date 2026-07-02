## 2024-05-28 — TUI Command Injection Fix
**Class:** CWE-78
**Finding:** Local auth handler for Windows wrapper executables (`.cmd` / `.bat`) was using `spawn` with `shell: true` to bypass Node.js executable resolution logic, exposing arbitrary execution if the command wrapper or args were ever influenced by user input.
**Why it existed:** Quick hack to get Windows `.cmd` execution working during auth flow inside the TUI.
**Action:** fixed
**Lesson:** Used internal `resolveWindowsSpawnProgram` to safely materialize wrapper execution without `shell: true`.
