import { useCallback, useEffect, useMemo, useState } from "react";
import { FilterMediaClasses } from "@storyteller/api";
import type { OmniGenAudioModelDetails, SeedAudio15Mode } from "@storyteller/api";
import { PopoverMenu, type PopoverItem } from "@storyteller/ui-popover";
import { Tooltip } from "@storyteller/ui-tooltip";
import { Button, ToggleButton } from "@storyteller/ui-button";
import { SliderV2 } from "@storyteller/ui-sliderv2";
import { GalleryModal, type GalleryItem } from "@storyteller/ui-gallery-modal";
import {
  AudioTuningPopover,
  SoundsSettingsPopover,
  StylePromptRow,
  MUSICAL_KEYS,
  formatSampleRateHz,
  AUDIO_BPM_MIN,
  AUDIO_BPM_MAX,
  AUDIO_SPEED_MIN,
  AUDIO_SPEED_MAX,
  AUDIO_VOLUME_MIN,
  AUDIO_VOLUME_MAX,
  AUDIO_PITCH_MIN,
  AUDIO_PITCH_MAX,
} from "@storyteller/ui-promptbox";
import {
  PromptBox,
  ImagePromptRow,
  MediaReferenceRow,
  MobilePromptForm,
  MobileSelectField,
  MobileFieldButton,
  SettingsDrawer,
  DrawerOptionList,
  DrawerSection,
  getAudioDurationFromUrl,
  getVideoDurationFromUrl,
  type RefVideo,
  type RefAudio,
  type RefImage,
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
import { useCreateAudioStore } from "./create-audio-store";
import { SEED_AUDIO_15, SEED_AUDIO_LANGUAGES, SEED_AUDIO_MODES } from "./seed-audio-options";
import {
  enqueueAudioGeneration,
  AUDIO_MODELS_REQUIRING_AUDIO_REF,
} from "./generate-audio-api";
import type { AudioGenerationSettings } from "./generate-audio-api";
import { useAudioCostEstimate } from "../../lib/cost-estimate-api";
import { resolveModelNumberOption } from "../../lib/resolve-model-setting";
import {
  useOmniGenAudioModels,
  OMNI_GENERATE_OUTAGE_MESSAGE,
} from "@storyteller/omni-gen";
import {
  getCreatorIconPathForModelId,
  getModelDescription,
  getModelInfo,
} from "@storyteller/model-list";
import { toast } from "../../components/toast/toast";
import { useSignupCta } from "../../components/signup-cta-modal";
import { useInsufficientCredits } from "../../components/insufficient-credits-modal";
import { MicIcon, MicOffIcon, RepeatIcon, SparklesIcon } from "lucide-react";

// ── Constants ────────────────────────────────────────────────────────────

const DEFAULT_MODEL_ID = "suno_music";

const AUDIO_FILTER = [FilterMediaClasses.AUDIO];

const AUDIO_REF_MAX_DURATION_SECONDS = 600;
const SEED_AUDIO_SOURCE_MAX_SECONDS = 360;

const supports = (flag: boolean | null | undefined): boolean => flag === true;

// The lib ToggleButton still carries the old glassy look (2px transparent
// border, grey translucent blur). These overrides align the audio toggles
// with their sibling toolbar controls (the PopoverMenu triggers): flat
// ui-controls surface, 1px hairline border, 4px corners. Active keeps the
// brand tint as the on-state affordance.
const toolbarToggleClassName = (isActive: boolean): string =>
  isActive
    ? "rounded-[3px] border border-ui-controls-border backdrop-blur-none hover:border-ui-controls-border"
    : "rounded-[3px] border border-ui-controls-border bg-ui-controls backdrop-blur-none hover:bg-ui-controls/80";

// Store API model data alongside popover items via a lookup map
let _modelLookup = new Map<string, OmniGenAudioModelDetails>();

function buildModelPopoverItems(
  models: OmniGenAudioModelDetails[],
  selectedId: string,
): PopoverItem[] {
  _modelLookup = new Map(models.map((m) => [m.model, m]));
  return models.map((model) => ({
    label: model.full_name || model.model,
    selected: model.model === selectedId,
    description: getModelDescription(model.model, model.extra_info_short),
    info: getModelInfo(model.model, model.extra_info) || undefined,
    icon: (
      <img
        src={getCreatorIconPathForModelId(model.model)}
        alt={`${model.model} logo`}
        className="h-4 w-4 icon-auto-contrast"
      />
    ),
    action: model.model, // use action to carry the model id
  }));
}

// ── Component ────────────────────────────────────────────────────────────

export default function CreateAudio() {
  const { user, authChecked } = useAuthCheck();
  const { loggedIn, openSignupCta } = useSignupCta();
  const openInsufficientCredits = useInsufficientCredits();
  const { promptBoxRef, promptHeight } = usePromptHeight();

  // Fetch models from API
  const { models: apiModels } = useOmniGenAudioModels();

  // UI state
  const ui = useCreateAudioStore((s) => s.ui);
  const setUi = useCreateAudioStore((s) => s.setUi);

  const selectedModel = useMemo((): OmniGenAudioModelDetails | undefined => {
    if (!apiModels.length) return undefined;
    if (ui.selectedModelId) {
      return (
        apiModels.find((m) => m.model === ui.selectedModelId) ??
        apiModels.find((m) => m.model === DEFAULT_MODEL_ID) ??
        apiModels[0]
      );
    }
    return apiModels.find((m) => m.model === DEFAULT_MODEL_ID) ?? apiModels[0];
  }, [apiModels, ui.selectedModelId]);

  const prompt = ui.prompt;
  const setPrompt = useCallback((v: string) => setUi({ prompt: v }), [setUi]);
  const setStylePrompt = useCallback(
    (v: string) => setUi({ stylePrompt: v }),
    [setUi],
  );

  const [seedAudioMode, setSeedAudioMode] = useState<SeedAudio15Mode>("text_to_audio");
  const [targetLanguage, setTargetLanguage] = useState("");
  const [referenceVideos, setReferenceVideos] = useState<RefVideo[]>([]);
  const [isVideoPickerOpen, setIsVideoPickerOpen] = useState(false);
  const [videoPickerSelection, setVideoPickerSelection] = useState<string[]>([]);
  const isSeedAudio15 = selectedModel?.model === SEED_AUDIO_15;
  const isDubbing = isSeedAudio15 && seedAudioMode === "video_dubbing";
  const isTranslation = isSeedAudio15 && seedAudioMode === "video_translation";
  const isStemSeparation = isSeedAudio15 && seedAudioMode === "stem_separation";
  const needsVideo = isDubbing || isTranslation;
  const needsPrompt = !isTranslation && !isStemSeparation;
  const audioMaxDuration = isStemSeparation
    ? SEED_AUDIO_SOURCE_MAX_SECONDS
    : isSeedAudio15 ? 180 : AUDIO_REF_MAX_DURATION_SECONDS;
  const placeholder = isDubbing
    ? "Enter the complete script and describe how to deliver it..."
    : "Describe the music or sound you want...";

  // Capability gating. Flags are serde-skipped when absent — only `true`
  // counts as supported.
  const styleSupported = supports(selectedModel?.style_prompt_supported);
  const hasInstrumental = supports(
    selectedModel?.instrumental_toggle_supported,
  );
  const hasKeepLyrics = supports(selectedModel?.keep_lyrics_supported);
  const hasLoopable = supports(selectedModel?.loopable_toggle_supported);
  const hasBpm = supports(selectedModel?.bpm_supported);
  const hasMusicalKey = supports(selectedModel?.musical_key_supported);
  const sampleRateOptions = needsPrompt ? selectedModel?.sample_rate_hz_options ?? null : null;
  const hasSpeed = needsPrompt && supports(selectedModel?.speed_supported);
  const hasVolume = needsPrompt && supports(selectedModel?.volume_supported);
  const hasPitch = needsPrompt && supports(selectedModel?.pitch_supported);
  const hasTuning =
    !!sampleRateOptions?.length || hasSpeed || hasVolume || hasPitch;
  const audioRefsSupported = !isTranslation && supports(
    selectedModel?.audio_references_supported,
  );
  const maxAudioRefs = isStemSeparation ? 1 : selectedModel?.audio_references_max ?? 1;
  const imageRefsSupported = !needsVideo && !isStemSeparation && supports(
    selectedModel?.image_references_supported,
  );
  const maxImageRefs = selectedModel?.image_references_max ?? 1;
  const requiresAudioRef = isStemSeparation || AUDIO_MODELS_REQUIRING_AUDIO_REF.has(
    selectedModel?.model ?? "",
  );

  // Seed Audio output shaping — sticky across model switches; numeric sliders
  // clamp at read time so persisted values always stay in the valid range.
  const sampleRateHz =
    resolveModelNumberOption(
      ui.sampleRateHz,
      sampleRateOptions,
      selectedModel?.sample_rate_hz_default,
    ) ?? null;
  const speed = clamp(ui.speed, AUDIO_SPEED_MIN, AUDIO_SPEED_MAX);
  const volume = clamp(ui.volume, AUDIO_VOLUME_MIN, AUDIO_VOLUME_MAX);
  const pitch = clamp(ui.pitch, AUDIO_PITCH_MIN, AUDIO_PITCH_MAX);

  const [isGenerating, setIsGenerating] = useState(false);
  const referenceAudios = useCreateAudioStore((s) => s.referenceAudios);
  const setReferenceAudios = useCreateAudioStore((s) => s.setReferenceAudios);
  const referenceImages = useCreateAudioStore((s) => s.referenceImages);
  const setReferenceImages = useCreateAudioStore((s) => s.setReferenceImages);
  const [isImagePickerOpen, setIsImagePickerOpen] = useState(false);
  const [pickerSelectedIds, setPickerSelectedIds] = useState<string[]>([]);
  const [isAudioPickerOpen, setIsAudioPickerOpen] = useState(false);
  const [audioPickerSelectedIds, setAudioPickerSelectedIds] = useState<
    string[]
  >([]);
  const [isBeatDrawerOpen, setIsBeatDrawerOpen] = useState(false);
  const [isTuningDrawerOpen, setIsTuningDrawerOpen] = useState(false);

  useEffect(() => {
    if (isImagePickerOpen) setPickerSelectedIds([]);
  }, [isImagePickerOpen]);

  useEffect(() => {
    if (isAudioPickerOpen) setAudioPickerSelectedIds([]);
  }, [isAudioPickerOpen]);

  const handlePickerSelect = useCallback(
    (id: string) => {
      setPickerSelectedIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= maxImageRefs) {
          return maxImageRefs === 1 ? [id] : prev;
        }
        return [...prev, id];
      });
    },
    [maxImageRefs],
  );

  // Jobs + gallery
  const jobs = useGenerationJobs({ mediaType: "audio", enabled: !!user });
  const gallery = useGalleryData({
    username: user?.username ?? null,
    filterMediaClasses: AUDIO_FILTER,
    excludeUploads: true,
  });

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

  const inputDuration = needsVideo ? referenceVideos[0]?.duration
    : isStemSeparation ? referenceAudios[0]?.duration : undefined;
  const estimatedCredits = useAudioCostEstimate({
    model: selectedModel?.model ?? "",
    audioReferenceCount: referenceAudios.length,
    hasImageReference: referenceImages.length > 0,
    sampleRateHz: sampleRateOptions?.length ? sampleRateHz : undefined,
    seedAudioMode: isSeedAudio15 ? seedAudioMode : undefined,
    sourceDurationMillis: inputDuration == null ? undefined : Math.round(inputDuration * 1000),
    speed: isDubbing ? speed : undefined,
  });

  const modelItems = useMemo(
    () => buildModelPopoverItems(apiModels, selectedModel?.model ?? ""),
    [apiModels, selectedModel?.model],
  );

  const hasContent =
    jobs.inProgress.length > 0 ||
    jobs.failed.length > 0 ||
    jobs.newlyCompleted.length > 0 ||
    gallery.items.length > 0 ||
    gallery.isInitialLoading;

  const missingRequiredAudioRef =
    requiresAudioRef && referenceAudios.length !== 1;
  const missingRequiredVideo = needsVideo && !referenceVideos[0]?.mediaToken;
  const missingTargetLanguage = isTranslation && !targetLanguage;
  const canGenerate =
    (!needsPrompt || !!prompt.trim()) && !isGenerating && !missingRequiredAudioRef &&
    !missingRequiredVideo && !missingTargetLanguage;
  const missingInput = missingRequiredVideo ? "Source video required"
    : missingTargetLanguage ? "Target language required"
    : missingRequiredAudioRef ? "Audio track required" : undefined;

  const modeItems = SEED_AUDIO_MODES.map((item) => ({ ...item, selected: item.action === seedAudioMode }));
  const languageItems = SEED_AUDIO_LANGUAGES.map((item) => ({ ...item, selected: item.action === targetLanguage }));

  // ── Handlers ───────────────────────────────────────────────────────────

  const handleModelChange = useCallback(
    (item: PopoverItem) => {
      const model = item.action ? _modelLookup.get(item.action) : undefined;
      if (!model) return;
      // Only switch the model — style/toggles/tuning are preserved and
      // resolved against the new model at read time, so the user's choices
      // survive model switches instead of resetting to defaults.
      setUi({ selectedModelId: model.model });
    },
    [setUi],
  );

  const handleModeChange = (item: PopoverItem) => {
    const mode = SEED_AUDIO_MODES.find(({ action }) => action === item.action)?.action;
    if (!mode || mode === seedAudioMode) return;
    if (mode === "stem_separation" || seedAudioMode === "stem_separation") {
      setReferenceAudios([]);
    }
    setSeedAudioMode(mode);
  };

  const handleLanguageChange = (item: PopoverItem) => {
    if (item.action) setTargetLanguage(item.action);
  };

  const openVideoPicker = () => {
    setVideoPickerSelection([]);
    setIsVideoPickerOpen(true);
  };

  const handleReferenceVideosChange = (videos: RefVideo[]) => {
    const video = videos[0];
    if (video && (video.duration < 4 || video.duration > SEED_AUDIO_SOURCE_MAX_SECONDS)) {
      toast.error("Choose a video between 4 seconds and 6 minutes");
      return;
    }
    setReferenceVideos(videos);
  };

  const handleLibraryVideoSelect = async (items: GalleryItem[]) => {
    setIsVideoPickerOpen(false);
    const item = items[0];
    if (!item?.fullImage) return;
    try {
      const duration = item.durationMillis == null
        ? await getVideoDurationFromUrl(item.fullImage) : item.durationMillis / 1000;
      handleReferenceVideosChange([{
        id: item.id,
        mediaToken: item.id,
        url: item.fullImage,
        file: new File([], "library-video"),
        duration,
      }]);
    } catch {
      toast.error("Could not read the video");
    }
  };

  // Seed Audio can't combine audio and image references — adding one kind
  // clears the other so the request is always valid.
  const handleReferenceAudiosChange = useCallback(
    (audios: typeof referenceAudios) => {
      if (isSeedAudio15) {
        const maxClipSeconds = isStemSeparation ? SEED_AUDIO_SOURCE_MAX_SECONDS : 30;
        const invalid = audios.some((audio) =>
          audio.duration < 2 || audio.duration > maxClipSeconds ||
          (audio.file.size > 0 && !/\.(mp3|wav)$/i.test(audio.file.name)));
        if (invalid) {
          toast.error(`Choose WAV or MP3 clips between 2 and ${maxClipSeconds} seconds`);
          return;
        }
      }
      if (audios.length > 0 && referenceImages.length > 0) {
        setReferenceImages([]);
        toast.error(
          "Removed image reference — it can't be combined with audio",
        );
      }
      setReferenceAudios(audios);
    },
    [isSeedAudio15, isStemSeparation, referenceImages, setReferenceAudios, setReferenceImages],
  );

  const handleReferenceImagesChange = useCallback(
    (images: RefImage[]) => {
      if (images.length > 0 && referenceAudios.length > 0) {
        setReferenceAudios([]);
        toast.error(
          "Removed audio reference — it can't be combined with an image",
        );
      }
      setReferenceImages(images);
    },
    [referenceAudios, setReferenceAudios, setReferenceImages],
  );

  const audioPickerMax = Math.max(1, maxAudioRefs - referenceAudios.length);

  const handleAudioPickerSelect = useCallback(
    (id: string) => {
      setAudioPickerSelectedIds((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= audioPickerMax) {
          return audioPickerMax === 1 ? [id] : prev;
        }
        return [...prev, id];
      });
    },
    [audioPickerMax],
  );

  const handleLibraryAudioSelect = useCallback(
    async (items: GalleryItem[]) => {
      setIsAudioPickerOpen(false);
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
        if (total + duration > audioMaxDuration) {
          toast.error(
            `Total audio duration cannot exceed ${audioMaxDuration}s`,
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
        handleReferenceAudiosChange([...referenceAudios, ...added]);
      }
    },
    [referenceAudios, maxAudioRefs, audioMaxDuration, handleReferenceAudiosChange],
  );

  const handleLibraryImageSelect = useCallback(
    (items: GalleryItem[]) => {
      const newImages: RefImage[] = items
        .slice(0, maxImageRefs)
        .map((item) => ({
          id: Math.random().toString(36).substring(7), // NOSONAR: UI-only id or cosmetic value, never a secret.
          url: item.thumbnail || item.fullImage || "",
          fullUrl: item.fullImage || undefined,
          file: new File([], "library-image"),
          mediaToken: item.id,
        }));
      handleReferenceImagesChange(newImages);
      setIsImagePickerOpen(false);
    },
    [maxImageRefs, handleReferenceImagesChange],
  );

  // Refs already in each slot, greyed out in that slot's picker so the same
  // media file can't be added twice to one field.
  const usedImageTokens = useMemo(
    () =>
      referenceImages
        .map((img) => img.mediaToken)
        .filter((t): t is string => !!t),
    [referenceImages],
  );

  const usedAudioTokens = useMemo(
    () =>
      referenceAudios
        .map((audio) => audio.mediaToken)
        .filter((t): t is string => !!t),
    [referenceAudios],
  );

  const handleGenerate = useCallback(async () => {
    if (!loggedIn) {
      openSignupCta();
      return;
    }
    if (!canGenerate || !selectedModel) return;

    setIsGenerating(true);

    try {
      const settings: AudioGenerationSettings = {
        prompt,
        stylePrompt: ui.stylePrompt,
        audioMediaTokens: referenceAudios
          .map((a) => a.mediaToken)
          .filter((t): t is string => typeof t === "string" && t.length > 0),
        imageMediaTokens: referenceImages
          .map((img) => img.mediaToken)
          .filter((t): t is string => typeof t === "string" && t.length > 0),
        isInstrumental: ui.isInstrumental,
        keepLyrics: ui.keepLyrics,
        isLoopable: ui.isLoopable,
        bpm: ui.bpm,
        musicalKey: ui.musicalKey,
        sampleRateHz,
        speed,
        volume,
        pitch,
        seedAudioMode: isSeedAudio15 ? seedAudioMode : undefined,
        videoMediaToken: needsVideo ? referenceVideos[0]?.mediaToken : undefined,
        targetLanguage: isTranslation ? targetLanguage : undefined,
      };

      const result = await enqueueAudioGeneration(selectedModel, settings);

      if (!result.success) {
        // 402 Payment Required: the user is out of credits. Surface the
        // upgrade modal instead of an error toast.
        if (result.errorCode === 402) {
          openInsufficientCredits();
        } else if (result.errorCode != null && result.errorCode >= 500) {
          toast.error(OMNI_GENERATE_OUTAGE_MESSAGE);
        } else {
          toast.error(result.error ?? "Failed to start generation");
        }
        setIsGenerating(false);
        return;
      }

      // The jobs feed (5s poll + this nudge) renders the pending cards — one
      // per job token (Suno can return several clips per request).
      window.dispatchEvent(new Event("credits-change"));
      window.dispatchEvent(new Event("task-queue-update"));
    } catch {
      toast.error("Network error - please try again");
    } finally {
      setIsGenerating(false);
    }
  }, [
    loggedIn,
    openSignupCta,
    openInsufficientCredits,
    prompt,
    canGenerate,
    selectedModel,
    isSeedAudio15,
    seedAudioMode,
    needsVideo,
    referenceVideos,
    isTranslation,
    targetLanguage,
    ui.stylePrompt,
    ui.isInstrumental,
    ui.keepLyrics,
    ui.isLoopable,
    ui.bpm,
    ui.musicalKey,
    sampleRateHz,
    speed,
    volume,
    pitch,
    referenceAudios,
    referenceImages,
  ]);

  // ── Toolbar pieces (shared between desktop promptbox + fullscreen) ────

  const toggleButtons = (
    <>
      {hasInstrumental && (
        <Tooltip
          content={ui.isInstrumental ? "Instrumental: ON" : "Instrumental: OFF"}
          position="top"
          className="z-50"
          delay={200}
        >
          <ToggleButton
            isActive={ui.isInstrumental}
            icon={MicOffIcon}
            activeIcon={MicOffIcon}
            label="Instrumental"
            className={toolbarToggleClassName(ui.isInstrumental)}
            onClick={() => setUi({ isInstrumental: !ui.isInstrumental })}
          />
        </Tooltip>
      )}
      {hasKeepLyrics && (
        <Tooltip
          content={ui.keepLyrics ? "Keep lyrics: ON" : "Keep lyrics: OFF"}
          position="top"
          className="z-50"
          delay={200}
        >
          <ToggleButton
            isActive={ui.keepLyrics}
            icon={MicIcon}
            activeIcon={MicIcon}
            label="Keep lyrics"
            className={toolbarToggleClassName(ui.keepLyrics)}
            onClick={() => setUi({ keepLyrics: !ui.keepLyrics })}
          />
        </Tooltip>
      )}
      {hasLoopable && (
        <Tooltip
          content={ui.isLoopable ? "Loop: ON" : "Loop: OFF"}
          position="top"
          className="z-50"
          delay={200}
        >
          <ToggleButton
            isActive={ui.isLoopable}
            icon={RepeatIcon}
            activeIcon={RepeatIcon}
            label="Loop"
            className={toolbarToggleClassName(ui.isLoopable)}
            onClick={() => setUi({ isLoopable: !ui.isLoopable })}
          />
        </Tooltip>
      )}
    </>
  );

  const leftToolbar = (
    <>
      {isSeedAudio15 && (
        <PopoverMenu items={modeItems} onSelect={handleModeChange} panelTitle="Audio Mode" mode="toggle" />
      )}
      {isTranslation && (
        <PopoverMenu items={languageItems} onSelect={handleLanguageChange} panelTitle="Target Language" triggerLabel={languageItems.find((item) => item.selected)?.label ?? "Target language"} />
      )}
      {toggleButtons}
      {(hasBpm || hasMusicalKey) && (
        <SoundsSettingsPopover
          showBpm={hasBpm}
          bpm={ui.bpm}
          onBpmChange={(bpm) => setUi({ bpm })}
          showMusicalKey={hasMusicalKey}
          musicalKey={ui.musicalKey}
          onMusicalKeyChange={(musicalKey) => setUi({ musicalKey })}
        />
      )}
      {hasTuning && (
        <AudioTuningPopover
          sampleRateOptions={sampleRateOptions}
          sampleRateHz={sampleRateHz}
          onSampleRateChange={(hz) => setUi({ sampleRateHz: hz })}
          showSpeed={hasSpeed}
          speed={speed}
          onSpeedChange={(v) => setUi({ speed: v })}
          showVolume={hasVolume}
          volume={volume}
          onVolumeChange={(v) => setUi({ volume: v })}
          showPitch={hasPitch}
          pitch={pitch}
          onPitchChange={(v) => setUi({ pitch: v })}
        />
      )}
    </>
  );

  // On desktop these inputs live in the prompt box reference deck.
  const mediaReferenceRow = audioRefsSupported || needsVideo ? (
    <MediaReferenceRow
      videoSupported={needsVideo}
      audioSupported={audioRefsSupported}
      referenceVideos={needsVideo ? referenceVideos : []}
      onReferenceVideosChange={handleReferenceVideosChange}
      maxVideoCount={1}
      maxVideoRefDuration={SEED_AUDIO_SOURCE_MAX_SECONDS}
      allowQuicktimeUploads
      onPickVideoFromLibrary={openVideoPicker}
      referenceAudios={referenceAudios}
      onReferenceAudiosChange={handleReferenceAudiosChange}
      maxAudioCount={maxAudioRefs}
      maxAudioRefDuration={audioMaxDuration}
      onPickAudioFromLibrary={() => setIsAudioPickerOpen(true)}
    />
  ) : undefined;

  // ── Mobile form ────────────────────────────────────────────────────────

  const beatSummary = [
    hasBpm ? (ui.bpm === null ? "Auto BPM" : `${ui.bpm} BPM`) : null,
    hasMusicalKey
      ? (MUSICAL_KEYS.find((k) => k.value === ui.musicalKey)?.label ?? "Auto")
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const tuningSummary = [
    sampleRateOptions?.length && sampleRateHz
      ? formatSampleRateHz(sampleRateHz)
      : null,
    hasSpeed ? `${speed.toFixed(2)}×` : null,
    hasPitch && pitch !== 0 ? `${pitch > 0 ? "+" : ""}${pitch} st` : null,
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
      placeholder={placeholder}
      hidePrompt={!needsPrompt}
      disabled={isSeedAudio15 ? !canGenerate : undefined}
      autoAdvance={loggedIn && canGenerate}
      modelField={
        <MobileSelectField
          label="Model"
          title="Select Model"
          items={modelItems}
          onSelect={handleModelChange}
        />
      }
      frames={
        imageRefsSupported ? (
          <ImagePromptRow
            maxImagePromptCount={maxImageRefs}
            referenceImages={referenceImages}
            setReferenceImages={handleReferenceImagesChange}
            onPickFromLibrary={() => setIsImagePickerOpen(true)}
          />
        ) : undefined
      }
      mediaRefs={mediaReferenceRow}
      settingsFields={
        <>
          {isSeedAudio15 && (
            <MobileSelectField label="Audio Mode" title="Audio Mode" items={modeItems} onSelect={handleModeChange} />
          )}
          {isTranslation && (
            <MobileSelectField label="Target Language" title="Target Language" items={languageItems} onSelect={handleLanguageChange} />
          )}
          {styleSupported && (
            <div className="rounded-[3px] border border-ui-panel-border bg-ui-controls px-3 py-1.5">
              <StylePromptRow
                value={ui.stylePrompt}
                onChange={setStylePrompt}
                className="border-t-0 pt-0"
              />
            </div>
          )}
          {(hasInstrumental || hasKeepLyrics || hasLoopable) && (
            <div className="flex flex-wrap items-center gap-2">
              {toggleButtons}
            </div>
          )}
          {(hasBpm || hasMusicalKey) && (
            <>
              <MobileFieldButton
                label="Beat & Key"
                value={beatSummary || "Auto"}
                onClick={() => setIsBeatDrawerOpen(true)}
              />
              <SettingsDrawer
                open={isBeatDrawerOpen}
                onOpenChange={setIsBeatDrawerOpen}
                title="Beat & Key"
              >
                {hasBpm && (
                  <DrawerSection label="BPM">
                    <MobileSliderRow
                      valueLabel={ui.bpm === null ? "Auto" : `${ui.bpm}`}
                      min={AUDIO_BPM_MIN}
                      max={AUDIO_BPM_MAX}
                      step={1}
                      value={ui.bpm ?? 120}
                      onChange={(bpm) => setUi({ bpm })}
                      onReset={
                        ui.bpm !== null ? () => setUi({ bpm: null }) : undefined
                      }
                    />
                  </DrawerSection>
                )}
                {hasMusicalKey && (
                  <DrawerSection label="Musical key">
                    <DrawerOptionList
                      items={MUSICAL_KEYS.map((key) => ({
                        label: key.label,
                        selected: key.value === ui.musicalKey,
                        action: key.value,
                      }))}
                      onSelect={(item) => {
                        if (item.action) setUi({ musicalKey: item.action });
                      }}
                    />
                  </DrawerSection>
                )}
              </SettingsDrawer>
            </>
          )}
          {hasTuning && (
            <>
              <MobileFieldButton
                label="Tuning"
                value={tuningSummary || "Default"}
                onClick={() => setIsTuningDrawerOpen(true)}
              />
              <SettingsDrawer
                open={isTuningDrawerOpen}
                onOpenChange={setIsTuningDrawerOpen}
                title="Tuning"
              >
                {!!sampleRateOptions?.length && (
                  <DrawerSection label="Sample rate">
                    <DrawerOptionList
                      items={sampleRateOptions.map((hz) => ({
                        label: formatSampleRateHz(hz),
                        selected: hz === sampleRateHz,
                        action: String(hz),
                      }))}
                      onSelect={(item) => {
                        if (item.action)
                          setUi({ sampleRateHz: Number(item.action) });
                      }}
                    />
                  </DrawerSection>
                )}
                {hasSpeed && (
                  <DrawerSection label="Speed">
                    <MobileSliderRow
                      valueLabel={`${speed.toFixed(2)}×`}
                      min={AUDIO_SPEED_MIN}
                      max={AUDIO_SPEED_MAX}
                      step={0.05}
                      value={speed}
                      onChange={(v) => setUi({ speed: v })}
                    />
                  </DrawerSection>
                )}
                {hasVolume && (
                  <DrawerSection label="Volume">
                    <MobileSliderRow
                      valueLabel={`${volume.toFixed(2)}×`}
                      min={AUDIO_VOLUME_MIN}
                      max={AUDIO_VOLUME_MAX}
                      step={0.05}
                      value={volume}
                      onChange={(v) => setUi({ volume: v })}
                    />
                  </DrawerSection>
                )}
                {hasPitch && (
                  <DrawerSection label="Pitch">
                    <MobileSliderRow
                      valueLabel={`${pitch > 0 ? "+" : ""}${pitch} st`}
                      min={AUDIO_PITCH_MIN}
                      max={AUDIO_PITCH_MAX}
                      step={1}
                      value={pitch}
                      onChange={(v) => setUi({ pitch: v })}
                    />
                  </DrawerSection>
                )}
              </SettingsDrawer>
            </>
          )}
        </>
      }
    />
  );

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <CreateMediaPageShell
      title="Create Audio - ArtCraft"
      description="Generate music and sound effects with ArtCraft"
      authChecked={authChecked}
      hasContent={hasContent}
      emptyStateTitle="Create Audio"
      emptyStateSubtitle="Describe a song, a sound, or a sample. Hear it in minutes."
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
          inProgressJobs={jobs.inProgress}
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
          <PromptBox
            prompt={prompt}
            onPromptChange={setPrompt}
            onSubmit={handleGenerate}
            isSubmitting={isGenerating}
            disabled={!canGenerate}
            credits={estimatedCredits}
            placeholder={placeholder}
            hidePrompt={!needsPrompt}
            videoRefsSupported={needsVideo}
            referenceVideos={needsVideo ? referenceVideos : []}
            onReferenceVideosChange={needsVideo ? handleReferenceVideosChange : undefined}
            maxVideoCount={1}
            maxVideoRefDuration={SEED_AUDIO_SOURCE_MAX_SECONDS}
            allowQuicktimeUploads
            onPickVideoFromLibrary={openVideoPicker}
            supportsImagePrompts={imageRefsSupported}
            maxImagePromptCount={maxImageRefs}
            referenceImages={imageRefsSupported ? referenceImages : []}
            onReferenceImagesChange={handleReferenceImagesChange}
            onPickFromLibrary={() => setIsImagePickerOpen(true)}
            audioRefsSupported={audioRefsSupported}
            referenceAudios={audioRefsSupported ? referenceAudios : []}
            onReferenceAudiosChange={audioRefsSupported ? handleReferenceAudiosChange : undefined}
            maxAudioCount={maxAudioRefs}
            maxAudioRefDuration={audioMaxDuration}
            onPickAudioFromLibrary={() => setIsAudioPickerOpen(true)}
            onClearAllExtras={() => setStylePrompt("")}
            hasClearableExtras={ui.stylePrompt.length > 0}
            secondaryPromptRow={
              styleSupported ? (
                <StylePromptRow
                  value={ui.stylePrompt}
                  onChange={setStylePrompt}
                />
              ) : undefined
            }
            modelSelector={
              <Tooltip
                content="Model"
                position="top"
                className="z-50"
                closeOnClick
              >
                <PopoverMenu
                  items={modelItems}
                  onSelect={handleModelChange}
                  mode="toggle"
                  panelTitle="Select Model"
                  panelClassName="w-[360px]"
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
            leftToolbar={leftToolbar}
            rightToolbar={
              missingInput ? (
                <span className="flex items-center gap-1.5 text-xs font-medium text-red-500 animate-pulse">
                  {missingInput}
                </span>
              ) : undefined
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
            maxSelections={maxImageRefs}
            onUseSelected={handleLibraryImageSelect}
            forceFilter="image"
            hideFilter
          />
          <GalleryModal
            mode="select"
            isOpen={isAudioPickerOpen}
            onClose={() => setIsAudioPickerOpen(false)}
            selectedItemIds={audioPickerSelectedIds}
            disabledItemIds={usedAudioTokens}
            onSelectItem={handleAudioPickerSelect}
            maxSelections={audioPickerMax}
            onUseSelected={handleLibraryAudioSelect}
            forceFilter="audio"
            hideFilter
          />
          <GalleryModal
            mode="select"
            isOpen={isVideoPickerOpen}
            onClose={() => setIsVideoPickerOpen(false)}
            selectedItemIds={videoPickerSelection}
            onSelectItem={(id) => setVideoPickerSelection((selected) => selected.includes(id) ? [] : [id])}
            maxSelections={1}
            onUseSelected={handleLibraryVideoSelect}
            forceFilter="video"
            hideFilter
          />
          <Lightbox
            isOpen={lightbox.lightboxOpen}
            onClose={lightbox.closeLightbox}
            mediaToken={lightbox.lightboxItem?.id}
            cdnUrl={lightbox.lightboxItem?.fullImage}
            mediaClass={lightbox.lightboxItem?.mediaClass}
            batchImageToken={lightbox.lightboxItem?.batchImageToken}
            showBatchCarousel={false}
            showRelatedVideo
            onNavigatePrev={lightbox.navigatePrev}
            onNavigateNext={lightbox.navigateNext}
            onDeleted={gallery.removeItem}
          />
        </>
      }
    />
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

interface MobileSliderRowProps {
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  onReset?: () => void;
}

function MobileSliderRow({
  valueLabel,
  min,
  max,
  step,
  value,
  onChange,
  onReset,
}: MobileSliderRowProps) {
  return (
    <div className="px-1 py-1.5">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-medium tabular-nums text-base-fg">
          {valueLabel}
        </span>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="bg-white/5 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60 transition-colors hover:bg-white/10 hover:text-base-fg"
          >
            Auto
          </button>
        )}
      </div>
      <SliderV2
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        variant="filled"
      />
    </div>
  );
}
