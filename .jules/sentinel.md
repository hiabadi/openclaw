## 2025-02-14 — CWE-78 (Command Injection) in Keychain Access
**Class:** CWE-78 (Command Injection)
**Finding:** `readCodexKeychainAuthRecord` and `readClaudeCliKeychainCredentials` in `src/agents/cli-credentials.ts` passed shell commands via template strings and string literals to `execSync`, rather than splitting parameters.
**Why it existed:** The `account` argument concatenated directly into a shell command could be exploited if `codexHome` contained arbitrary characters or spaces. While the Claude keychain name was static, `execFileSync` should be standard practice when running external command-line utilities securely in this repository.
**Action:** fixed
**Lesson:** Always enforce `execFileSync` and explicitly pass executable arguments as an array over using `execSync` with single-string interpolated shell commands when interfacing with the OS.
