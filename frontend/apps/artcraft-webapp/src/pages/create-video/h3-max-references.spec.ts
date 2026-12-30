import { describe, expect, it } from "vitest";
import { h3MaxReferences } from "./h3-max-references";

const clip = (duration: number, mediaToken = "media") => ({ duration, mediaToken });

describe("MiniMax H3 Max reference durations", () => {
  it("checks fractional durations and independent 15-second budgets", () => {
    for (const clips of [[clip(1.6)], [clip(15.4)], [clip(7.5), clip(7.501)]]) {
      expect(h3MaxReferences([], clips).error).toBeTruthy();
      expect(h3MaxReferences(clips, []).error).toBeTruthy();
    }
    expect(h3MaxReferences([clip(2), clip(13)], [clip(15)])).toEqual({
      probeVideos: false, error: undefined,
    });
  });

  it("requires a server quote for restored videos with missing metadata", () => {
    expect(h3MaxReferences([clip(0), clip(3)], [clip(0)])).toEqual({
      probeVideos: true, error: undefined,
    });
    expect(h3MaxReferences([clip(0), clip(3, "")], []).error).toBeTruthy();
    expect(h3MaxReferences([clip(0), clip(1.9)], []).error).toBeTruthy();
    expect(h3MaxReferences([clip(3)], [clip(0)]).probeVideos).toBe(false);
  });
});
