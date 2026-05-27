## 2025-02-27 — Flawed innerHTML risk assessment on static strings
**Class:** CWE-79 / XSS Sink Assessment
**Finding:** Evaluated an assignment to `innerHTML` that used a static template string literal without variables or external inputs.
**Why it existed:** Attempted to blindly remove `innerHTML` assignments based solely on a textual match, rather than tracing the taint to verify if the assignment included non-constant input.
**Action:** rejected
**Lesson:** Only target XSS sinks (like `innerHTML =` or `dangerouslySetInnerHTML`) when they clearly involve non-constant input that crosses a trust boundary. Never refactor static template literals purely for the sake of removing the `innerHTML` keyword, as it decreases readability with no security gain.
