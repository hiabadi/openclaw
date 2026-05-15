
## 2025-05-12 - Math.max/Math.min vs Conditionals for Clamping
**Learning:** Benchmarking reveals that in this codebase's execution environment, using ternary conditionals (`value < min ? min : value > max ? max : value`) for `clampNumber` is significantly faster (around 2x) compared to using `Math.max(min, Math.min(max, value))`.
**Action:** Prefer ternary conditionals over nested Math variadic function calls for hot-path math helper functions like clamps.
