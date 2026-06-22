import { describe, expect, it } from "vitest";
import {
  buildMemoryReadResult,
  buildMemoryReadResultFromSlice,
  DEFAULT_MEMORY_READ_MAX_CHARS,
  DEFAULT_MEMORY_READ_LINES,
} from "./read-file-shared.js";

describe("buildMemoryReadResultFromSlice", () => {
  it("fits exactly", () => {
    const lines = ["a".repeat(10)];
    const result = buildMemoryReadResultFromSlice({
      selectedLines: lines,
      relPath: "test.md",
      startLine: 1,
      moreSourceLinesRemain: false,
      maxChars: 10,
    });
    expect(result.text).toBe("a".repeat(10));
    expect(result.lines).toBe(1);
    expect(result.truncated).toBeUndefined();
  });

  it("exceeds budget with single line hard truncation", () => {
    const lines = ["a".repeat(20)];
    const result = buildMemoryReadResultFromSlice({
      selectedLines: lines,
      relPath: "test.md",
      startLine: 1,
      moreSourceLinesRemain: false,
      maxChars: 10,
      suggestReadFallback: true,
    });
    expect(result.text).toBe(
      "a".repeat(10) +
        "\n\n[More content available. Requested excerpt exceeded the default maxChars budget. If you need the full raw line, use read on the source file.]",
    );
    expect(result.lines).toBe(1);
    expect(result.truncated).toBe(true);
    expect(result.nextFrom).toBeUndefined();
  });

  it("exceeds budget with multiple lines", () => {
    const lines = ["12345", "67890", "abcde"]; // 5 chars + \n + 5 chars + \n + 5 chars = 17 chars
    const result = buildMemoryReadResultFromSlice({
      selectedLines: lines,
      relPath: "test.md",
      startLine: 1,
      moreSourceLinesRemain: false,
      maxChars: 12,
    });
    expect(result.text).toBe("12345\n67890\n\n[More content available. Use from=3 to continue.]");
    expect(result.lines).toBe(2);
    expect(result.truncated).toBe(true);
    expect(result.nextFrom).toBe(3);
  });

  it("empty lines returns empty result", () => {
    const result = buildMemoryReadResultFromSlice({
      selectedLines: [],
      relPath: "test.md",
      startLine: 1,
      moreSourceLinesRemain: false,
      maxChars: 10,
    });
    expect(result.text).toBe("");
    expect(result.lines).toBe(0);
    expect(result.truncated).toBeUndefined();
    expect(result.nextFrom).toBeUndefined();
  });

  it("more source lines remain", () => {
    const result = buildMemoryReadResultFromSlice({
      selectedLines: ["a"],
      relPath: "test.md",
      startLine: 1,
      moreSourceLinesRemain: true,
      maxChars: 10,
    });
    expect(result.text).toBe("a\n\n[More content available. Use from=2 to continue.]");
    expect(result.lines).toBe(1);
    expect(result.truncated).toBe(true);
    expect(result.nextFrom).toBe(2);
  });

  it("missing maxChars should use DEFAULT_MEMORY_READ_MAX_CHARS", () => {
    const result = buildMemoryReadResultFromSlice({
      selectedLines: ["a"],
      relPath: "test.md",
      startLine: 1,
      moreSourceLinesRemain: false,
    });
    expect(result.text).toBe("a");
  });

  it("empty text, but truncated", () => {
    const result = buildMemoryReadResultFromSlice({
      selectedLines: [""],
      relPath: "test.md",
      startLine: 1,
      moreSourceLinesRemain: true,
    });
    expect(result.text).toBe("");
    expect(result.truncated).toBe(true);
  });
});

describe("buildMemoryReadResult", () => {
  it("works with defaults", () => {
    const content = "1\n2\n3";
    const result = buildMemoryReadResult({
      content,
      relPath: "test.md",
      defaultLines: 2,
    });
    expect(result.text).toBe("1\n2\n\n[More content available. Use from=3 to continue.]");
    expect(result.lines).toBe(2);
    expect(result.from).toBe(1);
    expect(result.nextFrom).toBe(3);
    expect(result.truncated).toBe(true);
  });

  it("works with provided lines", () => {
    const content = "1\n2\n3";
    const result = buildMemoryReadResult({
      content,
      relPath: "test.md",
      lines: 3,
    });
    expect(result.text).toBe("1\n2\n3");
    expect(result.lines).toBe(3);
    expect(result.from).toBe(1);
    expect(result.nextFrom).toBeUndefined();
    expect(result.truncated).toBeUndefined();
  });

  it("works with no default lines or lines", () => {
    const content = "1\n2\n3";
    const result = buildMemoryReadResult({
      content,
      relPath: "test.md",
    });
    expect(result.text).toBe("1\n2\n3");
    expect(result.lines).toBe(3);
    expect(result.from).toBe(1);
    expect(result.nextFrom).toBeUndefined();
    expect(result.truncated).toBeUndefined();
  });
});
