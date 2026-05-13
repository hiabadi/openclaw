## 2026-05-13 - Array Initialization Bottleneck
**Learning:** Initializing arrays and mapping them async using `Array.from({ length: N }, () => ...)` is significantly slower (~10-15x) than pre-allocating with `new Array(N)` and utilizing a simple `for` loop in hot paths in V8/Node.js environments.
**Action:** Replace `Array.from({ length: N })` and async maps with `new Array(N)` and standard `for` loops in utility or core functions that might be called frequently or handle high concurrency.
