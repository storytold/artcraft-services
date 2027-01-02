import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  AudioLinesIcon,
  ClockIcon,
  InfoIcon,
  SparklesIcon,
} from "lucide-react";
import { CharactersApi, FilterMediaClasses, USER_FEATURE_FLAGS } from "@storyteller/api";
import type { OmniGenVideoModelInfo } from "@storyteller/api";
import { Button, ToggleButton } from "@storyteller/ui-button";
import {
  PopoverMenu,
  type PopoverItem,
  groupModelItems,
  useModelPickerStyleStore,
} from "@storyteller/ui-popover";
import { SliderV2 } from "@storyteller/ui-sliderv2";
import { Tooltip } from "@storyteller/ui-tooltip";
import { GalleryModal, type GalleryItem } from "@storyteller/ui-gallery-modal";
import {
  PromptBox,
  ImagePromptRow,
  MediaReferenceRow,
  CharactersModal,
  useCharactersStore,
  MobilePromptForm,
  MobileSelectField,
  MobileFieldButton,
  MobileCountStepper,
  SettingsDrawer,
  DrawerOptionList,
  DrawerSection,
  getAudioDurationFromUrl,
  getVideoDurationFromUrl,
  type RefImage,
  type RefVideo,
  type RefAudio,
  type MentionItem,
  type StoredCharacter,
} from "../../components/prompt-box";
import {
  GenerationGallery,
  useGalleryData,
  useGenerationJobs,
  useAuthCheck,
  usePromptHeight,
  useLightboxNav,
  CreateMediaPageShell,
} from "../../components/generation-gallery";
import { Lightbox } from "../../components/lightbox/lightbox";
import { getGenerateWithSound, useCreateVideoStore } from "./create-video-store";
import { imageMentionLabel, switchImageMentions } from "./image-mentions";
import {
  enqueueVideoGeneration,
  startVideoPolling,
  type GenerateVideoParams,
} from "./generate-video-api";
import { h3MaxReferences } from "./h3-max-references";
import {
  AspectRatioIcon,
  AutoIcon,
} from "../create-image/components/AspectRatioIcon";
import { GenerationCountPicker } from "../create-image/components/GenerationCountPicker";
import { SeedanceDraftFinishActions } from "./SeedanceDraftFinishActions";
import { useVideoCostEstimate } from "../../lib/cost-estimate-api";
import {
  mergeRefImages,
  toastMergeRefImagesOutcome,
} from "../../lib/send-to-prompt";
import {
  resolveModelOption,
  resolveModelCount,
} from "../../lib/resolve-model-setting";
import {
  useOmniGenVideoModels,
  OMNI_GENERATE_OUTAGE_MESSAGE,
} from "@storyteller/omni-gen";
import {
  effectivePromptMaxLength,
  getCreatorIconPathForModelId,
  getCreatorIconSourceForModelId,
  getModelDescription,
  getModelFamilyName,
  getModelInfo,
  modelCreatorFromBackend,
} from "@storyteller/model-list";
import { useSignupCta } from "../../components/signup-cta-modal";
import { useInsufficientCredits } from "../../components/insufficient-credits-modal";
import { toast } from "../../components/toast/toast";

// ── Constants ────────────────────────────────────────────────────────────

const DEFAULT_MODEL_ID = "seedance_2p5";

// Models where character @-mentions are intentionally held back in the UI for now,
// even though the API reports character_references_supported. Remove an entry to enable.
const CHARACTERS_DISABLED_MODEL_IDS = new Set([
  "seedance_2p0_bp", // Seedance 2.0 Plus
  "seedance_2p0_bp_fast", // Seedance 2.0 Plus Fast
]);

const VIDEO_FILTER = [FilterMediaClasses.VIDEO];

const AUTO_RATIOS = new Set(["auto", "auto_2k", "auto_3k", "auto_4k"]);

// ── Aspect ratio labels (shared with image page) ─────────────────────────

const AR_LABELS: Record<string, string> = {
  auto: "Auto",
  square: "Square",
  wide_five_by_four: "5:4 (Wide)",
  wide_four_by_three: "4:3 (Wide)",
  wide_three_by_two: "3:2 (Wide)",
  wide_sixteen_by_nine: "16:9 (Wide)",
  wide_twenty_one_by_nine: "21:9 (Wide)",
  tall_four_by_five: "4:5 (Tall)",
  tall_three_by_four: "3:4 (Tall)",
  tall_two_by_three: "2:3 (Tall)",
  tall_nine_by_sixteen: "9:16 (Tall)",
  tall_nine_by_twenty_one: "9:21 (Tall)",
  auto_2k: "Auto (2K)",
  auto_3k: "Auto (3K)",
  auto_4k: "Auto (4K)",
  square_hd: "Square (HD)",
  wide: "Wide",
  tall: "Tall",
};

const RES_LABELS: Record<string, string> = {
  half_k: "0.5K",
  four_eighty_p: "480p",
  seven_twenty_p: "720p",
  one_k: "1K",
  ten_eighty_p: "1080p",
  two_k: "2K",
  three_k: "3K",
  four_k: "4K",
};

const LABEL_TO_RES: Record<string, string> = Object.fromEntries(
  Object.entries(RES_LABELS).map(([k, v]) => [v, k]),
);

const BITRATE_LABELS: Record<string, string> = {
  normal: "Normal",
  high: "High",
};

const LABEL_TO_BITRATE: Record<string, string> = Object.fromEntries(
  Object.entries(BITRATE_LABELS).map(([k, v]) => [v, k]),
);

const OUTPUT_FORMAT_LABELS: Record<string, string> = {
  mp4: "MP4",
  mov: "MOV",
};

// ── Model lookup ─────────────────────────────────────────────────────────

let _modelLookup = new Map<string, OmniGenVideoModelInfo>();

function buildModelPopoverItems(
  models: OmniGenVideoModelInfo[],
  selectedId: string,
): PopoverItem[] {
  _modelLookup = new Map(models.map((m) => [m.model, m]));
  return models.map((model) => {
    const badges = [
      ...(model.show_generate_with_sound_toggle
        ? [{ label: "Audio Support" }]
        : []),
      ...(model.ending_keyframe_supported ? [{ label: "Start/End" }] : []),
      ...(model.image_references_supported ? [{ label: "Reference" }] : []),
    ];
    const iconSource = getCreatorIconSourceForModelId(model.model);
    return {
      label: model.full_name || model.model,
      selected: model.model === selectedId,
      description: getModelDescription(model.model, model.extra_info_short),
      info: getModelInfo(model.model, model.extra_info) || undefined,
      badges: badges.length > 0 ? badges : undefined,
      icon: (
        <img
          src={iconSource.src}
          alt={`${model.model} logo`}
          className={
            iconSource.isColor ? "h-4 w-4" : "h-4 w-4 icon-auto-contrast"
          }
        />
      ),
      action: model.model,
    };
  });
}

function buildSizePopoverItems(
  aspectRatioOptions: string[],
  selectedValue: string,
): PopoverItem[] {
  return aspectRatioOptions.map((ar) => ({
    label: AR_LABELS[ar] ?? ar,
    selected: ar === selectedValue,
    icon: AUTO_RATIOS.has(ar) ? (
      <AutoIcon />
    ) : (
      <AspectRatioIcon commonAspectRatio={ar} />
    ),
    action: ar,
  }));
}

// Caps candidate reference videos against the deck's slot and total-duration
// limits, probing each file's duration when it isn't known yet. Rejections
// toast per video. Shared by the library video picker and the "Send to
// prompt" consume flow.
async function buildVideoRefsToAdd(
  candidates: RefVideo[],
  existing: RefVideo[],
  maxRefs: number,
  maxTotalDuration: number,
): Promise<RefVideo[]> {
  const slots = Math.max(0, maxRefs - existing.length);
  const picked = candidates.slice(0, slots);
  const added: RefVideo[] = [];
  let total = existing.reduce((sum, v) => sum + v.duration, 0);
  for (const candidate of picked) {
    const duration =
      candidate.duration > 0
        ? candidate.duration
        : await getVideoDurationFromUrl(candidate.url);
    if (duration <= 0) {
      toast.error("Could not read video file");
      continue;
    }
    if (Math.round((total + duration) * 1000) > maxTotalDuration * 1000) {
      toast.error(
        `Video too long — max ${maxTotalDuration}s total (${Number((maxTotalDuration - total).toFixed(2))}s remaining)`,
      );
      continue;
    }
    total += duration;
    added.push({ ...candidate, duration });
  }
  return added;
}

// Effective max duration for the active input mode. Some models (e.g. Grok)
// cap duration lower when image references are used — that's reference mode here.
function maxDurationForMode(
  model: OmniGenVideoModelInfo,
  isReferenceMode: boolean,
): number | null {
  const imageRefMax = model.duration_seconds_max_with_image_references;
  return isReferenceMode && imageRefMax != null
    ? imageRefMax
    : model.duration_seconds_max;
}

function resolveDurationForModel(
  model: OmniGenVideoModelInfo,
  current: number | null,
  isReferenceMode: boolean,
): number | null {
  if (current == null) return model.duration_seconds_default ?? null;
  const max = maxDurationForMode(model, isReferenceMode);
  if (model.duration_seconds_min != null && max != null) {
    // Clamp the user's chosen seconds into this model's range rather than
    // resetting to the default — switching from a 15s model to a 10s-max model
    // should land on 10s (closest available), not jump down to the minimum.
    return Math.min(Math.max(current, model.duration_seconds_min), max);
  }
  if (model.duration_seconds_options?.length) {
    const options = model.duration_seconds_options;
    if (options.includes(current)) return current;
    // Snap to the nearest supported option (ties → longer) instead of the
    // default, so e.g. 15s on a 5s/10s model resolves to 10s, not 5s.
    return options.reduce((best, o) => {
      const dBest = Math.abs(best - current);
      const dO = Math.abs(o - current);
      return dO < dBest || (dO === dBest && o > best) ? o : best;
    }, options[0]!);
  }
  return model.duration_seconds_default ?? null;
}

// ── Component ────────────────────────────────────────────────────────────

