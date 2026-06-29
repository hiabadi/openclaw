import { describe, expect, it } from "vitest";
import {
  deriveSessionChatTypeFromKey,
  deriveSessionChatTypeFromScopedKey,
} from "./session-chat-type-shared.js";

describe("session-chat-type-shared", () => {
  describe("deriveSessionChatTypeFromScopedKey", () => {
    it("identifies group", () => {
      expect(deriveSessionChatTypeFromScopedKey("group:123")).toBe("group");
      expect(deriveSessionChatTypeFromScopedKey("group")).toBe("group");
      expect(deriveSessionChatTypeFromScopedKey("agent:main:group:123")).toBe("group");
    });

    it("identifies channel", () => {
      expect(deriveSessionChatTypeFromScopedKey("channel:123")).toBe("channel");
      expect(deriveSessionChatTypeFromScopedKey("agent:main:channel:123")).toBe("channel");
    });

    it("identifies direct/dm", () => {
      expect(deriveSessionChatTypeFromScopedKey("direct:123")).toBe("direct");
      expect(deriveSessionChatTypeFromScopedKey("dm:123")).toBe("direct");
      expect(deriveSessionChatTypeFromScopedKey("agent:main:dm:123")).toBe("direct");
    });

    it("identifies built-in legacy group", () => {
      expect(deriveSessionChatTypeFromScopedKey("group:something")).toBe("group");
    });

    it("falls back to legacy derivers", () => {
      const deriver = (key: string) => (key.includes("legacy") ? "channel" as const : undefined);
      expect(deriveSessionChatTypeFromScopedKey("some:legacy:key", [deriver])).toBe("channel");
      expect(deriveSessionChatTypeFromScopedKey("some:other:key", [deriver])).toBe("unknown");
    });

    it("returns unknown for unrecognized keys", () => {
      expect(deriveSessionChatTypeFromScopedKey("unknown:123")).toBe("unknown");
      expect(deriveSessionChatTypeFromScopedKey("")).toBe("unknown");
    });
  });

  describe("deriveSessionChatTypeFromKey", () => {
    it("handles null/undefined/empty", () => {
      expect(deriveSessionChatTypeFromKey(null)).toBe("unknown");
      expect(deriveSessionChatTypeFromKey(undefined)).toBe("unknown");
      expect(deriveSessionChatTypeFromKey("")).toBe("unknown");
      expect(deriveSessionChatTypeFromKey("   ")).toBe("unknown");
    });

    it("normalizes case", () => {
      expect(deriveSessionChatTypeFromKey("GROUP:123")).toBe("group");
      expect(deriveSessionChatTypeFromKey("Channel:123")).toBe("channel");
      expect(deriveSessionChatTypeFromKey("DM:123")).toBe("direct");
    });

    it("parses agent session key", () => {
      expect(deriveSessionChatTypeFromKey("agent:main:group:123")).toBe("group");
      expect(deriveSessionChatTypeFromKey("agent:other:channel:123")).toBe("channel");
    });

    it("falls back to legacy derivers", () => {
      const deriver = (key: string) => (key.includes("legacy") ? "channel" as const : undefined);
      expect(deriveSessionChatTypeFromKey("agent:main:legacy:key", [deriver])).toBe("channel");
      expect(deriveSessionChatTypeFromKey("legacy:key", [deriver])).toBe("channel");
    });
  });
});
