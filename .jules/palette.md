## $(date +%Y-%m-%d) — Added keyboard focus and selection on list items
**Type:** a11y | interaction
**Insight:** `<div class="list-item list-item-clickable" @click=...>` lacked keyboard focus (`tabindex`) and semantic definition (`role`). Also required manual `@keydown` wiring.
**Where:** `ui/src/ui/views/skills.ts`, `ui/src/ui/views/cron.ts`, `ui/src/styles/components.css`
**Action next time:** Ensure interactive components acting as buttons either use `<button>` natively, or explicitly bind `role="button"`, `tabindex="0"`, and space/enter keydown handlers. Add focus styles visually matching the element context.
