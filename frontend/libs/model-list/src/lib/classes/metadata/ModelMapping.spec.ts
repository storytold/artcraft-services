// @vitest-environment jsdom

import { describe, expect, it } from "vitest";
import { effectivePromptMaxLength, getModelDisplayName } from "./ModelMapping.js";

it("uses the Kinovi display name for Kling 4.5 without catalog metadata", () => {
  expect(getModelDisplayName("kling_4p5")).toBe("Kling 4.5");
});

describe("effectivePromptMaxLength", () => {
  it.each(["seedance_2p6", "seedance_2p6_flash"])(
    "applies the API's UTF-16 prompt limit to %s with Han characters",
    (model) => {
      expect(effectivePromptMaxLength(model, 30_000, "a".repeat(30_000) + "猫"))
        .toBe(30_000);
    },
  );

  it("reserves 36 characters only for Muse first frames, including older catalogs", () => {
    for (const limit of [10_000, 32_000]) {
      expect(effectivePromptMaxLength("muse_video_2", limit, "hello")).toBe(limit);
      expect(effectivePromptMaxLength("muse_video_2", limit, "hello", true)).toBe(limit - 36);
    }
  });

  it("protects the Muse prompt history byte limit without splitting Unicode", () => {
    const text = "🎬".repeat(16_383) + "猫";
    expect(effectivePromptMaxLength("muse_video_2", 32_000, text)).toBe(32_000);
    expect(effectivePromptMaxLength("muse_video_2", 32_000, text + "x")).toBe(16_384);
    expect(effectivePromptMaxLength("muse_video_2", 32_000, "é".repeat(32_000))).toBe(32_000);
  });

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

it("keeps the PixVerse first-frame prompt budget and respects UTF-8 storage", () => {
  expect(getModelDisplayName("pixverse_v7")).toBe("PixVerse V7");
  expect(effectivePromptMaxLength("pixverse_v7", 20_000, "猫".repeat(20_000), true)).toBe(20_000);
  expect(effectivePromptMaxLength("pixverse_v7", 20_000, "🌊".repeat(20_000))).toBe(16_383);
});
