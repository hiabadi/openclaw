## 2026-05-12 - Fix DOM XSS via innerHTML in template.js
**Vulnerability:** Use of innerHTML assignment to save and restore elements.
**Learning:** Assigning elements to innerHTML allows the browser to reparse and execute malicious tags. Always use textContent and appendChild to save and restore nodes.
**Prevention:** Avoid using innerHTML where possible, especially when re-inserting user-generated or potentially modified data, instead manipulate child nodes directly.
