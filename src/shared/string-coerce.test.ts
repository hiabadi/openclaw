import { describe, expect, it } from "vitest";
import { normalizeFastMode } from "./string-coerce.js";

describe("normalizeFastMode", () => {
  it("returns true for truthy boolean and string variants", () => {
    expect(normalizeFastMode(true)).toBe(true);
    expect(normalizeFastMode("on")).toBe(true);
    expect(normalizeFastMode("true")).toBe(true);
    expect(normalizeFastMode("yes")).toBe(true);
    expect(normalizeFastMode("1")).toBe(true);
    expect(normalizeFastMode("enable")).toBe(true);
    expect(normalizeFastMode("enabled")).toBe(true);
    expect(normalizeFastMode("fast")).toBe(true);
  });

  it("returns false for falsy boolean and string variants", () => {
    expect(normalizeFastMode(false)).toBe(false);
    expect(normalizeFastMode("off")).toBe(false);
    expect(normalizeFastMode("false")).toBe(false);
    expect(normalizeFastMode("no")).toBe(false);
    expect(normalizeFastMode("0")).toBe(false);
    expect(normalizeFastMode("disable")).toBe(false);
    expect(normalizeFastMode("disabled")).toBe(false);
    expect(normalizeFastMode("normal")).toBe(false);
  });

  it("ignores case and surrounding whitespace in string inputs", () => {
    expect(normalizeFastMode(" ON ")).toBe(true);
    expect(normalizeFastMode("  fAlSe  ")).toBe(false);
    expect(normalizeFastMode("\n YeS \t")).toBe(true);
    expect(normalizeFastMode("   \r\n 0 \t\n   ")).toBe(false);
    expect(normalizeFastMode("FaSt")).toBe(true);
  });

  it("handles null, undefined, and empty/whitespace inputs safely", () => {
    expect(normalizeFastMode(null)).toBeUndefined();
    expect(normalizeFastMode(undefined)).toBeUndefined();
    expect(normalizeFastMode("")).toBeUndefined();
    expect(normalizeFastMode("   ")).toBeUndefined();
    expect(normalizeFastMode("\t\n")).toBeUndefined();
  });

  it("returns undefined for unrecognized inputs and unsupported types", () => {
    expect(normalizeFastMode("maybe")).toBeUndefined();
    expect(normalizeFastMode("2")).toBeUndefined();
    expect(normalizeFastMode("trueish")).toBeUndefined();
    expect(normalizeFastMode("on-ish")).toBeUndefined();

    // Type coercion checks (to ensure unexpected types handled correctly)
    expect(normalizeFastMode(1 as any)).toBeUndefined();
    expect(normalizeFastMode(0 as any)).toBeUndefined();
    expect(normalizeFastMode({} as any)).toBeUndefined();
    expect(normalizeFastMode([] as any)).toBeUndefined();
  });
});
