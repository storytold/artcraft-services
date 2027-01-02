import { beforeEach, describe, expect, it, vi } from "vitest";
import { getGenerateWithSound, useCreateVideoStore } from "./create-video-store";
import { enqueueVideoGeneration } from "./generate-video-api";

const { generateVideo } = vi.hoisted(() => ({ generateVideo: vi.fn() }));

vi.mock("@storyteller/api", () => ({
  OmniGenApi: class {
    generateVideo = generateVideo;
  },
  JobsApi: class {},
  HttpApiError: class extends Error {},
}));

describe("HappyWan output sound", () => {
  const models = ["happy_wan_1p0", "happy_wan_prime"];

  beforeEach(async () => {
    useCreateVideoStore.getState().resetAccountState();
    localStorage.setItem("artcraft-video-batches", JSON.stringify({
      state: { ui: { generateWithSound: false } },
      version: 2,
    }));
    await useCreateVideoStore.persist.rehydrate();
    generateVideo.mockReset().mockResolvedValue({
      success: true,
      inference_job_token: "jinf_video",
    });
  });

  it.each(models)("%s sends audio on for an existing composer draft", async (model) => {
    const { ui } = useCreateVideoStore.getState();
    await enqueueVideoGeneration({
      model,
      prompt: "A clock ticking in a kitchen",
      generateAudio: getGenerateWithSound(ui, model),
    });
    expect(generateVideo).toHaveBeenCalledWith(expect.objectContaining({
      model,
      generate_audio: true,
    }));
    expect(getGenerateWithSound(ui, "veo_3p1")).toBe(false);
  });

  it.each(models)("%s retains an explicit sound-off choice after reload", async (model) => {
    useCreateVideoStore.getState().setGenerateWithSound(model, false);
    await useCreateVideoStore.persist.rehydrate();
    const { ui } = useCreateVideoStore.getState();
    await enqueueVideoGeneration({
      model,
      prompt: "A clock ticking in a kitchen",
      generateAudio: getGenerateWithSound(ui, model),
    });
    expect(generateVideo).toHaveBeenCalledWith(expect.objectContaining({
      model,
      generate_audio: false,
    }));
    const otherModel = models.find((candidate) => candidate !== model);
    expect(getGenerateWithSound(ui, otherModel)).toBe(true);
  });
});

describe("enqueueVideoGeneration output format", () => {
  beforeEach(() => {
    generateVideo.mockReset().mockResolvedValue({
      success: true,
      inference_job_token: "jinf_video",
    });
  });

  it.each(["seedance_2p5", "seedance_2p5_u"])(
    "%s sends the selected output_format",
    async (model) => {
      for (const outputFormat of ["mp4", "mov"]) {
        const result = await enqueueVideoGeneration({
          model,
          prompt: "A running corgi",
          outputFormat,
        });
        expect(result).toEqual({ success: true, jobToken: "jinf_video" });
        expect(generateVideo).toHaveBeenLastCalledWith(expect.objectContaining({
          model,
          output_format: outputFormat,
        }));
      }
    },
  );

  it("sends null when no output format is selected", async () => {
    await enqueueVideoGeneration({ model: "seedance_2p0", prompt: "A running corgi" });
    expect(generateVideo).toHaveBeenCalledWith(expect.objectContaining({
      output_format: null,
    }));
  });
});

describe("MAGI-2 Omni Reference", () => {
  it("sends all three reference types together without keyframes", async () => {
    generateVideo.mockReset().mockResolvedValue({
      success: true,
      inference_job_token: "jinf_magi",
    });
    await enqueueVideoGeneration({
      model: "magi_2",
      prompt: "Use the character from Image 1 with motion from Video 1 and Audio 1.",
      referenceImageMediaTokens: ["image_1", "image_2"],
      referenceVideoMediaTokens: ["video_1"],
      referenceAudioMediaTokens: ["audio_1"],
    });
    expect(generateVideo).toHaveBeenCalledWith(expect.objectContaining({
      model: "magi_2",
      start_frame_image_media_token: null,
      end_frame_image_media_token: null,
      reference_image_media_tokens: ["image_1", "image_2"],
      reference_video_media_tokens: ["video_1"],
      reference_audio_media_tokens: ["audio_1"],
    }));
  });
});

describe("enqueueVideoGeneration Seedance Draft", () => {
  beforeEach(() => {
    generateVideo.mockReset().mockResolvedValue({
      success: true,
      inference_job_token: "jinf_video",
    });
  });

  it("sends draft mode with the original reference inputs", async () => {
    await enqueueVideoGeneration({
      model: "seedance_2p5",
      prompt: "Match the movement in @Video1",
      resolution: "four_eighty_p",
      referenceVideoMediaTokens: ["m_ref"],
      referenceAudioMediaTokens: ["m_audio"],
      seedanceDraft: { operation: "preview" },
    });
    expect(generateVideo).toHaveBeenCalledWith(expect.objectContaining({
      resolution: "four_eighty_p",
      reference_video_media_tokens: ["m_ref"],
      reference_audio_media_tokens: ["m_audio"],
      seedance_draft: { operation: "preview" },
    }));
  });

  it("finishes the selected draft without submitting a new prompt", async () => {
    await enqueueVideoGeneration({
      model: "seedance_2p5",
      resolution: "four_k",
      seedanceDraft: { operation: "finish", media_token: "m_draft" },
    });
    expect(generateVideo).toHaveBeenCalledWith(expect.objectContaining({
      prompt: undefined,
      resolution: "four_k",
      seedance_draft: { operation: "finish", media_token: "m_draft" },
    }));
  });
});

