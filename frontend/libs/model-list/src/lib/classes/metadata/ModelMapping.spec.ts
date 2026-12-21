// @vitest-environment jsdom

import { describe, expect, it } from "vitest";
import { effectivePromptMaxLength } from "./ModelMapping.js";

describe("effectivePromptMaxLength", () => {
  it.each(["seedance_2p6", "seedance_2p6_flash"])(
    "applies the API's UTF-16 prompt limit to %s with Han characters",
    (model) => {
      expect(effectivePromptMaxLength(model, 30_000, "a".repeat(30_000) + "猫"))
        .toBe(30_000);
    },
  );

  it("allows Kling 4.5 prompts to share the ASCII and non-ASCII budget", () => {
    expect(effectivePromptMaxLength("kling_4p5", 52_000, "a")).toBe(52_000);
    expect(effectivePromptMaxLength("kling_4p5", 52_000, "🎬".repeat(22_000))).toBe(22_000);
    expect(effectivePromptMaxLength("kling_4p5", 52_000, "a".repeat(26_000) + "猫".repeat(11_000))).toBe(37_000);
  });

  it("preserves the Han-character exemption for older Seedance models", () => {
    expect(effectivePromptMaxLength("seedance_2p5_flash", 30_000, "猫"))
      .toBe(Infinity);
  });
});
