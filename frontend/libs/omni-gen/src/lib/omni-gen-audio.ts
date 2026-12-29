import { useEffect, useRef, useState } from "react";
import { OmniGenApi } from "@storyteller/api";
import type {
  OmniGenAudioModelDetails,
  OmniGenAudioRequest,
  OmniGenAudioGenerateResponse,
  OmniGenAudioCostResponse,
  OmniGenMusicalKey,
  SeedAudio15Mode,
} from "@storyteller/api";

// Audio request building + enqueue + cost estimation, shared by the webapp
// create-audio page and desktop. Desktop injects its Tauri transport.

// Server rule (validate_audio_request): these models require exactly one
// audio reference (the remix/sample source). The models API has no
// "required" flag, so mirror it by id.
export const AUDIO_MODELS_REQUIRING_AUDIO_REF = new Set([
  "suno_remix",
  "suno_sample",
]);

// ── Request params ───────────────────────────────────────────────────────

// Raw UI state. buildAudioRequest gates every field on the selected model's
// capability flags so unsupported settings never reach the API.
export interface AudioGenerationSettings {
  prompt: string;
  stylePrompt: string;
  audioMediaTokens: string[];
  imageMediaTokens: string[];
  isInstrumental: boolean;
  keepLyrics: boolean;
  isLoopable: boolean;
  bpm: number | null;
  musicalKey: string;
  sampleRateHz: number | null;
  speed: number;
  volume: number;
  pitch: number;
  seedAudioMode?: SeedAudio15Mode;
  videoMediaToken?: string;
  targetLanguage?: string;
}

// ── Request builder ──────────────────────────────────────────────────────

// Capability flags are serde-skipped when absent, so only `=== true` counts
// as supported.
const supports = (flag: boolean | null | undefined): boolean => flag === true;

export function buildAudioRequest(
  model: OmniGenAudioModelDetails,
  settings: AudioGenerationSettings,
): OmniGenAudioRequest {
  const mode = model.model === "seed_audio_1p5" ? settings.seedAudioMode : undefined;
  const sourceOnly = mode === "stem_separation" || mode === "video_translation";
  const needsVideo = mode === "video_dubbing" || mode === "video_translation";
  return {
    model: model.model,
    ...(mode ? { seed_audio_mode: mode } : {}),
    ...(needsVideo ? { video_media_token: settings.videoMediaToken } : {}),
    ...(mode === "video_translation" ? { target_language: settings.targetLanguage } : {}),
    idempotency_token: crypto.randomUUID(),
    prompt: sourceOnly ? null : settings.prompt.trim() || null,
    style_prompt:
      supports(model.style_prompt_supported) && settings.stylePrompt.trim()
        ? settings.stylePrompt.trim()
        : null,
    audio_media_tokens:
      mode !== "video_translation" && supports(model.audio_references_supported) &&
      settings.audioMediaTokens.length
        ? settings.audioMediaTokens
        : null,
    image_media_tokens:
      (!mode || mode === "text_to_audio") && supports(model.image_references_supported) &&
      settings.imageMediaTokens.length
        ? settings.imageMediaTokens
        : null,
    keep_lyrics: supports(model.keep_lyrics_supported)
      ? settings.keepLyrics
      : null,
    is_instrumental: supports(model.instrumental_toggle_supported)
      ? settings.isInstrumental
      : null,
    is_loopable: supports(model.loopable_toggle_supported)
      ? settings.isLoopable
      : null,
    bpm:
      supports(model.bpm_supported) && settings.bpm !== null
        ? settings.bpm
        : null,
    musical_key: supports(model.musical_key_supported)
      ? (settings.musicalKey as OmniGenMusicalKey)
      : null,
    sample_rate_hz: !sourceOnly && model.sample_rate_hz_options?.length
      ? settings.sampleRateHz
      : null,
    speed: !sourceOnly && supports(model.speed_supported) ? settings.speed : null,
    volume: !sourceOnly && supports(model.volume_supported) ? settings.volume : null,
    pitch: !sourceOnly && supports(model.pitch_supported) ? settings.pitch : null,
  };
}

