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

  it("preserves the Han-character exemption for older Seedance models", () => {
    expect(effectivePromptMaxLength("seedance_2p5_flash", 30_000, "猫"))
      .toBe(Infinity);
  });
});
