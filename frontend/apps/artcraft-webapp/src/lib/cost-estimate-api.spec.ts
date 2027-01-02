import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useVideoCostEstimate, type VideoCostParams } from "./cost-estimate-api";

const { estimateVideoCost } = vi.hoisted(() => ({ estimateVideoCost: vi.fn() }));

vi.mock("@storyteller/api", () => ({
  OmniGenApi: class {
    estimateVideoCost = estimateVideoCost;
  },
}));
vi.mock("@storyteller/ui-model-selector", () => ({}));
vi.mock("@storyteller/ui-promptbox", () => ({}));
vi.mock("@storyteller/ui-pricing-modal", () => ({}));
vi.mock("@storyteller/omni-gen", () => ({}));

describe("HappyWan transform quotes", () => {
  const base: VideoCostParams = {
    model: "happy_wan_1p0",
    happyWanOperation: "edit",
    resolution: "seven_twenty_p",
    hasStartFrame: false,
    hasEndFrame: false,
    isReferenceMode: true,
    referenceImageCount: 0,
    referenceVideoCount: 1,
    totalInputVideoDurationMillis: 8_300,
  };

  beforeEach(() => {
    estimateVideoCost.mockReset().mockResolvedValue({
      success: true,
      cost_in_credits: 149,
    });
  });

  it("refreshes the quote when switching from Edit to Extend", async () => {
    const { result, rerender } = renderHook(useVideoCostEstimate, { initialProps: base });
    await waitFor(() => expect(result.current).toBe(149));
    expect(estimateVideoCost).toHaveBeenLastCalledWith(expect.objectContaining({
      happy_wan_operation: "edit",
      aspect_ratio: null,
      duration_seconds: null,
      reference_video_media_tokens: ["placeholder"],
      estimate_only: expect.objectContaining({ total_input_video_duration_millis: 8_300 }),
    }));

    rerender({ ...base, happyWanOperation: "extend" });
    expect(estimateVideoCost).toHaveBeenLastCalledWith(expect.objectContaining({
      happy_wan_operation: "extend",
      duration_seconds: null,
    }));
  });

  it("keeps real source and reference tokens in order for a Prime multi-video quote", async () => {
    renderHook(useVideoCostEstimate, { initialProps: {
      ...base,
      model: "happy_wan_prime",
      happyWanOperation: "extend",
      duration: 5,
      referenceVideoCount: 2,
      referenceVideoMediaTokens: ["media_source", "media_reference"],
      totalInputVideoDurationMillis: 13_300,
    }});
    await waitFor(() => expect(estimateVideoCost).toHaveBeenLastCalledWith(expect.objectContaining({
      happy_wan_operation: "extend",
      duration_seconds: 5,
      reference_video_media_tokens: ["media_source", "media_reference"],
    })));
  });
});

it("quotes PixVerse video references in milliseconds separately from free audio", async () => {
  estimateVideoCost.mockReset().mockResolvedValue({ success: true, cost_in_credits: 99 });
  const { result } = renderHook(() => useVideoCostEstimate({
    model: "pixverse_v7",
    resolution: "seven_twenty_p",
    duration: 5,
    hasStartFrame: false,
    hasEndFrame: false,
    isReferenceMode: true,
    referenceImageCount: 1,
    referenceVideoCount: 2,
    referenceAudioCount: 1,
    totalInputVideoDurationMillis: 6_700,
    totalInputAudioDurationMillis: 8_000,
    generateAudio: true,
  }));
  await waitFor(() => expect(result.current).toBe(99));
  expect(estimateVideoCost).toHaveBeenCalledWith(expect.objectContaining({
    model: "pixverse_v7",
    reference_video_media_tokens: ["placeholder", "placeholder"],
    reference_audio_media_tokens: ["placeholder"],
    generate_audio: true,
    estimate_only: { total_input_video_duration_millis: 6_700, total_input_audio_duration_millis: 8_000 },
  }));
});
