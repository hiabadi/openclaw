## 2024-10-27 — completion-delivery-policy test timeout
**Surface:** `src/auto-reply/reply/completion-delivery-policy.test.ts`
**Insight:** The test timed out because it implicitly loaded massive bundled channel plugins ("discord", "whatsapp") via `getBootstrapChannelPlugin` within `deriveSessionChatType`.
**Pattern / anti-pattern:** Vitest synchronously loading massive bundled files during unit tests causes extreme slowness (60+ seconds per file) and timeouts.
**Next time:** Use `vi.mock("../../channels/plugins/bootstrap-registry.js")` to mock `getBootstrapChannelPlugin` when testing modules that indirectly resolve legacy session chat types.
