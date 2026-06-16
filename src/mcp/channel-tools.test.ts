import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it, vi, beforeEach } from "vitest";
import type { OpenClawChannelBridge } from "./channel-bridge.js";
import { getChannelMcpCapabilities, registerChannelMcpTools } from "./channel-tools.js";

describe("channel-tools", () => {
  it("getChannelMcpCapabilities", () => {
    expect(getChannelMcpCapabilities("off")).toBeUndefined();
    const cap = { experimental: { "claude/channel": {}, "claude/channel/permission": {} } };
    expect(getChannelMcpCapabilities("on")).toEqual(cap);
    expect(getChannelMcpCapabilities("auto")).toEqual(cap);
  });

  describe("registerChannelMcpTools", () => {
    let mockServer: McpServer;
    let mockBridge: OpenClawChannelBridge;
    let tools: Record<string, Function>;

    beforeEach(() => {
      tools = {};
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockServer = {
        tool: vi.fn((n, d, s, h) => {
          tools[n] = h;
        }),
      } as any;
      mockBridge = {
        listConversations: vi.fn(),
        getConversation: vi.fn(),
        readMessages: vi.fn(),
        pollEvents: vi.fn(),
        waitForEvent: vi.fn(),
        sendMessage: vi.fn(),
        listPendingApprovals: vi.fn(),
        respondToApproval: vi.fn(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any;
    });

    it("conversation_get", async () => {
      registerChannelMcpTools(mockServer, mockBridge);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi.mocked(mockBridge.getConversation).mockResolvedValue({ sessionKey: "k" } as any);
      expect(await tools["conversation_get"]({ session_key: "k" })).toEqual(
        expect.objectContaining({ content: [{ type: "text", text: "conversation k" }] }),
      );
      vi.mocked(mockBridge.getConversation).mockResolvedValue(undefined);
      expect(await tools["conversation_get"]({ session_key: "m" })).toEqual(
        expect.objectContaining({ isError: true }),
      );
    });

    it("conversations_list", async () => {
      registerChannelMcpTools(mockServer, mockBridge);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi.mocked(mockBridge.listConversations).mockResolvedValue([{ sessionKey: "k" }] as any);
      const res = await tools["conversations_list"]({ limit: 10 });
      expect(mockBridge.listConversations).toHaveBeenCalledWith({ limit: 10 });
      expect(res.structuredContent.conversations).toHaveLength(1);
    });

    it("messages_read", async () => {
      registerChannelMcpTools(mockServer, mockBridge);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi.mocked(mockBridge.readMessages).mockResolvedValue([{ id: "m1" }] as any);
      await tools["messages_read"]({ session_key: "k", limit: 5 });
      expect(mockBridge.readMessages).toHaveBeenCalledWith("k", 5);
      await tools["messages_read"]({ session_key: "k" });
      expect(mockBridge.readMessages).toHaveBeenCalledWith("k", 20);
    });

    it("attachments_fetch", async () => {
      registerChannelMcpTools(mockServer, mockBridge);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi.mocked(mockBridge.readMessages).mockResolvedValue([
        { id: "m1", content: [{ type: "image", mimeType: "image/png" }] },
      ] as any);
      expect(
        (await tools["attachments_fetch"]({ session_key: "k", message_id: "m1", limit: 50 }))
          .structuredContent.attachments.length,
      ).toBe(1);
      expect(mockBridge.readMessages).toHaveBeenCalledWith("k", 50);
      expect(
        (await tools["attachments_fetch"]({ session_key: "k", message_id: "miss" })).isError,
      ).toBe(true);
    });

    it("events_poll", async () => {
      registerChannelMcpTools(mockServer, mockBridge);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi.mocked(mockBridge.pollEvents).mockReturnValue({
        events: [{ cursor: 42 }],
        nextCursor: 42,
      } as any);
      expect(
        (await tools["events_poll"]({ session_key: "k", after_cursor: 10, limit: 5 }))
          .structuredContent.events,
      ).toHaveLength(1);
      expect(mockBridge.pollEvents).toHaveBeenCalledWith({ afterCursor: 10, sessionKey: "k" }, 5);
    });

    it("events_wait", async () => {
      registerChannelMcpTools(mockServer, mockBridge);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi.mocked(mockBridge.waitForEvent).mockResolvedValue({ cursor: 42 } as any);
      expect(
        (await tools["events_wait"]({ session_key: "k", after_cursor: 10, timeout_ms: 1000 }))
          .structuredContent.event.cursor,
      ).toBe(42);
      vi.mocked(mockBridge.waitForEvent).mockResolvedValue(null);
      expect((await tools["events_wait"]({ session_key: "k" })).structuredContent.event).toBeNull();
    });

    it("messages_send", async () => {
      registerChannelMcpTools(mockServer, mockBridge);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi.mocked(mockBridge.sendMessage).mockResolvedValue({ id: "msg-1" } as any);
      expect(
        (await tools["messages_send"]({ session_key: "k", text: "hello" })).content[0].text,
      ).toBe("sent");
    });

    it("permissions", async () => {
      registerChannelMcpTools(mockServer, mockBridge);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi.mocked(mockBridge.listPendingApprovals).mockReturnValue([{ id: "app-1" }] as any);
      expect((await tools["permissions_list_open"]({})).structuredContent.approvals).toHaveLength(
        1,
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      vi.mocked(mockBridge.respondToApproval).mockResolvedValue({ ok: true } as any);
      expect(
        (await tools["permissions_respond"]({ kind: "exec", id: "app-1", decision: "allow-once" }))
          .structuredContent.result.ok,
      ).toBe(true);
    });
  });
});
