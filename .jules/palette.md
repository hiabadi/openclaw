## 2024-07-02 — Accessible clickable list items
**Type:** a11y
**Insight:** `list-item-clickable` elements lack `role="button"` and keyboard navigation support (`tabindex="0"`, Enter/Space key handling).
**Where:** `ui/src/ui/views/skills.ts`, `ui/src/ui/views/cron.ts`, `ui/src/ui/views/usage-render-overview.ts`, etc.
**Action next time:** When finding `list-item-clickable` divs, add `role="button"`, `tabindex="0"`, and a `@keydown` handler to map Enter/Space to the `@click` action.
