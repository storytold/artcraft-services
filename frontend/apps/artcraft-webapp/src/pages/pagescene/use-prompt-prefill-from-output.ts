// Seeds the 3D editor's prompt-box state from the prompt that produced
// the `?image=<media_token>` media (also accepts the legacy `?output=` /
// `?demo=` aliases via the caller — see pagescene.tsx's `imageToken`
// derivation). Used by the splash example flow and by any
// lightbox/handoff that passes a rendered output through to the 3D
// editor — opening "Lone Drifter" should drop the user into the same
// prompt and model the example was generated with.
//
// The `?video=` token is intentionally *not* used here: when a demo
// link carries both an image and a video, the user-facing intent is
// "this image's prompt is what you'd want to start from"; the video
// only drives the preview side of the overlay.
//
// Aspect ratio is intentionally not restored: Stage3DBody's cold-sync
// applies the selected model's defaultAspectRatio (16:9 for the
// InstructiveEdit-tagged models that populate the Stage3D page model list),
// which matches the common case. Prompts rendered at other aspects lose
// that nuance on prefill — acceptable for a "starting point" seed.
//
// Wire-format reminder: `prompt.maybe_model_type` matches `ImageModel.id`
// (the canonical wire-format key).

import { useEffect, useState } from "react";
import { MediaFilesApi, PromptsApi } from "@storyteller/api";
import { useImageModels } from "@storyteller/tauri-api";
import {
  ModelPage,
  useClassyModelSelectorStore,
} from "@storyteller/ui-model-selector";
import { usePrompt3DStore } from "@storyteller/ui-promptbox";

export function usePromptPrefillFromOutput(
  outputToken: string | null | undefined,
): void {
  const imageModels = useImageModels();
  const [prefill, setPrefill] = useState<{ outputToken: string; modelId: string }>();

  useEffect(() => {
    if (!outputToken) return;
    let cancelled = false;

    void (async () => {
      try {
        const mediaResp = await new MediaFilesApi().GetMediaFileByToken({
          mediaFileToken: outputToken,
        });
        if (cancelled) return;
        const promptToken = mediaResp?.data?.maybe_prompt_token;
        if (!promptToken) return;

        const promptResp = await new PromptsApi().GetPromptsByToken({
          token: promptToken,
        });
        if (cancelled) return;
        const promptData = promptResp?.data;
        if (!promptData) return;

        applyPromptText(promptData.maybe_positive_prompt);
        if (promptData.maybe_model_type) {
          setPrefill({ outputToken, modelId: promptData.maybe_model_type });
        }
      } catch {
        // Best-effort — leaving the prefill untouched is OK; the splash
        // example simply opens with an empty prompt box.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [outputToken]);

  useEffect(() => {
    if (!prefill || prefill.outputToken !== outputToken) return;
    const model = imageModels.find((model) => model.id === prefill.modelId);
    if (!model) return;
    useClassyModelSelectorStore.getState().setSelectedModel(ModelPage.Stage3D, model);
    setPrefill(undefined);
  }, [imageModels, outputToken, prefill]);
}

function applyPromptText(text: string | null | undefined): void {
  if (!text) return;
  usePrompt3DStore.getState().setPrompt(text);
}
