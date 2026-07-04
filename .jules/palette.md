## $(date +%Y-%m-%d) — Keyboard Operable Lists
**Type:** a11y
**Insight:** Several clickable list-item patterns (e.g. `list-item-clickable`, `session-bar-row`, `daily-bar-wrapper`, `usage-hour-cell`, `cron-job`) were implemented as `div` elements with `@click` handlers but missing keyboard support.
**Where:** `ui/src/ui/views/skills.ts`, `ui/src/ui/views/usage-render-overview.ts`, `ui/src/ui/views/usage-metrics.ts`, `ui/src/ui/views/cron.ts`, and their respective CSS styles.
**Action next time:** When creating custom interactive elements with `@click`, prefer `<button>`. If a `div` must be used for layout reasons, always add `role="button"`, `tabindex="0"`, a `@keydown` handler for Enter and Space (with `e.preventDefault()` for Space), and `:focus-visible { box-shadow: var(--focus-ring); outline: none; }` styling.