// ── Enqueue generation ───────────────────────────────────────────────────

export async function enqueueAudioGeneration(
  model: OmniGenAudioModelDetails,
  settings: AudioGenerationSettings,
  generate: (body: OmniGenAudioRequest) => Promise<OmniGenAudioGenerateResponse> = generateAudioOverHttp,
): Promise<{
  success: boolean;
  // One request can create several jobs (Suno-style multi-clip) — callers
  // must treat every token as its own pending generation.
  jobTokens: string[];
  error?: string;
  errorCode?: number;
}> {
  const body = buildAudioRequest(model, settings);

  try {
    const response = await generate(body);
    if (response.success && response.inference_job_token) {
      const jobTokens = response.all_job_tokens?.length
        ? response.all_job_tokens
        : [response.inference_job_token];
      return { success: true, jobTokens };
    }
    return { success: false, jobTokens: [], error: "Generation failed" };
  } catch (err: any) {
    return {
      success: false,
      jobTokens: [],
      error: err.error_message ?? err.message ?? "Request failed",
      errorCode: parseAudioHttpStatusCode(err),
    };
  }
}

// Pull the HTTP status out of an ApiManager error. ApiManager throws
// `Error("HTTP error! status: 402")` on a non-2xx response (the JSON body is
// not surfaced), so callers can special-case codes like 402 Payment Required.
export function parseAudioHttpStatusCode(err: unknown): number | undefined {
  const message = err instanceof Error ? err.message : String(err);
  const match = /status:\s*(\d+)/.exec(message);
  return match ? Number(match[1]) : undefined;
}

// ── Cost estimate hook ───────────────────────────────────────────────────

export interface AudioCostParams {
  model: string;
  audioReferenceCount: number;
  hasImageReference: boolean;
  sampleRateHz?: number | null;
  seedAudioMode?: SeedAudio15Mode;
  sourceDurationMillis?: number;
  speed?: number;
}

const generateAudioOverHttp = (body: OmniGenAudioRequest) => new OmniGenApi().generateAudio(body);
const estimateAudioOverHttp = (body: OmniGenAudioRequest) => new OmniGenApi().estimateAudioCost(body);

export function useAudioCostEstimate(
  params: AudioCostParams,
  estimate: (body: OmniGenAudioRequest) => Promise<OmniGenAudioCostResponse> = estimateAudioOverHttp,
): number | null {
  const [credits, setCredits] = useState<number | null>(null);
  const abortRef = useRef(0);

  useEffect(() => {
    const id = ++abortRef.current;
    if (!params.model) {
      setCredits(null);
      return;
    }

    const body: OmniGenAudioRequest = {
      model: params.model,
      audio_media_tokens: params.audioReferenceCount
        ? new Array(params.audioReferenceCount).fill("placeholder")
        : null,
      image_media_tokens: params.hasImageReference ? ["placeholder"] : null,
      sample_rate_hz: params.sampleRateHz ?? null,
      seed_audio_mode: params.seedAudioMode,
      source_duration_millis: params.sourceDurationMillis,
      speed: params.speed,
    };

    setCredits(null);
    estimate(body).then(
      (response) => {
        if (id !== abortRef.current) return;
        if (response.success && response.cost_in_credits != null) {
          setCredits(response.cost_in_credits);
        } else {
          setCredits(null);
        }
      },
      () => {
        if (id !== abortRef.current) return;
        setCredits(null);
      },
    );
    return () => { abortRef.current++; };
  }, [
    estimate,
    params.model,
    params.audioReferenceCount,
    params.hasImageReference,
    params.sampleRateHz,
    params.seedAudioMode,
    params.sourceDurationMillis,
    params.speed,
  ]);

  return credits;
}
