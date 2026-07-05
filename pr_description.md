## 💡 What
This PR adds keyboard accessibility (Enter/Space) and a visual focus ring to interactive list items utilizing the `.list-item-clickable` class, specifically targeting the Skills and Cron views.

## 🎯 Why
These interactive list items acted as buttons (having an `@click` handler to open details) but lacked keyboard navigability or visible focus states, meaning keyboard-only and assistive tech users could not operate or perceive them. This resolves WCAG 2.1 SC 2.1.1 Keyboard and 2.4.7 Focus Visible.

## ♿ Accessibility
- WCAG criterion: 2.1.1 Keyboard, 2.4.7 Focus Visible
- Keyboard: Users can now Tab to focus `.list-item-clickable` elements and press Enter or Space to activate them (opening the detail view). Pressing Space prevents the default page scroll.
- Screen reader: Announces as a "button" due to the added `role="button"` and is focusable.
- Contrast: N/A
- Reduced motion: N/A

## 📸 Before / After
Before, hitting Tab would bypass these list items entirely, and they had no visual focus ring. Now, Tab targets the elements, displaying the standard crimson `--focus-ring`, and they are fully functional via the keyboard.

## ✅ Verification
- [x] Lint / typecheck pass
- [x] Tests pass
- [x] Keyboard nav verified
- [x] No new dependencies
- [x] Uses existing design tokens / utility classes only

## 🔁 Follow-ups
None for this PR; `.list-item-clickable` components are now properly accessible.