describe("Muse Video 2", () => {
  beforeEach(() => {
    generateVideo.mockReset().mockResolvedValue({
      success: true,
      inference_job_token: "jinf_muse",
    });
  });

  it.each(["edit", "continue"] as const)("sends the %s operation with its source clips", async (operation) => {
    await enqueueVideoGeneration({
      model: "muse_video_2",
      prompt: "Keep the same character",
      videoTransformOperation: operation,
      referenceVideoMediaTokens: ["media_source"],
      referenceImageMediaTokens: ["media_reference"],
      referenceAudioMediaTokens: ["media_audio"],
    });
    expect(generateVideo).toHaveBeenCalledWith(expect.objectContaining({
      video_transform_operation: operation,
      reference_video_media_tokens: ["media_source"],
      reference_image_media_tokens: ["media_reference"],
      reference_audio_media_tokens: ["media_audio"],
      start_frame_image_media_token: null,
    }));
  });

  it("sends Omni references without a video operation", async () => {
    await enqueueVideoGeneration({
      model: "muse_video_2",
      referenceImageMediaTokens: ["media_reference"],
      referenceAudioMediaTokens: ["media_audio"],
    });
    const [request] = generateVideo.mock.lastCall!;
    expect(request).toMatchObject({
      reference_image_media_tokens: ["media_reference"],
      reference_audio_media_tokens: ["media_audio"],
      reference_video_media_tokens: null,
    });
    expect(request).not.toHaveProperty("video_transform_operation");
  });
});

describe("HappyWan video operations", () => {
  beforeEach(() => {
    generateVideo.mockReset().mockResolvedValue({
      success: true,
      inference_job_token: "jinf_happywan",
    });
  });

  it.each([
    ["happy_wan_1p0", "edit"],
    ["happy_wan_1p0", "extend"],
    ["happy_wan_prime", "edit"],
    ["happy_wan_prime", "extend"],
  ] as const)("sends %s %s through its own operation field", async (model, operation) => {
    const isPrime = model === "happy_wan_prime";
    const referenceVideos = isPrime ? ["media_source", "media_reference"] : ["media_source"];
    const duration = isPrime && operation === "extend" ? 5 : undefined;
    const referenceImages = operation === "edit" ? ["media_image"] : undefined;
    const referenceAudio = operation === "edit" ? ["media_audio"] : undefined;
    await enqueueVideoGeneration({
      model,
      prompt: "Keep the camera motion",
      happyWanOperation: operation,
      referenceVideoMediaTokens: referenceVideos,
      referenceImageMediaTokens: referenceImages,
      referenceAudioMediaTokens: referenceAudio,
      duration,
    });

    const [request] = generateVideo.mock.lastCall!;
    expect(request).toMatchObject({
      model,
      happy_wan_operation: operation,
      reference_video_media_tokens: referenceVideos,
      reference_image_media_tokens: referenceImages ?? null,
      reference_audio_media_tokens: referenceAudio ?? null,
      duration_seconds: duration ?? null,
      aspect_ratio: null,
      start_frame_image_media_token: null,
    });
    expect(request).not.toHaveProperty("video_transform_operation");
  });
});

describe("MiniMax H3 Max", () => {
  it("keeps the separate Max id and mixed references on the selected H3 resolution tier", async () => {
    generateVideo.mockReset().mockResolvedValue({ success: true, inference_job_token: "jinf_max" });
    await enqueueVideoGeneration({
      model: "minimax_h3_max", resolution: "seven_twenty_p", duration: 5, prompt: "Run",
      referenceImageMediaTokens: ["i"], referenceVideoMediaTokens: ["v"], referenceAudioMediaTokens: ["a"],
    });
    expect(generateVideo).toHaveBeenCalledWith(expect.objectContaining({
      model: "minimax_h3_max", resolution: "seven_twenty_p", duration_seconds: 5,
      reference_image_media_tokens: ["i"], reference_video_media_tokens: ["v"],
      reference_audio_media_tokens: ["a"], start_frame_image_media_token: null,
    }));
  });
});

describe("PixVerse V7", () => {
  it("keeps the 60-second Omni Reference request and sound setting together", async () => {
    generateVideo.mockReset().mockResolvedValue({ success: true, inference_job_token: "jinf_video" });
    await enqueueVideoGeneration({
      model: "pixverse_v7",
      prompt: "Animate @Image1 like @Video1 to @Audio1",
      duration: 60,
      resolution: "two_k",
      generateAudio: true,
      referenceImageMediaTokens: ["mf_image"],
      referenceVideoMediaTokens: ["mf_video"],
      referenceAudioMediaTokens: ["mf_audio"],
    });
    expect(generateVideo).toHaveBeenCalledWith(expect.objectContaining({
      model: "pixverse_v7",
      duration_seconds: 60,
      resolution: "two_k",
      generate_audio: true,
      start_frame_image_media_token: null,
      reference_image_media_tokens: ["mf_image"],
      reference_video_media_tokens: ["mf_video"],
      reference_audio_media_tokens: ["mf_audio"],
    }));
  });
});
