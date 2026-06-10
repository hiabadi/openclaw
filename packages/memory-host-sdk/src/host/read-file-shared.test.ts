import { describe, expect, it } from "vitest";
import { buildMemoryReadResult } from "./read-file-shared.js";

describe("buildMemoryReadResult", () => {
  it("returns full content when within limits", () => {
    const result = buildMemoryReadResult({
      content: "line 1\nline 2\nline 3",
      relPath: "test.md",
      from: 1,
      lines: 3,
    });
    expect(result).toEqual({
      text: "line 1\nline 2\nline 3",
      path: "test.md",
      from: 1,
      lines: 3,
    });
  });

  it("adds continuation notice when maxChars limit is reached but not all requested lines fit", () => {
    const result = buildMemoryReadResult({
      content: "aaaaa\nbbbbb\nccccc\nddddd",
      relPath: "test.md",
      from: 1,
      lines: 4,
      maxChars: 11, // Fits first two lines ("aaaaa\nbbbbb" is 11 chars)
    });
    expect(result).toEqual({
      text: "aaaaa\nbbbbb\n\n[More content available. Use from=3 to continue.]",
      path: "test.md",
      from: 1,
      lines: 2,
      truncated: true,
      nextFrom: 3,
    });
  });

  it("hard truncates a single line if it exceeds maxChars and suggests fallback if allowed", () => {
    const result = buildMemoryReadResult({
      content: "this is a very long line",
      relPath: "test.md",
      from: 1,
      lines: 1,
      maxChars: 10,
      suggestReadFallback: true,
    });
    expect(result).toEqual({
      text: "this is a \n\n[More content available. Requested excerpt exceeded the default maxChars budget. If you need the full raw line, use read on the source file.]",
      path: "test.md",
      from: 1,
      lines: 1,
      truncated: true,
    });
  });

  it("handles empty content", () => {
    const result = buildMemoryReadResult({
      content: "",
      relPath: "test.md",
      from: 2, // beyond bounds to test lines=[] inside fitLinesToCharBudget
    });
    expect(result).toEqual({
      text: "",
      path: "test.md",
      from: 2,
      lines: 0,
    });
  });
});
