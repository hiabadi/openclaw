import { describe, expect, it } from "vitest";
import { evaluateToolAvailability } from "./availability.js";
import type { ToolDescriptor } from "./types.js";

const baseDescriptor: ToolDescriptor = {
  name: "example",
  description: "Example tool",
  inputSchema: { type: "object" },
  owner: { kind: "core" },
  executor: { kind: "core", executorId: "example" },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

describe("evaluateToolAvailability", () => {
  it("treats descriptors without signals as available", () => {
    expect(evaluateToolAvailability({ descriptor: baseDescriptor })).toStrictEqual([]);
  });

  it("evaluates auth, env, config, plugin, and context signals from data only", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: {
        allOf: [
          { kind: "auth", providerId: "openai" },
          { kind: "env", name: "OPENAI_API_KEY" },
          { kind: "config", path: ["plugins", "entries", "demo", "config"], check: "non-empty" },
          { kind: "plugin-enabled", pluginId: "demo" },
          { kind: "context", key: "channel", equals: "telegram" },
        ],
      },
    };

    expect(
      evaluateToolAvailability({
        descriptor,
        context: {
          authProviderIds: new Set(["openai"]),
          env: { OPENAI_API_KEY: "set" },
          config: { plugins: { entries: { demo: { config: { mode: "local" } } } } },
          enabledPluginIds: new Set(["demo"]),
          values: { channel: "telegram" },
        },
      }),
    ).toStrictEqual([]);
  });

  it("handles missing resolver or resolver returning false for available check", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: {
        kind: "config",
        path: ["tools", "example"],
        check: "available",
      },
    };

    // missing resolver
    expect(
      evaluateToolAvailability({
        descriptor,
        context: {
          config: { tools: { example: "some-value" } },
        },
      })
    ).toEqual([
      {
        reason: "config-missing",
        signal: { kind: "config", path: ["tools", "example"], check: "available" },
        message: "Missing config path: tools.example",
      },
    ]);

    // resolver returns false
    expect(
      evaluateToolAvailability({
        descriptor,
        context: {
          config: { tools: { example: "some-value" } },
          isConfigValueAvailable: () => false,
        },
      })
    ).toEqual([
      {
        reason: "config-missing",
        signal: { kind: "config", path: ["tools", "example"], check: "available" },
        message: "Missing config path: tools.example",
      },
    ]);
  });

  it("handles context signal without values object", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { kind: "context", key: "channel", equals: "telegram" },
    };

    expect(evaluateToolAvailability({ descriptor })).toEqual([
      {
        reason: "context-mismatch",
        signal: { kind: "context", key: "channel", equals: "telegram" },
        message: "Context value did not match: channel",
      },
    ]);
  });

  it("handles anyOf containing empty inner arrays", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { anyOf: [{ allOf: [] }] },
    };
    expect(evaluateToolAvailability({ descriptor })).toEqual([
      {
        reason: "unsupported-signal",
        message: "Empty availability allOf group",
      },
    ]);
  });

  it("handles invalid deep expressions in anyOf", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { anyOf: [{ invalid: true } as any] },
    };
    expect(evaluateToolAvailability({ descriptor })).toEqual([
      {
        reason: "unsupported-signal",
        message: "Unsupported availability expression",
      },
    ]);
  });

  it("returns deterministic diagnostics for missing signals", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: {
        allOf: [
          { kind: "auth", providerId: "openai" },
          { kind: "env", name: "OPENAI_API_KEY" },
          { kind: "config", path: ["plugins", "entries", "demo", "config"], check: "non-empty" },
          { kind: "plugin-enabled", pluginId: "demo" },
          { kind: "context", key: "channel", equals: "telegram" },
        ],
      },
    };

    expect(
      evaluateToolAvailability({
        descriptor,
        context: {
          authProviderIds: new Set(),
          env: {},
          config: { plugins: { entries: { demo: { config: {} } } } },
          enabledPluginIds: new Set(),
          values: { channel: "discord" },
        },
      }).map((entry) => entry.reason),
    ).toEqual([
      "auth-missing",
      "env-missing",
      "config-missing",
      "plugin-disabled",
      "context-mismatch",
    ]);
  });

  it("does not treat credential config values as available without an injected resolver", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: {
        kind: "config",
        path: ["models", "providers", "openai", "apiKey"],
        check: "available",
      },
    };

    expect(
      evaluateToolAvailability({
        descriptor,
        context: {
          config: {
            models: {
              providers: {
                openai: {
                  apiKey: { source: "env", provider: "default", id: "OPENAI_API_KEY" },
                },
              },
            },
          },
          env: {},
        },
      }).map((entry) => entry.reason),
    ).toEqual(["config-missing"]);
  });

  it("accepts credential config values only through an injected availability resolver", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: {
        kind: "config",
        path: ["models", "providers", "openai", "apiKey"],
        check: "available",
      },
    };

    expect(
      evaluateToolAvailability({
        descriptor,
        context: {
          config: {
            models: {
              providers: {
                openai: {
                  apiKey: { source: "env", provider: "default", id: "OPENAI_API_KEY" },
                },
              },
            },
          },
          env: { OPENAI_API_KEY: "set" },
          isConfigValueAvailable: ({ value, path, signal }) => {
            // Include path and signal to hit 100% statement coverage in availability.ts lines 39-48
            expect(path).toEqual(["models", "providers", "openai", "apiKey"]);
            expect(signal.kind).toEqual("config");
            expect(signal.check).toEqual("available");
            return (
              isRecord(value) &&
              value.source === "env" &&
              value.provider === "default" &&
              value.id === "OPENAI_API_KEY"
            );
          },
        },
      }),
    ).toStrictEqual([]);
  });

  it("does not infer env-template strings as configured credentials", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: {
        kind: "config",
        path: ["models", "providers", "openai", "apiKey"],
        check: "available",
      },
    };

    expect(
      evaluateToolAvailability({
        descriptor,
        context: {
          config: {
            models: {
              providers: {
                openai: { apiKey: "${OPENAI_API_KEY}" },
              },
            },
          },
          env: { OPENAI_API_KEY: "set" },
        },
      }).map((entry) => entry.reason),
    ).toEqual(["config-missing"]);
  });

  it("does not infer ordinary objects with source/provider/id fields as credentials", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: {
        kind: "config",
        path: ["tools", "example"],
        check: "non-empty",
      },
    };

    expect(
      evaluateToolAvailability({
        descriptor,
        context: {
          config: {
            tools: {
              example: { source: "manual", provider: "docs", id: "readme" },
            },
          },
        },
      }),
    ).toStrictEqual([]);
  });

  it("rejects unsupported availability expressions at root", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { invalid: true } as any,
    };
    expect(evaluateToolAvailability({ descriptor })).toEqual([
      {
        reason: "unsupported-signal",
        message: "Unsupported availability expression",
      },
    ]);
  });

  it("handles unsupported availability signal properly", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { kind: "unsupported-signal" } as any,
    };
    expect(evaluateToolAvailability({ descriptor })).toEqual([
      {
        reason: "unsupported-signal",
        signal: { kind: "unsupported-signal" } as any,
        message: "Unsupported availability signal",
      },
    ]);
  });

  it("handles empty arrays or objects in config with non-empty check", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { kind: "config", path: ["tools", "example"], check: "non-empty" },
    };

    expect(evaluateToolAvailability({ descriptor, context: { config: { tools: { example: [] } } } })).toEqual([
      {
        reason: "config-missing",
        signal: { kind: "config", path: ["tools", "example"], check: "non-empty" },
        message: "Missing config path: tools.example",
      },
    ]);

    expect(evaluateToolAvailability({ descriptor, context: { config: { tools: { example: {} } } } })).toEqual([
      {
        reason: "config-missing",
        signal: { kind: "config", path: ["tools", "example"], check: "non-empty" },
        message: "Missing config path: tools.example",
      },
    ]);
  });

  it("handles non-string primitives with non-empty check", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { kind: "config", path: ["tools", "example"], check: "non-empty" },
    };

    expect(evaluateToolAvailability({ descriptor, context: { config: { tools: { example: 123 } } } })).toEqual([]);
    expect(evaluateToolAvailability({ descriptor, context: { config: { tools: { example: true } } } })).toEqual([]);
  });

  it("handles missing config values with exists check", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { kind: "config", path: ["tools", "example"], check: "exists" },
    };

    expect(evaluateToolAvailability({ descriptor, context: { config: { tools: { example: 123 } } } })).toEqual([]);
    expect(evaluateToolAvailability({ descriptor, context: { config: { tools: { example: null } } } })).toEqual([
      {
        reason: "config-missing",
        signal: { kind: "config", path: ["tools", "example"], check: "exists" },
        message: "Missing config path: tools.example",
      },
    ]);
  });

  it("handles empty strings with non-empty check", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { kind: "config", path: ["tools", "example"], check: "non-empty" },
    };

    expect(evaluateToolAvailability({ descriptor, context: { config: { tools: { example: "   " } } } })).toEqual([
      {
        reason: "config-missing",
        signal: { kind: "config", path: ["tools", "example"], check: "non-empty" },
        message: "Missing config path: tools.example",
      },
    ]);
  });

  it("handles context signal without equals specified", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { kind: "context", key: "channel" },
    };

    expect(evaluateToolAvailability({ descriptor, context: { values: { channel: "telegram" } } })).toEqual([]);
    expect(evaluateToolAvailability({ descriptor, context: { values: { } } })).toEqual([
      {
        reason: "context-mismatch",
        signal: { kind: "context", key: "channel" },
        message: "Missing context value: channel",
      },
    ]);
  });

  it("rejects unsupported availability expressions within arrays", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { allOf: [{ invalid: true } as any] },
    };
    expect(evaluateToolAvailability({ descriptor })).toEqual([
      {
        reason: "unsupported-signal",
        message: "Unsupported availability expression",
      },
    ]);
  });

  it("rejects empty allOf arrays", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { allOf: [] },
    };
    expect(evaluateToolAvailability({ descriptor })).toEqual([
      {
        reason: "unsupported-signal",
        message: "Empty availability allOf group",
      },
    ]);
  });

  it("rejects empty anyOf arrays", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: { anyOf: [] },
    };
    expect(evaluateToolAvailability({ descriptor })).toEqual([
      {
        reason: "unsupported-signal",
        message: "Empty availability anyOf group",
      },
    ]);
  });

  it("supports anyOf availability expressions", () => {
    const descriptor: ToolDescriptor = {
      ...baseDescriptor,
      availability: {
        anyOf: [
          { kind: "auth", providerId: "openai" },
          { kind: "env", name: "OPENAI_API_KEY" },
          {
            allOf: [
              { kind: "config", path: ["plugins", "entries", "local"], check: "non-empty" },
              { kind: "plugin-enabled", pluginId: "local" },
            ],
          },
        ],
      },
    };

    expect(
      evaluateToolAvailability({
        descriptor,
        context: {
          authProviderIds: new Set(),
          env: { OPENAI_API_KEY: "set" },
          enabledPluginIds: new Set(),
        },
      }),
    ).toStrictEqual([]);

    expect(
      evaluateToolAvailability({
        descriptor,
        context: {
          authProviderIds: new Set(),
          env: {},
          enabledPluginIds: new Set(),
        },
      }).map((entry) => entry.reason),
    ).toEqual(["auth-missing", "env-missing", "config-missing", "plugin-disabled"]);
  });
});
