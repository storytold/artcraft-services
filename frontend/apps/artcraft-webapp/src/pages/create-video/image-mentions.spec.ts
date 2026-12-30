import { describe, expect, it } from "vitest";
import { imageMentionLabel, switchImageMentions } from "./image-mentions";

describe("video reference image mentions", () => {
  const kling = "kling_4p5";
  const seedance = "seedance_2p6";

  it("keeps the menu and restored image labels in sync in both directions", () => {
    const standard = "Move @Image9 past @Image1, then @Image9.";
    const translated = "@image_9";
    expect(imageMentionLabel(true, 9)).toBe(translated);
    expect(imageMentionLabel(false, 9)).toBe("@Image9");
    const prompt = switchImageMentions(standard, seedance, kling, 9);
    expect(prompt).toBe("Move @image_9 past @image_1, then @image_9.");
    expect(switchImageMentions(prompt, kling, seedance, 9)).toBe(standard);
  });

  it("leaves unrelated text, unsupported indices and other model switches alone", () => {
    const prompt = "@Image1 @Image10 @Image1x @Audio1 name@Image1.test";
    expect(switchImageMentions(prompt, null, kling, 1))
      .toBe("@image_1 @Image10 @Image1x @Audio1 name@Image1.test");
    expect(switchImageMentions(prompt, seedance, kling, 0)).toBe(prompt);
    expect(switchImageMentions(prompt, seedance, "muse_video_2", 1)).toBe(prompt);
  });
});
