import type { SeedAudio15Mode } from "@storyteller/api";

export const SEED_AUDIO_15 = "seed_audio_1p5";

export const SEED_AUDIO_MODES: { action: SeedAudio15Mode; label: string }[] = [
  { action: "text_to_audio", label: "Text to Audio" },
  { action: "video_dubbing", label: "Video Dubbing" },
  { action: "video_translation", label: "Video Translation" },
  { action: "stem_separation", label: "Stem Separation" },
];

export const SEED_AUDIO_LANGUAGES = [
  { action: "ar", label: "Arabic" },
  { action: "zh", label: "Chinese" },
  { action: "cs", label: "Czech" },
  { action: "da", label: "Danish" },
  { action: "nl", label: "Dutch" },
  { action: "en", label: "English" },
  { action: "fil", label: "Filipino" },
  { action: "fi", label: "Finnish" },
  { action: "fr", label: "French" },
  { action: "de", label: "German" },
  { action: "el", label: "Greek" },
  { action: "hi", label: "Hindi" },
  { action: "hu", label: "Hungarian" },
  { action: "id", label: "Indonesian" },
  { action: "it", label: "Italian" },
  { action: "ja", label: "Japanese" },
  { action: "ko", label: "Korean" },
  { action: "ms", label: "Malay" },
  { action: "no", label: "Norwegian" },
  { action: "pl", label: "Polish" },
  { action: "pt-BR", label: "Portuguese (Brazil)" },
  { action: "pt-PT", label: "Portuguese (Portugal)" },
  { action: "ro", label: "Romanian" },
  { action: "ru", label: "Russian" },
  { action: "es-MX", label: "Spanish (Mexico)" },
  { action: "es-ES", label: "Spanish (Spain)" },
  { action: "sv", label: "Swedish" },
  { action: "th", label: "Thai" },
  { action: "tr", label: "Turkish" },
  { action: "vi", label: "Vietnamese" },
];