export default function CreateVideo() {
  const { user, authChecked } = useAuthCheck();
  const canUseQuicktime = !!user?.maybe_feature_flags?.includes(
    USER_FEATURE_FLAGS.CAN_USE_QUICKTIME,
  );
  const { loggedIn, openSignupCta } = useSignupCta();
  const openInsufficientCredits = useInsufficientCredits();
  const { promptBoxRef, promptHeight } = usePromptHeight();

  // Fetch models from API
  const { models: apiModels } = useOmniGenVideoModels();

  // UI state
  const ui = useCreateVideoStore((s) => s.ui);
  const setUi = useCreateVideoStore((s) => s.setUi);
  const setGenerateWithSound = useCreateVideoStore((s) => s.setGenerateWithSound);

  const selectedModel = useMemo((): OmniGenVideoModelInfo | undefined => {
    if (!apiModels.length) return undefined;
    const model = ui.selectedModelId
      ? (apiModels.find((m) => m.model === ui.selectedModelId) ??
        apiModels.find((m) => m.model === DEFAULT_MODEL_ID) ??
        apiModels[0])
      : (apiModels.find((m) => m.model === DEFAULT_MODEL_ID) ?? apiModels[0]);

    // Image-to-video-only models (API reports text_to_video_supported: false)
    // require an image so pure text-to-video is blocked. A text prompt is still
    // allowed (text_prompt_supported) — it just can't be the only input.
    if (model && model.text_to_video_supported === false) {
      return { ...model, starting_keyframe_required: true };
    }
    return model;
  }, [apiModels, ui.selectedModelId]);

  const [draftPreviewSelected, setDraftPreviewSelected] = useState(false);
  const seedanceDraft = selectedModel?.seedance_draft_supported === true && draftPreviewSelected;
  const canFinishSeedanceDraft = loggedIn && apiModels.some((model) => model.seedance_draft_supported);

  const requiresImageInput = selectedModel?.text_to_video_supported === false;

  const prompt = ui.prompt;
  const setPrompt = useCallback((v: string) => setUi({ prompt: v }), [setUi]);

  // Settings are sticky across model switches: the store keeps the user's
  // chosen value untouched; we resolve an *effective* value against the current
  // model here (keep when supported, else fall back to the model default for
  // display + generation). See lib/resolve-model-setting.
  const setSelectedSize = useCallback(
    (v: string) => setUi({ selectedSize: v }),
    [setUi],
  );
  const duration = ui.duration;
  const setDuration = useCallback(
    (v: number | null) => setUi({ duration: v }),
    [setUi],
  );
  const resolution = seedanceDraft ? "four_eighty_p" : (
    resolveModelOption(
      ui.resolution ?? undefined,
      selectedModel?.resolution_options,
      selectedModel?.resolution_default,
    ) ?? null);
  const setResolution = useCallback(
    (v: string | null) => setUi({ resolution: v }),
    [setUi],
  );
  const bitrate =
    resolveModelOption(
      ui.bitrate ?? undefined,
      selectedModel?.bitrate_options,
      selectedModel?.bitrate_default,
    ) ?? null;
  const setBitrate = useCallback(
    (v: string | null) => setUi({ bitrate: v }),
    [setUi],
  );
  const outputFormat = resolveModelOption(
    ui.outputFormat ?? undefined,
    selectedModel?.output_format_options,
    selectedModel?.output_format_default,
  );
  const generateWithSound = getGenerateWithSound(ui, selectedModel?.model);
  const toggleGenerateWithSound = () =>
    setGenerateWithSound(selectedModel?.model, !generateWithSound);
  const numVideos = seedanceDraft ? 1 : resolveModelCount(
    ui.numVideos,
    selectedModel?.batch_size_options,
    selectedModel?.batch_size_max,
    selectedModel?.batch_size_default,
  );
  const setNumVideos = useCallback(
    (v: number) => setUi({ numVideos: v }),
    [setUi],
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const isGeneratingRef = useRef(false);

  // Reference media (persisted in store so refs survive navigation)
  const refs = useCreateVideoStore((s) => s.refs);
  const setRefs = useCreateVideoStore((s) => s.setRefs);
  const { referenceImages, endFrameImage, referenceVideos, referenceAudios } =
    refs;
  const setReferenceImages = useCallback(
    (v: RefImage[]) => setRefs({ referenceImages: v }),
    [setRefs],
  );
  const setEndFrameImage = useCallback(
    (v?: RefImage) => setRefs({ endFrameImage: v }),
    [setRefs],
  );
  const setReferenceVideos = useCallback(
    (v: RefVideo[]) => setRefs({ referenceVideos: v }),
    [setRefs],
  );
  const setReferenceAudios = useCallback(
    (v: RefAudio[]) => setRefs({ referenceAudios: v }),
    [setRefs],
  );
  const [isImagePickerOpen, setIsImagePickerOpen] = useState(false);
  const [isEndFramePickerOpen, setIsEndFramePickerOpen] = useState(false);
  const [isVideoRefPickerOpen, setIsVideoRefPickerOpen] = useState(false);
  const [isAudioRefPickerOpen, setIsAudioRefPickerOpen] = useState(false);
  const [isCharactersModalOpen, setIsCharactersModalOpen] = useState(false);
  const [isOutputDrawerOpen, setIsOutputDrawerOpen] = useState(false);
  const [pickerSelectedIds, setPickerSelectedIds] = useState<string[]>([]);
  const [endFramePickerSelectedIds, setEndFramePickerSelectedIds] = useState<
    string[]
  >([]);
  const [videoRefPickerSelectedIds, setVideoRefPickerSelectedIds] = useState<
    string[]
  >([]);
  const [audioRefPickerSelectedIds, setAudioRefPickerSelectedIds] = useState<
    string[]
  >([]);

  useEffect(() => {
    if (isImagePickerOpen) setPickerSelectedIds([]);
  }, [isImagePickerOpen]);

  useEffect(() => {
    if (isEndFramePickerOpen) setEndFramePickerSelectedIds([]);
  }, [isEndFramePickerOpen]);

  useEffect(() => {
    if (isVideoRefPickerOpen) setVideoRefPickerSelectedIds([]);
  }, [isVideoRefPickerOpen]);

  useEffect(() => {
    if (isAudioRefPickerOpen) setAudioRefPickerSelectedIds([]);
  }, [isAudioRefPickerOpen]);

  // Characters store for @-mentions
  const storedCharacters = useCharactersStore((s) => s.characters);
  const charactersLoaded = useCharactersStore((s) => s.loaded);
  const storeSetCharacters = useCharactersStore((s) => s.setCharacters);
  const storeSetLoaded = useCharactersStore((s) => s.setLoaded);

  // Mentions are plain text: with several characters sharing a name,
  // "@Robot" alone can't identify one. Records which token the user actually
  // picked (dropdown, modal, or chip-menu replace), keyed by name.
  const [mentionSelections, setMentionSelections] = useState<
    Record<string, string>
  >({});

  const handleMentionSelect = useCallback((item: MentionItem) => {
    if (item.type !== "character" || !item.token) return;
    const name = item.label.replace(/^@/, "");
    setMentionSelections((prev) => ({ ...prev, [name]: item.token! }));
  }, []);

  // Load characters on mount if not already loaded
  useEffect(() => {
    if (charactersLoaded) return;
    const api = new CharactersApi();
    api
      .ListAllCharacters()
      .then((res) => {
        if (res.success && res.data) {
          storeSetCharacters(
            res.data.map((c) => ({
              character_token: c.token,
              name: c.name,
              avatar_image_url: c.maybe_avatar?.cdn_url,
              full_image_url: c.maybe_full_image?.cdn_url,
            })),
          );
        }
        storeSetLoaded(true);
      })
      .catch(() => storeSetLoaded(true));
  }, [charactersLoaded, storeSetCharacters, storeSetLoaded]);

  // Batch store (enqueue flow only)
  const batches = useCreateVideoStore((s) => s.batches);
  const startBatch = useCreateVideoStore((s) => s.startBatch);
  const setBatchJobToken = useCreateVideoStore((s) => s.setBatchJobToken);
  const completeBatch = useCreateVideoStore((s) => s.completeBatch);
  const failBatch = useCreateVideoStore((s) => s.failBatch);
  const dismissBatch = useCreateVideoStore((s) => s.dismissBatch);
  const pollingCleanupsRef = useRef<Map<string, () => void>>(new Map());

  // Derived model capabilities
  const hasResolutionOptions =
    (selectedModel?.resolution_options?.length ?? 0) > 0;
  const hasBitrateOptions = (selectedModel?.bitrate_options?.length ?? 0) > 0;
  const hasOutputFormatOptions =
    (selectedModel?.output_format_options?.length ?? 0) > 0;
  const hasSound = !!selectedModel?.show_generate_with_sound_toggle;
  const isPixVerse = selectedModel?.model === "pixverse_v7";
  const isMuseVideo2 = selectedModel?.model === "muse_video_2";
  const isH3Max = selectedModel?.model === "minimax_h3_max";
  const isHappyWanPrime = selectedModel?.model === "happy_wan_prime";
  const transformOperations = selectedModel?.video_transform_operations;
  const happyWanOperations = selectedModel?.happy_wan_operations;
  const happyWanOperation =
    (ui.inputMode === "edit" || ui.inputMode === "extend") &&
    happyWanOperations?.includes(ui.inputMode)
      ? ui.inputMode
      : undefined;
  const happyWanInheritsDuration = !!happyWanOperation &&
    !(isHappyWanPrime && happyWanOperation === "extend");
  const videoTransformOperation =
    (ui.inputMode === "edit" || ui.inputMode === "continue") &&
    transformOperations?.includes(ui.inputMode)
      ? ui.inputMode
      : undefined;
  const supportsOmniVideoRefs = !!selectedModel?.video_references_supported;
  const supportsVideoRefs = !!(videoTransformOperation || happyWanOperation) || supportsOmniVideoRefs;
  const supportsAudioRefs = happyWanOperation !== "extend" && !!selectedModel?.audio_references_supported;
  const supportsImagePrompts = happyWanOperation !== "extend" && !!(
    selectedModel?.starting_keyframe_supported ||
    selectedModel?.starting_keyframe_required ||
    selectedModel?.image_references_supported
  );
  const maxVideoRefs =
    happyWanOperation && !isHappyWanPrime ? 1 :
    videoTransformOperation === "continue" ? 1 :
    videoTransformOperation === "edit" ? 5 :
    (selectedModel?.video_references_max ?? 3);
  const maxVideoRefDuration =
    videoTransformOperation === "continue" ? Infinity :
    videoTransformOperation === "edit" ? 30 :
    (selectedModel?.video_references_max_total_duration_seconds ?? 30);
  const supportsRefMode =
    !!selectedModel?.image_references_supported ||
    supportsOmniVideoRefs ||
    !!selectedModel?.audio_references_supported;
  const inputMode = happyWanOperation ?? videoTransformOperation ??
    (supportsRefMode && ui.inputMode === "reference" ? "reference" : "keyframe");
  const isReferenceMode = inputMode !== "keyframe";
  const isKling45 = selectedModel?.model === "kling_4p5";
  const museFirstFrame = isMuseVideo2 && !isReferenceMode && referenceImages.length > 0;
  const maxPromptLength = selectedModel
    ? effectivePromptMaxLength(
        selectedModel.model,
        selectedModel.text_prompt_max_length ?? undefined,
        prompt,
        museFirstFrame,
      )
    : undefined;
  const promptLength = isMuseVideo2 || isPixVerse || isKling45 ? Array.from(prompt.trim()).length : prompt.length;
  const promptExceedsLimit = maxPromptLength !== undefined && promptLength > maxPromptLength;
  const hasEndFrame = !!(
    selectedModel?.ending_keyframe_supported && !isReferenceMode
  );
  const magi2Keyframes =
    selectedModel?.model === "magi_2" && !isReferenceMode && referenceImages.length > 0;
  const isSeedance26 = selectedModel?.model === "seedance_2p6" ||
    selectedModel?.model === "seedance_2p6_flash";
  const seedance26Keyframes = isSeedance26 && !isReferenceMode && referenceImages.length > 0;
  const aspectRatioOptions = useMemo(() => {
    const options = selectedModel?.aspect_ratio_options ?? [];
    return magi2Keyframes && endFrameImage
      ? options.filter((ratio) => ratio !== "wide_twenty_one_by_nine")
      : options;
  }, [selectedModel?.aspect_ratio_options, magi2Keyframes, endFrameImage]);
  const selectedSize =
    resolveModelOption(
      ui.selectedSize,
      aspectRatioOptions,
      selectedModel?.aspect_ratio_default,
    ) ?? ui.selectedSize;
  const kling45Keyframes = isKling45 && !isReferenceMode && referenceImages.length > 0;
  const h3MaxKeyframes = isH3Max && !isReferenceMode && referenceImages.length > 0;
  const pixVerseFrame = isPixVerse && !isReferenceMode && referenceImages.length > 0;
  const inheritsFirstFrameRatio = pixVerseFrame || seedance26Keyframes || kling45Keyframes || h3MaxKeyframes;
  const inheritsAspectRatio = inheritsFirstFrameRatio || !!happyWanOperation;
  const generationAspectRatio = inheritsAspectRatio ? undefined : selectedSize;
  const hasSizeOptions =
    aspectRatioOptions.length > 0 && !inheritsAspectRatio && (!magi2Keyframes || !!endFrameImage);
  const needsImage =
    !!selectedModel?.starting_keyframe_required && referenceImages.length === 0;

  // Effective duration: keep the user's chosen seconds when the model supports
  // them, else clamp/snap to this model's range for display + generation. The
  // stored preference (ui.duration) stays untouched, so switching back restores
  // it — same sticky behavior as the other settings.
  const effectiveDuration = selectedModel
    ? (resolveDurationForModel(selectedModel, duration, isReferenceMode) ??
      selectedModel.duration_seconds_default ??
      5)
    : (duration ?? 5);
  const generationDuration = happyWanInheritsDuration ? undefined : effectiveDuration;

  // Jobs + gallery
  const jobs = useGenerationJobs({ mediaType: "video", enabled: !!user });
  const gallery = useGalleryData({
    username: user?.username ?? null,
    filterMediaClasses: VIDEO_FILTER,
    excludeUploads: true,
  });

  // Map job token → batch count so PendingCard can show "N videos generating"
  const jobTokenToBatchCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const batch of batches) {
      if (batch.jobToken && batch.batchCount && batch.batchCount > 1) {
        map.set(batch.jobToken, batch.batchCount);
      }
    }
    return map;
  }, [batches]);

  const enrichedInProgress = useMemo(
    () =>
      jobs.inProgress.map((job) => {
        const batchCount = jobTokenToBatchCount.get(job.id);
        return batchCount ? { ...job, batchCount } : job;
      }),
    [jobs.inProgress, jobTokenToBatchCount],
  );

  const newlyCompletedTokens = useMemo(
    () => new Set(jobs.newlyCompleted.map((i) => i.id)),
    [jobs.newlyCompleted],
  );

  // Lightbox
  const flatItems = useMemo(() => {
    const filtered = gallery.items.filter(
      (i) => !newlyCompletedTokens.has(i.id),
    );
    return [...jobs.newlyCompleted, ...filtered];
  }, [jobs.newlyCompleted, gallery.items, newlyCompletedTokens]);

  const lightbox = useLightboxNav(flatItems);

  // The cost API takes whole-millisecond hints. Generation measures the files server-side.
  const h3Max = isH3Max && isReferenceMode
    ? h3MaxReferences(referenceVideos, referenceAudios)
    : undefined;
  const totalInputVideoDurationMillis =
    isReferenceMode && supportsVideoRefs && referenceVideos.length > 0 && !h3Max?.probeVideos
      ? Math.round(referenceVideos.reduce((sum, vid) => sum + vid.duration, 0) * 1000)
      : undefined;
  const totalInputAudioDurationMillis =
    isReferenceMode && supportsAudioRefs && referenceAudios.length > 0
      ? Math.round(referenceAudios.reduce((sum, aud) => sum + aud.duration, 0) * 1000)
      : undefined;

  const usedVideoTokens = useMemo(
    () => referenceVideos.map((video) => video.mediaToken).filter((token): token is string => !!token),
    [referenceVideos],
  );
  // A combined duration alone cannot tell the quote which part belongs to the source.
  const quoteVideoTokens = h3Max?.probeVideos || (happyWanOperation && isHappyWanPrime && referenceVideos.length > 1)
    ? usedVideoTokens
    : undefined;

  let videoInputError: string | undefined;
  if (isPixVerse) {
    const clips = isReferenceMode ? [...referenceVideos, ...referenceAudios] : [];
    const images = isReferenceMode ? referenceImages : referenceImages.slice(0, 1);
    if (isReferenceMode && !images.length && !referenceVideos.length) {
      videoInputError = "Add an image or video to use Omni Reference.";
    } else if (isReferenceMode && (images.length > (selectedModel.image_references_max ?? 30) ||
      referenceVideos.length > maxVideoRefs || referenceAudios.length > (selectedModel.audio_references_max ?? 5))) {
      videoInputError = "Use at most 30 images, 5 videos and 5 audio references.";
    } else if ([...images, ...clips].some((item) => !item.mediaToken)) {
      videoInputError = "Wait for your uploads to finish.";
    } else if (clips.some(({ duration }) => duration > 0 && duration < 3)) {
      videoInputError = "Each PixVerse video or audio reference must be at least 3 seconds.";
    } else if ((totalInputVideoDurationMillis ?? 0) > 30_000 || (totalInputAudioDurationMillis ?? 0) > 30_000) {
      videoInputError = "Use up to 30 seconds each of video and audio references.";
    }
  } else if (isKling45 && isReferenceMode && referenceImages.length === 0) {
    videoInputError = "Add an image to use Omni Reference.";
  } else if (happyWanOperation) {
    if (referenceVideos.length === 0) {
      videoInputError = "Add a source video to get started.";
    } else if (usedVideoTokens.length !== referenceVideos.length) {
      videoInputError = "Wait for your videos to finish uploading.";
    } else if (referenceVideos.length > maxVideoRefs) {
      videoInputError = maxVideoRefs === 1
        ? "Keep one source video for this mode."
        : `Use at most ${maxVideoRefs} videos.`;
    } else if (referenceVideos.some(({ duration }) => !Number.isFinite(duration) || duration < 2)) {
      videoInputError = "Each video must be at least 2 seconds.";
    } else if ((totalInputVideoDurationMillis ?? 0) > maxVideoRefDuration * 1000) {
      videoInputError = `Videos must total ${maxVideoRefDuration} seconds or less.`;
    }
  } else if (videoTransformOperation) {
    if (referenceVideos.length === 0) {
      videoInputError = "Add a source video to get started.";
    } else if (referenceVideos.some((video) => !Number.isFinite(video.duration) || video.duration < 4)) {
      videoInputError = "Each source video must be at least 4 seconds.";
    } else if (referenceVideos.length > maxVideoRefs) {
      videoInputError = `Use at most ${maxVideoRefs} source videos.`;
    } else if (videoTransformOperation === "edit" && (totalInputVideoDurationMillis ?? 0) > 30_000) {
      videoInputError = "Source videos for editing must total 30 seconds or less.";
    }
  } else if (h3Max) {
    videoInputError = h3Max.error;
  } else if (isSeedance26 && isReferenceMode) {
    if ([...referenceVideos, ...referenceAudios].some(({ duration }) => duration > 0 && duration < 2)) {
      videoInputError = "Each Seedance 2.6 reference video or audio clip must be at least 2 seconds.";
    }
  }

  const submitDisabled = videoInputError ? true : pixVerseFrame ? isGenerating || promptExceedsLimit : undefined;
  const estimatedCredits = useVideoCostEstimate({
    model: videoInputError ? "" : (selectedModel?.model ?? ""),
    happyWanOperation,
    videoTransformOperation,
    aspectRatio: generationAspectRatio,
    resolution,
    bitrate,
    duration: generationDuration,
    numVideos,
    seedanceDraft,
    hasStartFrame: !isReferenceMode && referenceImages.length > 0,
    hasEndFrame: !isReferenceMode && hasEndFrame && !!endFrameImage,
    isReferenceMode,
    referenceImageCount: isReferenceMode && supportsImagePrompts ? referenceImages.length : 0,
    referenceVideoCount: isReferenceMode && supportsVideoRefs ? referenceVideos.length : 0,
    referenceVideoMediaTokens: quoteVideoTokens,
    referenceAudioCount: (isH3Max || isMuseVideo2 || isPixVerse || happyWanOperation) && isReferenceMode && supportsAudioRefs
      ? referenceAudios.length
      : 0,
    generateAudio: hasSound ? generateWithSound : undefined,
    totalInputVideoDurationMillis,
    totalInputAudioDurationMillis,
  });

  // Character @-mentions are driven by the model's capability flag (set by the
  // API), in both keyframe and reference input modes — except models we're
  // intentionally holding back for now (see CHARACTERS_DISABLED_MODEL_IDS).
  const supportsCharacters =
    !!selectedModel?.character_references_supported &&
    !CHARACTERS_DISABLED_MODEL_IDS.has(selectedModel?.model ?? "");
  const activeCharacters = supportsCharacters ? storedCharacters : [];

  // Popover items
  const mentionItems = useMemo((): MentionItem[] => {
    const refItems: MentionItem[] = isReferenceMode
      ? [
          ...(supportsImagePrompts ? referenceImages : []).map((img, i) => ({
            label: imageMentionLabel(isKling45, i + 1),
            type: "image" as const,
            preview: img.url,
            // `url` is the thumbnail — the chip Preview modal renders at
            // natural size, so it needs the full-res image (same fallback
            // the deck cards use).
            fullPreview: img.fullUrl ?? img.url,
          })),
          ...(supportsVideoRefs ? referenceVideos : []).map((vid, i) => ({
            label: `@Video${i + 1}`,
            type: "video" as const,
            preview: vid.url,
          })),
          ...(supportsAudioRefs ? referenceAudios : []).map((_aud, i) => ({
            label: `@Audio${i + 1}`,
            type: "audio" as const,
            preview: undefined,
          })),
        ]
      : [];
    const charItems: MentionItem[] = activeCharacters.map((char) => ({
      label: `@${char.name}`,
      type: "character" as const,
      preview: char.avatar_image_url,
      token: char.character_token,
      fullPreview: char.full_image_url ?? char.avatar_image_url,
    }));
    return [...refItems, ...charItems];
  }, [
    isKling45,
    isReferenceMode,
    supportsVideoRefs,
    supportsImagePrompts,
    supportsAudioRefs,
    referenceImages,
    referenceVideos,
    referenceAudios,
    activeCharacters,
  ]);

  // Seedance 2.x models support @-mention references in the prompt — once at
  // least one ref is attached, surface that in the placeholder.
  const isSeedance2Model = (selectedModel?.model ?? "").startsWith(
    "seedance_2",
  );
  const hasUploadedRefs =
    referenceImages.length > 0 ||
    referenceVideos.length > 0 ||
    referenceAudios.length > 0;
  const promptPlaceholder =
    inputMode === "edit" ? "Describe the edits to your source video..." :
    inputMode === "continue" || inputMode === "extend" ? "Describe what happens next..." :
    isKling45 && isReferenceMode ? "Describe your video. Use @image_1, @image_2… to reference your uploads." :
    pixVerseFrame ? "Optionally describe how the image should move..." :
    isPixVerse && isReferenceMode ? "Describe your video. Use @Image1, @Video1 and @Audio1 to reference your uploads." :
    isMuseVideo2 && isReferenceMode ? "Describe your video. Use @Image1 or @Audio1 to reference your uploads." :
    isSeedance2Model && isReferenceMode && hasUploadedRefs
      ? "Describe your video. Use @Image1, @Video1... to reference your uploads"
      : "Describe the video you want to generate...";

  const modelItems = useMemo(
    () => buildModelPopoverItems(apiModels, selectedModel?.model ?? ""),
    [apiModels, selectedModel?.model],
  );
  // Family-grouped variant for the desktop picker. The mobile bottom sheet
  // keeps the flat `modelItems` (no flyouts on touch).
  const modelPickerStyle = useModelPickerStyleStore((s) => s.style);
  const groupedModelItems = useMemo(
    () =>
      modelPickerStyle === "grouped"
        ? groupModelItems(modelItems, (item) =>
            getModelFamilyName(
              item.action,
              modelCreatorFromBackend(
                item.action
                  ? _modelLookup.get(item.action)?.model_creator
                  : undefined,
              ),
            ),
          )
        : modelItems,
    [modelItems, modelPickerStyle],
  );
  const sizeItems = useMemo(
    () =>
      buildSizePopoverItems(aspectRatioOptions, selectedSize),
    [aspectRatioOptions, selectedSize],
  );
  const durationRange = useMemo((): { min: number; max: number } | null => {
    if (!selectedModel || happyWanInheritsDuration) return null;
    const max = maxDurationForMode(selectedModel, isReferenceMode);
    if (
      selectedModel.duration_seconds_min != null &&
      max != null &&
      max > selectedModel.duration_seconds_min
    ) {
      return { min: selectedModel.duration_seconds_min, max };
    }
    if (
      selectedModel.duration_seconds_options &&
      selectedModel.duration_seconds_options.length > 1
    ) {
      const opts = [...selectedModel.duration_seconds_options].sort(
        (a, b) => a - b,
      );
      return { min: opts[0]!, max: opts[opts.length - 1]! };
    }
    return null;
  }, [selectedModel, isReferenceMode, happyWanInheritsDuration]);
  const [localDuration, setLocalDuration] = useState(effectiveDuration);
  const durationTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(durationTimerRef.current);
    setLocalDuration(effectiveDuration);
    return () => clearTimeout(durationTimerRef.current);
  }, [effectiveDuration]);
  const handleDurationSlide = useCallback(
    (v: number) => {
      // Snap to a model-valid duration so the thumb and the chip never disagree
      // (no-op for continuous-range models; snaps to the nearest option for
      // models with sparse second options like 5s / 10s).
      const snapped = selectedModel
        ? (resolveDurationForModel(selectedModel, v, isReferenceMode) ?? v)
        : v;
      setLocalDuration(snapped);
      clearTimeout(durationTimerRef.current);
      durationTimerRef.current = setTimeout(() => setDuration(snapped), 300);
    },
    [setDuration, selectedModel, isReferenceMode],
  );
  const resolutionItems = useMemo(
    (): PopoverItem[] | null =>
      selectedModel?.resolution_options
        ? [
            ...selectedModel.resolution_options.map((r) => ({
              // The existing H3 API tier named seven_twenty_p renders at 768p.
              label: isH3Max && r === "seven_twenty_p" ? "768p" : RES_LABELS[r] ?? r,
              action: r,
              selected: !seedanceDraft && r === resolution,
            })),
            ...(selectedModel.seedance_draft_supported
              ? [{ label: "480p Draft", action: "seedance-draft", selected: seedanceDraft }]
              : []),
          ]
        : null,
    [selectedModel, resolution, seedanceDraft, isH3Max],
  );
  const bitrateItems = useMemo(
    (): PopoverItem[] | null =>
      selectedModel?.bitrate_options
        ? selectedModel.bitrate_options.map((b) => ({
            label: BITRATE_LABELS[b] ?? b,
            selected: b === (bitrate ?? selectedModel.bitrate_default),
          }))
        : null,
    [selectedModel, bitrate],
  );
  const outputFormatItems = useMemo(
    (): PopoverItem[] | null =>
      selectedModel?.output_format_options?.length
        ? selectedModel.output_format_options.map((format) => ({
            label: OUTPUT_FORMAT_LABELS[format] ?? format,
            selected: format === outputFormat,
            action: format,
          }))
        : null,
    [selectedModel?.output_format_options, outputFormat],
  );
  const inputModeItems = useMemo(
    (): PopoverItem[] | null =>
      supportsRefMode
        ? [
            {
              label: isMuseVideo2 || isPixVerse ? "Text / First Frame" : isKling45 ? "Text / Keyframes" : selectedModel?.model === "magi_2" ? "Start/End" : "Keyframe",
              description: isMuseVideo2 || isPixVerse ? "Prompt or starting image" : isKling45 ? "Prompt with optional first and last frames" : "First/Last frame",
              selected: inputMode === "keyframe",
              action: "keyframe",
            },
            {
              label: "Omni Reference",
              description: isMuseVideo2 ? "Image and audio references" : isKling45 ? `Up to ${selectedModel?.image_references_max ?? 3} reference images` : "Multi-media ref",
              selected: inputMode === "reference",
              action: "reference",
            },
            ...(transformOperations ?? []).map((operation) => ({
              label: operation === "edit" ? "Edit Video" : "Continue Clip",
              description: operation === "edit" ? "Edit source footage" : "Generate the next segment",
              selected: inputMode === operation,
              action: operation,
            })),
            ...(happyWanOperations ?? []).map((operation) => ({
              label: operation === "edit" ? "Video Edit" : "Video Extend",
              description: operation === "edit" ? "Edit the first video" : "Extend the first video",
              selected: inputMode === operation,
              action: operation,
            })),
          ]
        : null,
    [supportsRefMode, inputMode, selectedModel?.model, selectedModel?.image_references_max, isMuseVideo2, isPixVerse, isKling45, transformOperations, happyWanOperations],
  );

  const hasContent =
    jobs.inProgress.length > 0 ||
    jobs.failed.length > 0 ||
    jobs.newlyCompleted.length > 0 ||
    gallery.items.length > 0 ||
    gallery.isInitialLoading;

  // ── Effects ──────────────────────────────────────────────────────────────

  // Consume a pending recreate payload (set by the lightbox Recreate button)
  // and populate the promptbox fields. Does NOT trigger generation. Subscribes
  // to the store so it fires even when the user is already on this route.
  //
  // References must commit BEFORE the prompt so the mention highlighter (which
  // builds its label regex from `referenceImages`/`referenceVideos`/etc.) knows
  // about every `@ImageN` before the contentEditable does its DOM sync. Without
  // this ordering, only the last reference's mention would end up colored.
  // Warn when a recreated generation's model is missing from the current
  // model list: selectedModel silently falls back to the default model, and
  // the restored prompt/settings may not be valid for it. Verified in its own
  // effect because the model list may still be loading when the recreate
  // payload is consumed.
  const [recreateModelIdToVerify, setRecreateModelIdToVerify] = useState<
    string | null
  >(null);
  useEffect(() => {
    if (!recreateModelIdToVerify || apiModels.length === 0) return;
    if (!apiModels.some((m) => m.model === recreateModelIdToVerify)) {
      toast.error(
        "The model used for this generation isn't available anymore. Using the default model instead.",
      );
    }
    setRecreateModelIdToVerify(null);
  }, [recreateModelIdToVerify, apiModels]);

  const pendingRecreate = useCreateVideoStore((s) => s.pendingRecreate);
  useEffect(() => {
    if (!pendingRecreate) return;
    const payload = useCreateVideoStore.getState().consumePendingRecreate();
    if (!payload) return;

    flushSync(() => {
      setRefs({
        referenceImages: payload.referenceImages,
        endFrameImage: payload.endFrameImage,
        referenceVideos: payload.referenceVideos ?? [],
        referenceAudios: payload.referenceAudios ?? [],
      });
      setUi({
        ...(payload.modelId ? { selectedModelId: payload.modelId } : {}),
        ...(payload.inputMode ? { inputMode: payload.inputMode } : {}),
      });
    });
    if (payload.modelId) setRecreateModelIdToVerify(payload.modelId);

    setUi({
      prompt: payload.prompt,
      ...(payload.aspectRatio ? { selectedSize: payload.aspectRatio } : {}),
      ...(payload.resolution ? { resolution: payload.resolution } : {}),
      ...(payload.durationSeconds != null
        ? { duration: payload.durationSeconds }
        : {}),
    });
    if (payload.generateWithSound != null) {
      setGenerateWithSound(
        payload.modelId ?? useCreateVideoStore.getState().ui.selectedModelId,
        payload.generateWithSound,
      );
    }
  }, [pendingRecreate, setUi, setGenerateWithSound]);

  // Consume reference images sent from the library ("Send to prompt").
  // Waits for the model list so the merge applies the real per-model cap —
  // the sender doesn't know which model is selected here. Reference-capable
  // models take the images as references (switching into reference mode so
  // they're visible); keyframe-only models take the first as the start frame.
  const pendingRefImages = useCreateVideoStore((s) => s.pendingRefImages);
  useEffect(() => {
    if (!pendingRefImages || apiModels.length === 0) return;
    const incoming = useCreateVideoStore.getState().consumePendingRefImages();
    if (!incoming || incoming.length === 0) return;
    const supportsRefs = !!selectedModel?.image_references_supported;
    const supportsKeyframe =
      !!selectedModel?.starting_keyframe_supported ||
      !!selectedModel?.starting_keyframe_required;
    const maxImages = supportsRefs
      ? (selectedModel?.image_references_max ?? 3)
      : supportsKeyframe
        ? 1
        : 0;
    const result = mergeRefImages(referenceImages, incoming, maxImages);
    if (result.added > 0) {
      setReferenceImages(result.next);
      if (supportsRefs && inputMode !== "edit" && inputMode !== "continue") {
        setUi({ inputMode: "reference" });
      }
    }
    toastMergeRefImagesOutcome(result, maxImages);
  }, [
    pendingRefImages,
    inputMode,
    apiModels,
    selectedModel,
    referenceImages,
    setReferenceImages,
    setUi,
  ]);

  // Consume reference videos sent from the library ("Send to prompt").
  // Only some models (e.g. Seedance) take video references — anything else
  // gets a toast instead of a silently hidden deck.
  const pendingRefVideos = useCreateVideoStore((s) => s.pendingRefVideos);
  useEffect(() => {
    if (!pendingRefVideos || apiModels.length === 0) return;
    const incoming = useCreateVideoStore.getState().consumePendingRefVideos();
    if (!incoming || incoming.length === 0) return;
    const nextOperation = happyWanOperation ?? videoTransformOperation ??
      (transformOperations?.includes("edit") ? "edit" : undefined);
    if (!supportsOmniVideoRefs && !nextOperation) {
      toast.error(
        "The selected model doesn't support video references — pick one that does (e.g. Seedance)",
      );
      return;
    }
    const existingTokens = new Set(referenceVideos.map((v) => v.mediaToken));
    const fresh = incoming.filter((v) => !existingTokens.has(v.mediaToken));
    void (async () => {
      const added = await buildVideoRefsToAdd(
        fresh,
        referenceVideos,
        !happyWanOperation && nextOperation === "edit" ? 5 : maxVideoRefs,
        !happyWanOperation && nextOperation === "edit" ? 30 : maxVideoRefDuration,
      );
      if (added.length > 0) {
        setReferenceVideos([...referenceVideos, ...added]);
        setUi({ inputMode: nextOperation ?? "reference" });
      }
    })();
  }, [
    pendingRefVideos,
    apiModels,
    supportsOmniVideoRefs,
    happyWanOperation,
    videoTransformOperation,
    transformOperations,
    referenceVideos,
    maxVideoRefs,
    maxVideoRefDuration,
    setReferenceVideos,
    setUi,
  ]);

  useEffect(() => {
    const cleanups = pollingCleanupsRef.current;
    const pendingBatches = useCreateVideoStore
      .getState()
      .batches.filter((b) => b.status === "pending" && b.jobToken);

    for (const batch of pendingBatches) {
      if (cleanups.has(batch.id)) continue;
      const stop = startVideoPolling(
        batch.jobToken!,
        (video) => {
          completeBatch(batch.id, video);
          cleanups.delete(batch.id);
          window.dispatchEvent(new Event("task-queue-update"));
        },
        (reason) => {
          failBatch(batch.id, reason);
          cleanups.delete(batch.id);
          window.dispatchEvent(new Event("task-queue-update"));
        },
      );
      cleanups.set(batch.id, stop);
    }

    return () => {
      cleanups.forEach((stop) => stop());
      cleanups.clear();
    };
  }, [completeBatch, failBatch]);

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleModelChange = useCallback(
    (item: PopoverItem) => {
      const model = item.action ? _modelLookup.get(item.action) : undefined;
      if (!model) return;
      const { ui: currentState, refs } = useCreateVideoStore.getState();

      const newSupportsKeyframe =
        !!model.starting_keyframe_supported ||
        !!model.starting_keyframe_required;
      const newSupportsRefs =
        !!model.image_references_supported ||
        !!model.video_references_supported ||
        !!model.audio_references_supported;

      const nextInputMode =
        model.model !== "muse_video_2" &&
        (model.model !== "pixverse_v7" || refs.referenceImages.length > 0 || refs.referenceVideos.length > 0 || refs.referenceAudios.length > 0) &&
        model.model !== "kling_4p5" &&
        currentState.inputMode === "reference" &&
        newSupportsRefs
          ? "reference"
          : "keyframe";

      // Aspect ratio / resolution / count / duration / sound are preserved and
      // resolved against the new model at read time, so the user's choices
      // survive model switches. Only input mode (capability-bound) is recomputed.
      setUi({
        selectedModelId: model.model,
        prompt: switchImageMentions(
          currentState.prompt,
          currentState.selectedModelId,
          model.model,
          model.image_references_supported ? refs.referenceImages.length : 0,
        ),
        inputMode: nextInputMode,
      });

      // Only clear media that the new model can't use in any mode.
      if (!newSupportsKeyframe && !model.image_references_supported) {
        setReferenceImages([]);
      }
      if (!model.ending_keyframe_supported) {
        setEndFrameImage(undefined);
      }
      if (!model.video_references_supported) {
        setReferenceVideos([]);
      }
      if (!model.audio_references_supported) {
        setReferenceAudios([]);
      }
    },
    [setUi],
  );

  const handleSizeChange = useCallback(
    (item: PopoverItem) => {
      if (item.action) setSelectedSize(item.action);
    },
    [setSelectedSize],
  );

  const handleResolutionChange = useCallback(
    (item: PopoverItem) => {
      const draft = item.action === "seedance-draft";
      setDraftPreviewSelected(draft);
      if (!draft) setResolution(item.action ?? LABEL_TO_RES[item.label] ?? item.label);
    },
    [setResolution],
  );

  const handleBitrateChange = useCallback(
    (item: PopoverItem) =>
      setBitrate(LABEL_TO_BITRATE[item.label] ?? item.label),
    [setBitrate],
  );

  const handleOutputFormatChange = useCallback(
    (item: PopoverItem) => {
      if (item.action) setUi({ outputFormat: item.action });
    },
    [setUi],
  );

  const handleInputModeChange = useCallback(
    (item: PopoverItem) => {
      const mode = item.action;
      if (mode === inputMode) return;
      if (mode === "edit" || mode === "continue" || mode === "extend") {
        const supportsMode = mode === "extend" ? happyWanOperations?.includes(mode)
          : mode === "continue" ? transformOperations?.includes(mode)
          : transformOperations?.includes(mode) || happyWanOperations?.includes(mode);
        if (!supportsMode) return;
        setUi({ inputMode: mode });
        setEndFrameImage(undefined);
        if (mode === "continue") setReferenceVideos(referenceVideos.slice(0, 1));
      } else if (mode === "reference") {
        // Some models (e.g. Grok) cap duration lower in image-reference mode.
        const cap = selectedModel?.duration_seconds_max_with_image_references;
        const clamped = cap != null && (duration ?? 0) > cap ? cap : undefined;
        setUi({
          inputMode: mode,
          ...(clamped != null ? { duration: clamped } : {}),
        });
        setEndFrameImage(undefined);
        if (!supportsOmniVideoRefs) setReferenceVideos([]);
      } else if (mode === "keyframe") {
        setUi({ inputMode: mode });
        setReferenceVideos([]);
        setReferenceAudios([]);
      }
    },
    [inputMode, duration, selectedModel, setUi, transformOperations, happyWanOperations, supportsOmniVideoRefs, referenceVideos],
  );

  const imagePickerMax = Math.max(
    1,
    (isReferenceMode ? (selectedModel?.image_references_max ?? 3) : 1) -
      referenceImages.length,
  );

  const handlePickerSelect = useCallback(
    (id: string) => {
      setPickerSelectedIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= imagePickerMax) {
          return imagePickerMax === 1 ? [id] : prev;
        }
        return [...prev, id];
      });
    },
    [imagePickerMax],
  );

  const handleEndFramePickerSelect = useCallback((id: string) => {
    setEndFramePickerSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      // Single-select: auto-swap
      return [id];
    });
  }, []);

  const handleLibraryImageSelect = useCallback(
    (items: GalleryItem[]) => {
      const maxImages = isReferenceMode
        ? (selectedModel?.image_references_max ?? 3)
        : 1;
      const availableSlots = Math.max(0, maxImages - referenceImages.length);
      const newImages: RefImage[] = items
        .slice(0, availableSlots)
        .map((item) => ({
          id: Math.random().toString(36).substring(7), // NOSONAR: UI-only id or cosmetic value, never a secret.
          url: item.thumbnail || item.fullImage || "",
          fullUrl: item.fullImage || undefined,
          file: new File([], "library-image"),
          mediaToken: item.id,
        }));
      setReferenceImages([...referenceImages, ...newImages]);
      setIsImagePickerOpen(false);
    },
    [referenceImages, isReferenceMode, selectedModel],
  );

  const videoRefPickerMax = Math.max(1, maxVideoRefs - referenceVideos.length);

  const handleVideoRefPickerSelect = useCallback(
    (id: string) => {
      setVideoRefPickerSelectedIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= videoRefPickerMax) {
          return videoRefPickerMax === 1 ? [id] : prev;
        }
        return [...prev, id];
      });
    },
    [videoRefPickerMax],
  );

  const handleLibraryVideoSelect = useCallback(
    async (items: GalleryItem[]) => {
      setIsVideoRefPickerOpen(false);
      const candidates: RefVideo[] = items
        .filter((item) => !!item.fullImage)
        .map((item) => ({
          id: Math.random().toString(36).substring(7), // NOSONAR: UI-only id or cosmetic value, never a secret.
          url: item.fullImage!,
          file: new File([], "library-video"),
          mediaToken: item.id,
          duration: 0,
        }));
      const added = await buildVideoRefsToAdd(
        candidates,
        referenceVideos,
        maxVideoRefs,
        maxVideoRefDuration,
      );
      if (added.length > 0) {
        setReferenceVideos([...referenceVideos, ...added]);
      }
    },
    [referenceVideos, maxVideoRefs, maxVideoRefDuration, setReferenceVideos],
  );

  const maxAudioRefs = selectedModel?.audio_references_max ?? 2;
  const maxAudioRefDurationTotal =
    selectedModel?.audio_references_max_total_duration_seconds ?? 30;
  const audioRefPickerMax = Math.max(1, maxAudioRefs - referenceAudios.length);

  const handleAudioRefPickerSelect = useCallback(
    (id: string) => {
      setAudioRefPickerSelectedIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= audioRefPickerMax) {
          return audioRefPickerMax === 1 ? [id] : prev;
        }
        return [...prev, id];
      });
    },
    [audioRefPickerMax],
  );

  const handleLibraryAudioSelect = useCallback(
    async (items: GalleryItem[]) => {
      setIsAudioRefPickerOpen(false);
      const availableSlots = Math.max(0, maxAudioRefs - referenceAudios.length);
      const picked = items.slice(0, availableSlots);

      const added: RefAudio[] = [];
      let total = referenceAudios.reduce((sum, a) => sum + a.duration, 0);
      for (const item of picked) {
        const url = item.fullImage;
        if (!url) continue;
        const duration =
          item.durationMillis != null
            ? item.durationMillis / 1000
            : await getAudioDurationFromUrl(url);
        if (duration <= 0) {
          toast.error("Could not read audio file");
          continue;
        }
        if (Math.round((total + duration) * 1000) > maxAudioRefDurationTotal * 1000) {
          toast.error(
            `Audio too long — max ${maxAudioRefDurationTotal}s total (${Number((maxAudioRefDurationTotal - total).toFixed(2))}s remaining)`,
          );
          continue;
        }
        total += duration;
        added.push({
          id: Math.random().toString(36).substring(7), // NOSONAR: UI-only id or cosmetic value, never a secret.
          url,
          file: new File([], "library-audio"),
          mediaToken: item.id,
          duration,
        });
      }
      if (added.length > 0) {
        setReferenceAudios([...referenceAudios, ...added]);
      }
    },
    [
      referenceAudios,
      maxAudioRefs,
      maxAudioRefDurationTotal,
      setReferenceAudios,
    ],
  );

  const handleEndFrameLibrarySelect = useCallback((items: GalleryItem[]) => {
    const item = items[0];
    if (!item) return;
    setEndFrameImage({
      id: Math.random().toString(36).substring(7), // NOSONAR: UI-only id or cosmetic value, never a secret.
      url: item.thumbnail || item.fullImage || "",
      fullUrl: item.fullImage || undefined,
      file: new File([], "library-image"),
      mediaToken: item.id,
    });
    setIsEndFramePickerOpen(false);
  }, []);

  // Each picker only greys out tokens already in its own slot, so the same
  // media file can't be added twice to one field. Reusing an image across
  // slots (e.g. the same image as start AND end frame) stays allowed.
  const usedImageTokens = useMemo(
    () =>
      referenceImages
        .map((img) => img.mediaToken)
        .filter((t): t is string => !!t),
    [referenceImages],
  );

  const usedEndFrameTokens = useMemo(
    () => (endFrameImage?.mediaToken ? [endFrameImage.mediaToken] : []),
    [endFrameImage],
  );

  const usedAudioTokens = useMemo(
    () =>
      referenceAudios.map((a) => a.mediaToken).filter((t): t is string => !!t),
    [referenceAudios],
  );

  const submitVideo = useCallback(
    async (baseParams: GenerateVideoParams, modelLabel: string, promptLabel: string) => {
      const batchId = startBatch(
        promptLabel,
        modelLabel,
        (baseParams.numVideos ?? 1) > 1 ? baseParams.numVideos : undefined,
      );

      let queued = false;
      try {
        console.log("[generate-video] enqueueing job...");
        const result = await enqueueVideoGeneration(baseParams);
        console.log("[generate-video] enqueue result", result);

        if (!result.success || !result.jobToken) {
          console.warn("[generate-video] enqueue failed", result.error);
          // 402 Payment Required: the user is out of credits. Drop the pending
          // card and surface the upgrade modal instead of a failed-card error.
          if (result.errorCode === 402) {
            dismissBatch(batchId);
            openInsufficientCredits();
          } else {
            // Always toast: batches that fail at enqueue never got a job token,
            // so the gallery's failed-card rendering never shows them, and a
            // silent failBatch here looks like the button did nothing.
            if (result.errorCode != null && result.errorCode >= 500) {
              toast.error(OMNI_GENERATE_OUTAGE_MESSAGE);
            } else {
              toast.error(result.error ?? "Failed to start generation");
            }
            failBatch(batchId, result.error ?? "Failed to start generation");
          }
        } else {
          queued = true;
          setBatchJobToken(batchId, result.jobToken);
          console.log("[generate-video] polling started", {
            jobToken: result.jobToken,
          });

          const stopPolling = startVideoPolling(
            result.jobToken,
            (video) => {
              console.log("[generate-video] complete", {
                batchId,
                media_token: video.media_token,
              });
              completeBatch(batchId, video);
              pollingCleanupsRef.current.delete(batchId);
              window.dispatchEvent(new Event("task-queue-update"));
            },
            (reason) => {
              console.warn("[generate-video] poll failed", { batchId, reason });
              failBatch(batchId, reason);
              pollingCleanupsRef.current.delete(batchId);
              window.dispatchEvent(new Event("task-queue-update"));
            },
          );
          pollingCleanupsRef.current.set(batchId, stopPolling);
        }
      } catch (err) {
        console.error("[generate-video] unexpected error", err);
        toast.error("Network error - please try again");
        failBatch(batchId, "Network error - please try again");
      }

      window.dispatchEvent(new Event("credits-change"));
      window.dispatchEvent(new Event("task-queue-update"));
      console.log("[generate-video] done enqueuing");
      return queued;
    },
    [startBatch, setBatchJobToken, completeBatch, failBatch, dismissBatch, openInsufficientCredits],
  );

  const handleGenerate = useCallback(async () => {
    if (!loggedIn) {
      openSignupCta();
      return;
    }
    if (videoInputError) {
      toast.error(videoInputError);
      return;
    }
    if (needsImage) {
      toast.error(
        "Add a starting frame — this model can't generate from text alone.",
      );
      return;
    }
    if ((!prompt.trim() && !pixVerseFrame) || isGeneratingRef.current) {
      console.log("[generate-video] blocked", {
        hasPrompt: !!prompt.trim(),
        isGenerating: isGeneratingRef.current,
      });
      return;
    }
    if (!selectedModel) {
      // Models come from an API fetch; without one the submit would be a
      // silent no-op, which reads as a dead button.
      toast.error("Models are still loading. Try again in a moment.");
      return;
    }
    if (
      selectedModel.model === "kling_4p0" &&
      isReferenceMode &&
      referenceVideos.some((video) => video.duration > 0 && video.duration < 3)
    ) {
      toast.error("Kling 4.0 reference videos must be at least 3 seconds each.");
      return;
    }
    if (
      selectedModel.model === "magi_2" &&
      isReferenceMode &&
      [...referenceVideos, ...referenceAudios].some(
        (clip) => clip.duration > 0 && clip.duration < 2,
      )
    ) {
      toast.error("MAGI-2 reference video and audio clips must be at least 2 seconds each.");
      return;
    }
    if (promptExceedsLimit) {
      toast.error(
        `Prompt exceeds the ${maxPromptLength} character limit for this model`,
      );
      return;
    }
    console.log("[generate-video] starting", {
      model: selectedModel.model,
      numVideos,
      inputMode,
      isReferenceMode,
    });
    isGeneratingRef.current = true;
    setIsGenerating(true);

    const startFrameToken =
      !isReferenceMode && supportsImagePrompts && referenceImages.length > 0
        ? referenceImages[0].mediaToken
        : undefined;
    const endFrameToken =
      !isReferenceMode && hasEndFrame && endFrameImage?.mediaToken
        ? endFrameImage.mediaToken
        : undefined;
    const referenceImageTokens =
      isReferenceMode && supportsImagePrompts && referenceImages.length > 0
        ? referenceImages
            .map((img) => img.mediaToken)
            .filter((t): t is string => typeof t === "string" && t.length > 0)
        : undefined;
    const referenceVideoTokens =
      isReferenceMode && supportsVideoRefs ? usedVideoTokens : undefined;
    const referenceAudioTokens =
      isReferenceMode && supportsAudioRefs && referenceAudios.length > 0
        ? referenceAudios
            .map((a) => a.mediaToken)
            .filter((t): t is string => typeof t === "string" && t.length > 0)
        : undefined;

    // Extract character tokens from @-mentions in the prompt, resolving to
    // exactly one token per mentioned name. Match longest names first and
    // require a non-word boundary after so `@Bob` doesn't false-match inside
    // `@Bobby`, and only pick up characters that still exist in the current
    // store (stale names are ignored). Several characters can share a name;
    // prefer the user's explicit pick (mentionSelections), else the newest
    // (store is newest-first).
    const mentionedTokens = (() => {
      if (activeCharacters.length === 0) return [];
      const byName = new Map<string, StoredCharacter[]>();
      for (const c of activeCharacters) {
        byName.set(c.name, [...(byName.get(c.name) ?? []), c]);
      }
      const names = [...byName.keys()].sort((a, b) => b.length - a.length);
      const tokens: string[] = [];
      for (const name of names) {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (!new RegExp(`@${escaped}(?![\\w])`).test(prompt)) continue;
        const candidates = byName.get(name)!;
        const chosen =
          candidates.find(
            (c) => c.character_token === mentionSelections[name],
          ) ?? candidates[0];
        tokens.push(chosen.character_token);
      }
      return tokens;
    })();
    const referenceCharacterTokens =
      mentionedTokens.length > 0 ? mentionedTokens : undefined;

    const baseParams: GenerateVideoParams = {
      seedanceDraft: seedanceDraft ? { operation: "preview" } : undefined,
      happyWanOperation,
      videoTransformOperation,
      prompt: prompt.trim(),
      model: selectedModel.model,
      numVideos,
      aspectRatio: generationAspectRatio,
      duration: generationDuration,
      resolution: hasResolutionOptions
        ? (resolution ?? selectedModel.resolution_default ?? undefined)
        : undefined,
      bitrate: hasBitrateOptions
        ? (bitrate ?? selectedModel.bitrate_default ?? undefined)
        : undefined,
      outputFormat: hasOutputFormatOptions ? outputFormat : undefined,
      generateAudio: hasSound ? generateWithSound : undefined,
      startFrameImageMediaToken: startFrameToken?.length
        ? startFrameToken
        : undefined,
      endFrameImageMediaToken: endFrameToken?.length
        ? endFrameToken
        : undefined,
      referenceImageMediaTokens: referenceImageTokens?.length
        ? referenceImageTokens
        : undefined,
      referenceVideoMediaTokens: referenceVideoTokens?.length
        ? referenceVideoTokens
        : undefined,
      referenceAudioMediaTokens: referenceAudioTokens?.length
        ? referenceAudioTokens
        : undefined,
      referenceCharacterTokens,
    };
    console.log("[generate-video] params", baseParams);

    await submitVideo(baseParams, selectedModel.full_name ?? selectedModel.model, prompt);
    setIsGenerating(false);
    isGeneratingRef.current = false;
  }, [
    loggedIn,
    openSignupCta,
    prompt,
    needsImage,
    pixVerseFrame,
    videoInputError,
    isReferenceMode,
    inputMode,
    supportsVideoRefs,
    supportsAudioRefs,
    happyWanOperation,
    videoTransformOperation,
    selectedModel,
    maxPromptLength,
    promptExceedsLimit,
    generationAspectRatio,
    numVideos,
    generationDuration,
    seedanceDraft,
    resolution,
    bitrate,
    generateWithSound,
    outputFormat,
    hasResolutionOptions,
    hasBitrateOptions,
    hasOutputFormatOptions,
    hasSound,
    supportsImagePrompts,
    hasEndFrame,
    referenceImages,
    endFrameImage,
    referenceVideos,
    usedVideoTokens,
    referenceAudios,
    activeCharacters,
    submitVideo,
  ]);

  // Video/audio reference row, shared by the mobile and desktop forms.
  const mediaReferenceRow =
    isReferenceMode && (supportsVideoRefs || supportsAudioRefs) ? (
      <MediaReferenceRow
        videoSupported={supportsVideoRefs}
        audioSupported={supportsAudioRefs}
        referenceVideos={referenceVideos}
        onReferenceVideosChange={setReferenceVideos}
        maxVideoCount={maxVideoRefs}
        maxVideoRefDuration={maxVideoRefDuration}
        allowQuicktimeUploads={canUseQuicktime}
        onPickVideoFromLibrary={() => setIsVideoRefPickerOpen(true)}
        referenceAudios={referenceAudios}
        onReferenceAudiosChange={setReferenceAudios}
        maxAudioCount={selectedModel?.audio_references_max ?? 2}
        maxAudioRefDuration={
          selectedModel?.audio_references_max_total_duration_seconds ?? 30
        }
        onPickAudioFromLibrary={() => setIsAudioRefPickerOpen(true)}
      />
    ) : undefined;

  // ── Mobile form ───────────────────────────────────────────────────────

  const activeResolutionLabel = resolutionItems?.find((i) => i.selected)?.label;
  const activeBitrateLabel = bitrateItems?.find((i) => i.selected)?.label;
  const activeOutputFormatLabel = outputFormatItems?.find((i) => i.selected)?.label;
  const outputSummary = [
    generationDuration != null ? `${generationDuration}s` : undefined,
    activeResolutionLabel,
    activeBitrateLabel,
    activeOutputFormatLabel,
  ]
    .filter(Boolean)
    .join(" · ");

  const mobileForm = (
    <MobilePromptForm
      prompt={prompt}
      onPromptChange={setPrompt}
      onSubmit={handleGenerate}
      isSubmitting={isGenerating}
      credits={estimatedCredits}
      placeholder={promptPlaceholder}
      mentionItems={mentionItems.length > 0 ? mentionItems : undefined}
      onMentionSelect={handleMentionSelect}
      mentionSelections={mentionSelections}
      disabled={submitDisabled}
      autoAdvance={loggedIn && (!!prompt.trim() || pixVerseFrame) && !isGenerating && !needsImage && !videoInputError && !promptExceedsLimit}
      banner={
        requiresImageInput || videoInputError ? (
          <div className="flex items-start gap-2.5 border border-amber-500/40 bg-ui-panel px-3.5 py-2.5 text-xs text-amber-100">
            <InfoIcon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-400" />
            <span>{videoInputError ?? "This model can’t generate from text alone — add a starting frame to animate your prompt."}</span>
          </div>
        ) : undefined
      }
      inputModeSelector={
        inputModeItems ? (
          <div className="grid grid-cols-2 gap-2">
            {inputModeItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleInputModeChange(item)}
                className={`border px-3 py-2.5 text-left transition-colors ${
                  item.selected
                    ? "border-white bg-white/10"
                    : "border-ui-panel-border bg-ui-controls hover:bg-ui-controls/80"
                }`}
              >
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg">
                  {item.label}
                </span>
                <span className="block text-xs text-base-fg/55">
                  {item.description}
                </span>
              </button>
            ))}
          </div>
        ) : undefined
      }
      modelField={
        <MobileSelectField
          label="Model"
          title="Select Model"
          items={modelItems}
          onSelect={handleModelChange}
        />
      }
      frames={
        supportsImagePrompts ? (
          <ImagePromptRow
            maxImagePromptCount={
              isReferenceMode ? (selectedModel?.image_references_max ?? 3) : 1
            }
            referenceImages={referenceImages}
            setReferenceImages={setReferenceImages}
            onPickFromLibrary={
              supportsImagePrompts
                ? () => setIsImagePickerOpen(true)
                : undefined
            }
            isVideo
            isReferenceMode={isReferenceMode}
            endFrameImage={endFrameImage}
            setEndFrameImage={setEndFrameImage}
            showEndFrameSection={hasEndFrame}
            onPickEndFrameFromLibrary={
              hasEndFrame ? () => setIsEndFramePickerOpen(true) : undefined
            }
          />
        ) : undefined
      }
      mediaRefs={mediaReferenceRow}
      settingsFields={
        <>
          {hasSizeOptions && (
            <MobileSelectField
              label="Aspect ratio"
              items={sizeItems}
              onSelect={handleSizeChange}
            />
          )}
          {hasSound && (
            <div className="flex items-center justify-between rounded-[3px] border border-ui-panel-border bg-ui-controls px-3.5 py-2.5">
              <span className="flex items-center gap-2 text-sm font-medium text-base-fg/70">
                <AudioLinesIcon className="h-4 w-4" />
                Audio
              </span>
              <ToggleButton
                isActive={generateWithSound}
                icon={AudioLinesIcon}
                activeIcon={AudioLinesIcon}
                label={generateWithSound ? "On" : "Off"}
                onClick={toggleGenerateWithSound}
              />
            </div>
          )}
          {(durationRange || resolutionItems || bitrateItems || outputFormatItems) && (
            <>
              <MobileFieldButton
                label="Output"
                icon={<ClockIcon className="h-4 w-4" />}
                value={outputSummary}
                onClick={() => setIsOutputDrawerOpen(true)}
              />
              <SettingsDrawer
                open={isOutputDrawerOpen}
                onOpenChange={setIsOutputDrawerOpen}
                title="Output"
              >
                {durationRange && (
                  <DrawerSection label="Duration">
                    <div className="px-3 pb-1 pt-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1">
                          <SliderV2
                            min={durationRange.min}
                            max={durationRange.max}
                            value={localDuration}
                            onChange={handleDurationSlide}
                            step={1}
                            suffix="s"
                            variant="filled"
                          />
                        </div>
                        <span className="text-base-fg min-w-6 shrink-0 text-sm font-medium tabular-nums">
                          {localDuration}s
                        </span>
                      </div>
                      <div className="text-base-fg/40 mt-1.5 flex justify-between px-0.5 text-[11px] tabular-nums">
                        <span>{durationRange.min}s</span>
                        <span>{durationRange.max}s</span>
                      </div>
                    </div>
                  </DrawerSection>
                )}
                {resolutionItems && (
                  <DrawerSection label="Resolution">
                    <DrawerOptionList
                      items={resolutionItems}
                      onSelect={handleResolutionChange}
                    />
                  </DrawerSection>
                )}
                {bitrateItems && (
                  <DrawerSection label="Bitrate">
                    <DrawerOptionList
                      items={bitrateItems}
                      onSelect={handleBitrateChange}
                    />
                  </DrawerSection>
                )}
                {outputFormatItems && (
                  <DrawerSection label="Output Format">
                    <DrawerOptionList
                      items={outputFormatItems}
                      onSelect={handleOutputFormatChange}
                    />
                  </DrawerSection>
                )}
              </SettingsDrawer>
            </>
          )}
        </>
      }
      countField={!seedanceDraft && (
        <MobileCountStepper
          value={numVideos}
          onChange={setNumVideos}
          max={selectedModel?.batch_size_max ?? 4}
          options={selectedModel?.batch_size_options}
        />
      )}
      extraActions={
        supportsCharacters ? (
          <button
            type="button"
            onClick={() => setIsCharactersModalOpen(true)}
            className="flex h-11 items-center justify-center gap-1 border border-ui-controls-border bg-ui-controls px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg transition-colors hover:bg-ui-controls/80"
          >
            @Characters
          </button>
        ) : undefined
      }
    />
  );

  // ── Render ────────────────────────────────────────────────────────────

  return (
    <CreateMediaPageShell
      title="Create Video - ArtCraft"
      description="Generate stunning AI videos with ArtCraft"
      authChecked={authChecked}
      hasContent={hasContent}
      showAutoplayToggle
      showSelectToggle
      emptyStateTitle="Create Video"
      emptyStateSubtitle="Describe a scene. See it in motion."
      emptyStateCta={
        loggedIn ? undefined : (
          <Button
            variant="primary"
            onClick={openSignupCta}
            icon={SparklesIcon}
            className="h-12 px-6"
          >
            Sign up to create
          </Button>
        )
      }
      bottomOffset={promptHeight + 24}
      modelItems={modelItems}
      onModelChange={handleModelChange}
      promptForm={mobileForm}
      gridContent={
        <GenerationGallery
          inProgressJobs={enrichedInProgress}
          failedJobs={jobs.failed}
          onDismissFailed={jobs.dismissFailed}
          newlyCompletedItems={jobs.newlyCompleted}
          galleryItems={gallery.items}
          newlyCompletedTokens={newlyCompletedTokens}
          hasMore={gallery.hasMore}
          isLoading={gallery.isLoading}
          isInitialLoading={gallery.isInitialLoading}
          onLoadMore={gallery.loadMore}
          onGalleryItemClick={lightbox.handleGalleryItemClick}
          selectable
          selectionBarBottomOffset={promptHeight + 24}
        />
      }
      promptBox={
        <div
          ref={promptBoxRef}
          className="animate-fade-in-up fixed bottom-2 sm:bottom-3 right-0 z-30 mx-auto max-w-6xl px-2 sm:px-4 transition-[left] duration-200 ease-linear"
          style={{
            animationDelay: "150ms",
            left: "var(--ac-sidebar-offset, 0px)",
          }}
        >
          {/* {selectedModel?.model === "seedance_2p0" && (
            <div className="mb-2 flex items-start gap-2.5 border border-yellow-500/40 bg-ui-panel px-3.5 py-2.5 text-xs text-yellow-200">
              <TriangleAlertIcon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-yellow-400" />
              <span>
                Seedance 2.0 is in Early Alpha. Generations may be slow and may experience outages.
                Seedance may reject safe inputs unexpectedly. Try several short generations before longer ones.
              </span>
            </div>
          )} */}
          {(requiresImageInput || videoInputError) && (
            <div className="mb-2 flex items-start gap-2.5 border border-amber-500/40 bg-ui-panel px-3.5 py-2.5 text-xs text-amber-100">
              <InfoIcon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-400" />
              <span>{videoInputError ?? "This model can’t generate from text alone — add a starting frame to animate your prompt."}</span>
            </div>
          )}
          <PromptBox
            prompt={prompt}
            onPromptChange={setPrompt}
            onSubmit={handleGenerate}
            isSubmitting={isGenerating}
            disabled={submitDisabled}
            credits={estimatedCredits}
            maxPromptLength={maxPromptLength}
            promptLength={promptLength}
            placeholder={promptPlaceholder}
            supportsImagePrompts={supportsImagePrompts}
            maxImagePromptCount={
              isReferenceMode ? (selectedModel?.image_references_max ?? 3) : 1
            }
            referenceImages={referenceImages}
            onReferenceImagesChange={setReferenceImages}
            isVideo
            isReferenceMode={isReferenceMode}
            endFrameImage={endFrameImage}
            onEndFrameImageChange={setEndFrameImage}
            showEndFrameSection={hasEndFrame}
            onPickFromLibrary={
              supportsImagePrompts
                ? () => setIsImagePickerOpen(true)
                : undefined
            }
            onPickEndFrameFromLibrary={
              hasEndFrame ? () => setIsEndFramePickerOpen(true) : undefined
            }
            modelSelector={
              <Tooltip
                content="Model"
                position="top"
                className="z-50"
                closeOnClick
              >
                <PopoverMenu
                  items={groupedModelItems}
                  onSelect={handleModelChange}
                  mode="toggle"
                  panelTitle="Select Model"
                  panelClassName="w-[280px]"
                  richList
                  triggerIcon={
                    <img
                      src={getCreatorIconPathForModelId(
                        selectedModel?.model ?? "",
                      )}
                      alt=""
                      className="h-4 w-4 icon-auto-contrast"
                    />
                  }
                />
              </Tooltip>
            }
            onClearAllRefs={() =>
              setRefs({
                referenceImages: [],
                endFrameImage: undefined,
                referenceVideos: [],
                referenceAudios: [],
              })
            }
            mentionItems={mentionItems.length > 0 ? mentionItems : undefined}
            onMentionSelect={handleMentionSelect}
            mentionSelections={mentionSelections}
            videoRefsSupported={supportsVideoRefs}
            referenceVideos={supportsVideoRefs ? referenceVideos : []}
            onReferenceVideosChange={supportsVideoRefs ? setReferenceVideos : undefined}
            maxVideoCount={maxVideoRefs}
            maxVideoRefDuration={maxVideoRefDuration}
            allowQuicktimeUploads={canUseQuicktime}
            onPickVideoFromLibrary={
              supportsVideoRefs
                ? () => setIsVideoRefPickerOpen(true)
                : undefined
            }
            audioRefsSupported={supportsAudioRefs}
            referenceAudios={supportsAudioRefs ? referenceAudios : []}
            onReferenceAudiosChange={supportsAudioRefs ? setReferenceAudios : undefined}
            maxAudioCount={selectedModel?.audio_references_max ?? 2}
            maxAudioRefDuration={
              selectedModel?.audio_references_max_total_duration_seconds ?? 30
            }
            onPickAudioFromLibrary={
              supportsAudioRefs
                ? () => setIsAudioRefPickerOpen(true)
                : undefined
            }
            rightToolbar={!seedanceDraft && (
              <GenerationCountPicker
                batchSizeMax={selectedModel?.batch_size_max ?? 4}
                batchSizeOptions={selectedModel?.batch_size_options}
                currentCount={numVideos}
                handleCountChange={setNumVideos}
                panelTitle="No. of videos"
              />
            )}
            leftToolbar={
              <>
                {hasSizeOptions && (
                  <Tooltip
                    content="Aspect Ratio"
                    position="top"
                    className="z-50"
                    closeOnClick
                  >
                    <PopoverMenu
                      items={sizeItems}
                      onSelect={handleSizeChange}
                      mode="toggle"
                      panelTitle="Aspect Ratio"
                      showIconsInList
                      triggerIcon={
                        AUTO_RATIOS.has(selectedSize) ? (
                          <AutoIcon />
                        ) : (
                          <AspectRatioIcon commonAspectRatio={selectedSize} />
                        )
                      }
                    />
                  </Tooltip>
                )}
                {resolutionItems && (
                  <Tooltip
                    content="Resolution"
                    position="top"
                    className="z-50"
                    closeOnClick
                  >
                    <PopoverMenu
                      items={resolutionItems}
                      onSelect={handleResolutionChange}
                      mode="toggle"
                      panelTitle="Resolution"
                    />
                  </Tooltip>
                )}
                {bitrateItems && (
                  <Tooltip
                    content="Bitrate"
                    position="top"
                    className="z-50"
                    closeOnClick
                  >
                    <PopoverMenu
                      items={bitrateItems}
                      onSelect={handleBitrateChange}
                      mode="toggle"
                      panelTitle="Bitrate"
                    />
                  </Tooltip>
                )}
                {outputFormatItems && (
                  <Tooltip
                    content="Output Format"
                    position="top"
                    className="z-50"
                    closeOnClick
                  >
                    <PopoverMenu
                      items={outputFormatItems}
                      onSelect={handleOutputFormatChange}
                      mode="toggle"
                      panelTitle="Output Format"
                    />
                  </Tooltip>
                )}
                {durationRange && (
                  <Tooltip content="Duration" position="top" className="z-50">
                    <PopoverMenu
                      mode="default"
                      panelTitle="Duration"
                      triggerIcon={<ClockIcon className="h-3.5 w-3.5" />}
                      triggerLabel={`${effectiveDuration}s`}
                    >
                      <div className="w-[min(16rem,calc(100vw-2rem))] pb-0.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1">
                            <SliderV2
                              min={durationRange.min}
                              max={durationRange.max}
                              value={localDuration}
                              onChange={handleDurationSlide}
                              step={1}
                              suffix="s"
                              variant="filled"
                            />
                          </div>
                          <span className="text-base-fg min-w-6 shrink-0 text-sm font-medium tabular-nums">
                            {localDuration}s
                          </span>
                        </div>
                        <div className="text-base-fg/40 mt-1.5 flex justify-between px-0.5 text-[11px] tabular-nums">
                          <span>{durationRange.min}s</span>
                          <span>{durationRange.max}s</span>
                        </div>
                      </div>
                    </PopoverMenu>
                  </Tooltip>
                )}
                {hasSound && (
                  <Tooltip
                    content={generateWithSound ? "Sound: ON" : "Sound: OFF"}
                    position="top"
                    className="z-50"
                    delay={200}
                  >
                    <ToggleButton
                      isActive={generateWithSound}
                      icon={AudioLinesIcon}
                      activeIcon={AudioLinesIcon}
                      onClick={toggleGenerateWithSound}
                      className={
                        generateWithSound
                          ? "bg-white/10 hover:bg-white/15 border-white/40"
                          : undefined
                      }
                    />
                  </Tooltip>
                )}
                {inputModeItems && (
                  <Tooltip
                    content="Input Mode"
                    position="top"
                    className="z-50"
                    closeOnClick
                  >
                    <PopoverMenu
                      items={inputModeItems}
                      onSelect={handleInputModeChange}
                      mode="toggle"
                      panelTitle="Input Mode"
                    />
                  </Tooltip>
                )}
                {supportsCharacters && (
                  <button
                    type="button"
                    onClick={() => setIsCharactersModalOpen(true)}
                    className="flex h-9 items-center justify-center gap-1 border border-ui-controls-border bg-ui-controls px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg transition-colors duration-150 hover:bg-ui-controls/80"
                  >
                    @Characters
                  </button>
                )}
              </>
            }
          />
        </div>
      }
      modals={
        <>
          <GalleryModal
            mode="select"
            isOpen={isImagePickerOpen}
            onClose={() => setIsImagePickerOpen(false)}
            selectedItemIds={pickerSelectedIds}
            disabledItemIds={usedImageTokens}
            onSelectItem={handlePickerSelect}
            maxSelections={imagePickerMax}
            onUseSelected={handleLibraryImageSelect}
            forceFilter="image"
            hideFilter
          />
          <GalleryModal
            mode="select"
            isOpen={isEndFramePickerOpen}
            onClose={() => setIsEndFramePickerOpen(false)}
            selectedItemIds={endFramePickerSelectedIds}
            disabledItemIds={usedEndFrameTokens}
            onSelectItem={handleEndFramePickerSelect}
            maxSelections={1}
            onUseSelected={handleEndFrameLibrarySelect}
            forceFilter="image"
            hideFilter
          />
          <GalleryModal
            mode="select"
            isOpen={isVideoRefPickerOpen}
            onClose={() => setIsVideoRefPickerOpen(false)}
            selectedItemIds={videoRefPickerSelectedIds}
            disabledItemIds={usedVideoTokens}
            onSelectItem={handleVideoRefPickerSelect}
            maxSelections={videoRefPickerMax}
            onUseSelected={handleLibraryVideoSelect}
            forceFilter="video"
            hideFilter
          />
          <GalleryModal
            mode="select"
            isOpen={isAudioRefPickerOpen}
            onClose={() => setIsAudioRefPickerOpen(false)}
            selectedItemIds={audioRefPickerSelectedIds}
            disabledItemIds={usedAudioTokens}
            onSelectItem={handleAudioRefPickerSelect}
            maxSelections={audioRefPickerMax}
            onUseSelected={handleLibraryAudioSelect}
            forceFilter="audio"
            hideFilter
          />
          <CharactersModal
            isOpen={isCharactersModalOpen}
            onClose={() => setIsCharactersModalOpen(false)}
            onSelectCharacter={(character) => {
              const mention = `@${character.name}`;
              const spaceBefore =
                prompt.length > 0 && !prompt.endsWith(" ") ? " " : "";
              setPrompt(prompt + spaceBefore + mention + " ");
              setMentionSelections((prev) => ({
                ...prev,
                [character.name]: character.token,
              }));
              setIsCharactersModalOpen(false);
            }}
          />
          <Lightbox
            isOpen={lightbox.lightboxOpen}
            onClose={lightbox.closeLightbox}
            mediaToken={lightbox.lightboxItem?.id}
            cdnUrl={lightbox.lightboxItem?.fullImage}
            mediaClass={lightbox.lightboxItem?.mediaClass}
            batchImageToken={lightbox.lightboxItem?.batchImageToken}
            showBatchCarousel={false}
            onNavigatePrev={lightbox.navigatePrev}
            onNavigateNext={lightbox.navigateNext}
            onDeleted={gallery.removeItem}
            renderVideoActions={
              canFinishSeedanceDraft
                ? (mediaToken, model) => model === DEFAULT_MODEL_ID && (
                    <SeedanceDraftFinishActions
                      key={mediaToken}
                      mediaToken={mediaToken}
                      onFinish={async (resolution) => {
                        const success = await submitVideo(
                          { model: DEFAULT_MODEL_ID, resolution, seedanceDraft: { operation: "finish", media_token: mediaToken } },
                          "Seedance 2.5",
                          "Continue Seedance draft",
                        );
                        if (success) {
                          lightbox.closeLightbox();
                          toast.success("Seedance draft render queued");
                        }
                      }}
                    />
                  )
                : undefined
            }
          />
        </>
      }
    />
  );
}
