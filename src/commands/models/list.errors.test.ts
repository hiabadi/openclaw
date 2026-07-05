import { describe, expect, it } from "vitest";
import {
  formatErrorWithStack,
  shouldFallbackToAuthHeuristics,
  MODEL_AVAILABILITY_UNAVAILABLE_CODE,
} from "./list.errors.js";

describe("list.errors", () => {
  it("formats errors by rendering their stack trace", () => {
    const err = new Error("test");
    expect(formatErrorWithStack(err)).toContain("test");
    expect(formatErrorWithStack(err)).toContain("Error: test");
  });

  it("formats non-error objects by converting them to strings", () => {
    expect(formatErrorWithStack("test")).toBe("test");
  });

  it("returns true for errors with the unavailable code", () => {
    const err = new Error("test");
    (err as any).code = MODEL_AVAILABILITY_UNAVAILABLE_CODE;
    expect(shouldFallbackToAuthHeuristics(err)).toBe(true);
  });

  it("returns false for generic errors or non-errors", () => {
    expect(shouldFallbackToAuthHeuristics(new Error("test"))).toBe(false);
    expect(shouldFallbackToAuthHeuristics("test")).toBe(false);
  });
});
