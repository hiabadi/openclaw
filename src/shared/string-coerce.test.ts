import { describe, expect, it } from "vitest";
import {
  normalizeNullableString,
  normalizeOptionalString,
  normalizeStringifiedOptionalString,
  readStringValue,
} from "./string-coerce.js";

describe("string-coerce", () => {
  describe("readStringValue", () => {
    it("returns string as-is", () => {
      expect(readStringValue("hello")).toBe("hello");
      expect(readStringValue("")).toBe("");
      expect(readStringValue("  ")).toBe("  ");
    });

    it("returns undefined for non-strings", () => {
      expect(readStringValue(null)).toBeUndefined();
      expect(readStringValue(undefined)).toBeUndefined();
      expect(readStringValue(123)).toBeUndefined();
      expect(readStringValue({})).toBeUndefined();
      expect(readStringValue(true)).toBeUndefined();
    });
  });

  describe("normalizeNullableString", () => {
    it("trims and returns string", () => {
      expect(normalizeNullableString("hello")).toBe("hello");
      expect(normalizeNullableString("  hello  ")).toBe("hello");
    });

    it("returns null for empty or whitespace-only strings", () => {
      expect(normalizeNullableString("")).toBeNull();
      expect(normalizeNullableString("   ")).toBeNull();
      expect(normalizeNullableString("\t\n")).toBeNull();
    });

    it("returns null for non-strings", () => {
      expect(normalizeNullableString(null)).toBeNull();
      expect(normalizeNullableString(undefined)).toBeNull();
      expect(normalizeNullableString(123)).toBeNull();
      expect(normalizeNullableString({})).toBeNull();
      expect(normalizeNullableString(true)).toBeNull();
    });
  });

  describe("normalizeOptionalString", () => {
    it("trims and returns string", () => {
      expect(normalizeOptionalString("hello")).toBe("hello");
      expect(normalizeOptionalString("  hello  ")).toBe("hello");
    });

    it("returns undefined for empty or whitespace-only strings", () => {
      expect(normalizeOptionalString("")).toBeUndefined();
      expect(normalizeOptionalString("   ")).toBeUndefined();
      expect(normalizeOptionalString("\t\n")).toBeUndefined();
    });

    it("returns undefined for non-strings", () => {
      expect(normalizeOptionalString(null)).toBeUndefined();
      expect(normalizeOptionalString(undefined)).toBeUndefined();
      expect(normalizeOptionalString(123)).toBeUndefined();
      expect(normalizeOptionalString({})).toBeUndefined();
      expect(normalizeOptionalString(true)).toBeUndefined();
    });
  });

  describe("normalizeStringifiedOptionalString", () => {
    it("trims and returns string", () => {
      expect(normalizeStringifiedOptionalString("hello")).toBe("hello");
      expect(normalizeStringifiedOptionalString("  hello  ")).toBe("hello");
    });

    it("stringifies primitives and trims", () => {
      expect(normalizeStringifiedOptionalString(123)).toBe("123");
      expect(normalizeStringifiedOptionalString(0)).toBe("0");
      expect(normalizeStringifiedOptionalString(true)).toBe("true");
      expect(normalizeStringifiedOptionalString(false)).toBe("false");
      expect(normalizeStringifiedOptionalString(123n)).toBe("123");
    });

    it("returns undefined for empty or whitespace strings", () => {
      expect(normalizeStringifiedOptionalString("")).toBeUndefined();
      expect(normalizeStringifiedOptionalString("   ")).toBeUndefined();
    });

    it("returns undefined for non-primitives, null, and undefined", () => {
      expect(normalizeStringifiedOptionalString(null)).toBeUndefined();
      expect(normalizeStringifiedOptionalString(undefined)).toBeUndefined();
      expect(normalizeStringifiedOptionalString({})).toBeUndefined();
      expect(normalizeStringifiedOptionalString([])).toBeUndefined();
    });
  });
});
