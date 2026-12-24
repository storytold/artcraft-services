import macosSplitReleases from "./craft-macos-split-releases.json";
import freebsdAssetCatalog from "./craft-freebsd-assets.json";
import type { Tip } from "./campaign-data";
import {
  CRAFT_APP_RELEASES,
  type CraftRelease,
  type CraftReleaseAsset,
} from "./crafting-app-releases";
import { cdnMediaUrl, mediaUrl } from "./links";

// The Crafting Apps family: open-source native apps from the ArtCraft team,
// each in its own storytold/<slug> repo. One entry drives the /apps hub card,
// the /apps/<slug> page, the nav, footer, sitemap, ruler and press kit.
//
// Copy rule: describe the category, never name third-party products.
// Facts (counts, timings, formats) come from each repo's README — keep them
// in sync when the READMEs change.
//
// Download versions and files live in crafting-app-releases.ts. Apps whose
// release there is null show a Discord waitlist instead of installers.
//
// Assets live in public/images/apps/<slug>/: icon.webp (the repo's 512 px
// hicolor render at 256 px), og.jpg (1200×630 share card), the shots and,
// for an app with a demo, its poster frame.

export type CraftAppSlug =
  | "photocraft"
  | "vectorcraft"
  | "filmcraft"
  | "lightcraft"
  | "pdfcraft"
  | "effectcraft"
  | "anicraft"
  | "designcraft"
  | "figcraft"
  | "texturecraft"
  | "materialcraft"
  | "wordcraft"
  | "soundcraft"
  | "deckcraft"
  | "cadcraft"
  | "stencilcraft"
  | "gridcraft"
  | "craft-anything";

export type CraftPlatform = "macOS" | "Windows" | "Linux" | "Web";

export type CraftShot = {
  /** File under public/images/apps/<slug>/. */
  file: string;
  /**
   * Full-resolution original in the repo's docs/images/ (press kit). Omit
   * when the site's copy is the original.
   */
  source?: string;
  caption: string;
  alt: string;
  /** Portrait page (7:9) rather than a 16:10 window capture. */
  portrait?: boolean;
  /** 16:9 window capture rather than 16:10. */
  wide?: boolean;
};

/** A feature clip with its own section under the hero. */
export type CraftDemo = {
  /** Muted, looping 16:9 clip. */
  src: string;
  /** Still under public/images/apps/<slug>/, shown until the clip plays. */
  poster: string;
  label: string;
  /** Headline split around its one color-accented contrast word. */
  headline: [before: string, accent: string, after: string];
  lede: string;
  caption: string;
  /** What happens in the clip, for screen readers. */
  alt: string;
};

/** Work made in the app, in its own section after the highlights. */
export type CraftShowcase = {
  lede: string;
  /** 4:3 renders, three across. */
  renders: CraftShot[];
};

export type CraftApp = {
  slug: CraftAppSlug;
  /** Prefix before "Craft" — the wordmark colors "Craft". */
  prefix: string;
  /** Text following Craft in names such as Craft Anything. */
  nameSuffix?: string;
  category: string;
  status: string;
  /** Headline split around its one color-accented contrast word. */
  headline: [before: string, accent: string, after: string];
  /** One line for cards and share text. */
  pitch: string;
  lede: string;
  /** schema.org applicationCategory. */
  schemaCategory: "DesignApplication" | "MultimediaApplication" | "BusinessApplication";
  platforms: CraftPlatform[];
  rustVersion: string;
  features: Tip[];
  /** First shot is the hero. */
  shots: [CraftShot, ...CraftShot[]];
  demo?: CraftDemo;
  showcase?: CraftShowcase;
};

/** One release file, resolved to a URL for a specific app. */
export type CraftDownload = Omit<CraftReleaseAsset, "file"> & {
  fileName: string;
  href: string;
};

export const CRAFTING_APPS_GITHUB_ORG = "https://github.com/storytold";
export const CRAFT_WIKI_URL = "https://craft.wiki";

export const CRAFTING_APPS: CraftApp[] = [
  {
    slug: "photocraft",
    prefix: "Photo",
    category: "Image editor",
    status: "Early alpha",
    headline: ["The image editor you already ", "know", " how to use."],
    pitch: "The open-source image editor you already know how to use.",
    lede: "Layers, masks, adjustment layers, layer styles, type, vectors and brushes in a native app written entirely in Rust. Open source, offline, and yours.",
    schemaCategory: "DesignApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "Familiar by design",
        body: "The menus, shortcuts, panels and tools your hands already know. Productive on day one, no retraining.",
      },
      {
        title: "Native GPU canvas",
        body: "Renders on Metal, Vulkan, DirectX 12 and WebGPU. No Electron and no web view, just a fast native compositor.",
      },
      {
        title: "Real layered files",
        body: "Opens and saves layered PSD and PSB documents. 134 of 135 real-world test files round-trip byte for byte.",
      },
      {
        title: "Non-destructive editing",
        body: "16 adjustment layers, 70+ live-preview filters, smart objects with smart filters, and a full set of layer styles.",
      },
      {
        title: "On-device selection",
        body: "Select subjects and objects and refine masks with tools that run on your machine, not someone else's server.",
      },
      {
        title: "Serious color",
        body: "8, 16 and 32-bit documents in RGB, CMYK, Lab and Grayscale, with ICC color management and soft proofing.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "photocraft-demo.jpg",
        caption: "Curves and type layers — The Great Wave",
        alt: "PhotoCraft editing The Great Wave off Kanagawa with a Curves adjustment and type layers in the Layers panel",
      },
      {
        file: "adjustments.webp",
        source: "photocraft-adjustments.jpg",
        caption: "Levels with a live histogram",
        alt: "PhotoCraft applying a Levels adjustment layer to Impression, Sunrise with the histogram panel open",
      },
      {
        file: "layer-styles.webp",
        source: "photocraft-layer-styles.jpg",
        caption: "Layer styles on live type",
        alt: "PhotoCraft's Layer Style dialog adding an outer glow and stroke to the word Earthrise",
      },
      {
        file: "masks.webp",
        source: "photocraft-masks.jpg",
        caption: "Selections and masked adjustments",
        alt: "PhotoCraft with an elliptical selection and a Hue/Saturation adjustment on Girl with a Pearl Earring",
      },
    ],
  },
  {
    slug: "vectorcraft",
    prefix: "Vector",
    category: "Vector illustration",
    status: "In development",
    headline: ["Vector illustration, ", "reimagined", " in pure Rust."],
    pitch: "Fast, open-source vector illustration, reimagined in pure Rust.",
    lede: "The pen, panels and shortcuts working illustrators expect, in a native app that keeps up with you. Open source, and in your browser too.",
    schemaCategory: "DesignApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "The workflow you know",
        body: "Pen, direct selection, shape booleans, snapping guides and an appearance panel, laid out the way you expect.",
      },
      {
        title: "Genuinely fast",
        body: "20,000 shapes render in about 27 ms at retina resolution, and the interface runs at 120 fps.",
      },
      {
        title: "Booleans that never fail",
        body: "Exact curve booleans mean no more “cannot perform operation”. Unlimited undo means no more fear.",
      },
      {
        title: "Live, editable effects",
        body: "Blends, envelope distort, gradient mesh, live radial, grid and mirror repeats, glows and drop shadows — all still editable.",
      },
      {
        title: "Image tracing",
        body: "Turn raster images into clean vector paths with 12 tracing presets.",
      },
      {
        title: "Open formats",
        body: "Native JSON documents, SVG and PDF import and export, PNG, JPEG and WebP output, and multi-size export for screens.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "shot-1-neon.png",
        caption: "Neon Drive — made in VectorCraft",
        alt: "VectorCraft editing the Neon Drive poster: the title is selected, the Appearance panel lists its live outer glow, and the Properties panel shows its character settings",
      },
      {
        file: "ribbons.webp",
        source: "shot-2-ribbons.png",
        caption: "Live blends and layers",
        alt: "VectorCraft showing three live blend ribbons clipped to the artboard, one selected with its key paths, and the Layers panel listing the clip group and blends",
      },
      {
        file: "bezier.webp",
        source: "shot-4-bezier.png",
        caption: "Pen and direct selection",
        alt: "VectorCraft direct-selecting the anchor points and bezier handles of a crescent moon, with the contextual task bar below it",
      },
      {
        file: "revolve.webp",
        source: "shot-6-revolve.png",
        caption: "3D revolve with vector shading",
        alt: "VectorCraft with a still life of a vase, a bowl, a sphere and a bottle made with 3D revolve; the vase is selected and the Revolve dialog shows its rotation, cap and view settings beside the rotation gizmo",
      },
      {
        file: "dimensions.webp",
        source: "shot-7-dimensions.png",
        caption: "Dimensions that follow the art",
        alt: "VectorCraft in its light theme with a bracket drawing measured by linear, angular, diameter and radius dimensions, the Dimension tool active and the Properties panel showing the selected dimension's units, precision and style",
      },
      {
        file: "perspective.webp",
        source: "shot-5-perspective.png",
        caption: "Perspective grid, still editable",
        alt: "VectorCraft with two lit building facades drawn on the left and right planes of a two-point perspective grid at sunset",
      },
      {
        file: "sheet.webp",
        source: "shot-3-sheet.png",
        caption: "Booleans, mesh, repeat and envelope",
        alt: "VectorCraft in its light theme with four artboards: shape booleans, a gradient mesh, a live radial repeat and an envelope distort",
      },
    ],
    demo: {
      src: cdnMediaUrl("/videos/vectorcraft-mcp-anime-film.mp4"),
      poster: "mcp-poster.webp",
      label: "MCP server",
      headline: ["Describe it. Your agent ", "draws", " it."],
      lede: "Every menu item, tool, panel and dialog is a command, and VectorCraft's MCP server hands all of them to your AI agent. Ask for a piece and watch it drawn live as real, editable vector art.",
      caption: "An agent drawing a poster over MCP",
      alt: "A prompt for an anime movie poster of a night train under a huge moon is sent to an AI agent, which draws it live in VectorCraft through its MCP server while the tool calls scroll beside the canvas, ending on the VectorCraft end card.",
    },
  },
  {
    slug: "filmcraft",
    prefix: "Film",
    category: "Video editor",
    status: "In development",
    headline: ["Professional video editing, ", "rebuilt", " from scratch."],
    pitch: "Professional, open-source video editing, rebuilt from scratch in Rust.",
    lede: "Source and program monitors, a real timeline and every trim mode, in a native editor written in pure Rust — down to its own codecs.",
    schemaCategory: "MultimediaApplication",
    platforms: ["macOS", "Windows", "Linux"],
    rustVersion: "1.95",
    features: [
      {
        title: "A timeline you already know",
        body: "Source and program monitors, three-point editing, every trim mode, and J/K/L dynamic trimming.",
      },
      {
        title: "Frame-exact time",
        body: "An integer timebase keeps 23.976 and 29.97 drop-frame exact. No drift, no rounding, no mystery frames.",
      },
      {
        title: "Its own codecs",
        body: "No FFmpeg inside. Native H.264, HEVC, ProRes, VP9, AAC and Opus, with bit-exact decoders.",
      },
      {
        title: "Color grading",
        body: "Curves, color wheels, HSL secondaries, LUTs, HDR and log workflows, plus scopes to check your work.",
      },
      {
        title: "Effects and keyframes",
        body: "About 55 video effects and 30 transitions, keyframes with value and velocity graphs, and a linear-light GPU compositor.",
      },
      {
        title: "Broadcast-ready audio",
        body: "EBU R128 loudness meters, a mixer with automation, and native DSP effects.",
      },
    ],
    shots: [
      {
        file: "color.webp",
        source: "filmcraft-color.png",
        caption: "Scopes and timeline — Charade (1963)",
        alt: "FilmCraft with video scopes, the program monitor showing Charade (1963), and a multi-track timeline",
      },
      {
        file: "hero.webp",
        source: "filmcraft-hero.png",
        caption: "Effect controls — Night of the Living Dead (1968)",
        alt: "FilmCraft's effect controls and timeline editing Night of the Living Dead (1968)",
      },
      {
        file: "keyframes.webp",
        source: "filmcraft-keyframes.png",
        caption: "Keyframes with value and velocity graphs",
        alt: "FilmCraft keyframing scale with value and velocity graphs on a title shot",
      },
      {
        file: "export.webp",
        source: "filmcraft-export.png",
        caption: "Export with destination presets",
        alt: "FilmCraft export screen with H.264 settings and destination presets",
      },
    ],
  },
  {
    slug: "lightcraft",
    prefix: "Light",
    category: "Photo library & raw developer",
    status: "In development",
    headline: ["Your photos. Your pixels. Your ", "machine", "."],
    pitch: "An open-source photo library and raw developer that runs on your machine.",
    lede: "A fast photo library and non-destructive raw developer, written from scratch in pure Rust. No account, no cloud, no telemetry, no subscription.",
    schemaCategory: "MultimediaApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "Non-destructive by design",
        body: "A scene-referred, wide-gamut, 32-bit float pipeline. Your originals are never touched.",
      },
      {
        title: "Every control you reach for",
        body: "Light, color, effects, tone curve, an 8-band color mixer, 3-way color grading wheels and 18 built-in presets.",
      },
      {
        title: "Precise masking",
        body: "Brush, linear and radial gradients, luminance and color ranges, plus sky, subject and background masks.",
      },
      {
        title: "Native raw decoding",
        body: "Pure-Rust decoders for DNG, CR2, ARW, NEF, RAF (including X-Trans), RW2, PEF and ORF, with more on the way.",
      },
      {
        title: "A library that keeps up",
        body: "Albums, ratings, flags, field search and virtualized grids built for big catalogs.",
      },
      {
        title: "Instant feedback",
        body: "The GPU develop pipeline updates a 24 MP raw in about 4 ms per slider move.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "hero-tetons.jpg",
        caption: "Develop — The Tetons and the Snake River",
        alt: "LightCraft developing Ansel Adams' The Tetons and the Snake River with light and effects sliders",
      },
      {
        file: "grading.webp",
        source: "grading-migrant-mother.jpg",
        caption: "Color grading wheels — Migrant Mother",
        alt: "LightCraft color grading wheels applied to Dorothea Lange's Migrant Mother",
      },
      {
        file: "masking.webp",
        source: "masking.jpg",
        caption: "Sky and radial gradient masks",
        alt: "LightCraft masking panel with a radial gradient mask warming a sunset sky",
      },
      {
        file: "library.webp",
        source: "grid-demo.jpg",
        caption: "Library with albums and ratings",
        alt: "LightCraft library grid with albums, ratings and the develop panel",
      },
    ],
  },
  {
    slug: "pdfcraft",
    prefix: "Pdf",
    category: "PDF workbench",
    status: "Early alpha",
    headline: ["The ", "open-source", " PDF workbench."],
    pitch: "The open-source PDF workbench: read, organize, combine, split and secure.",
    lede: "Read, organize, combine, split and secure PDFs in a fast, native app written in Rust from the ground up. No account, no telemetry, no cloud.",
    schemaCategory: "BusinessApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "Faithful rendering",
        body: "World scripts, vertical Japanese, color emoji and transparency. Zero crashes across a 983-file test corpus.",
      },
      {
        title: "Search as you type",
        body: "Instant find, and text selection that follows the document's real reading order.",
      },
      {
        title: "Organize like cards",
        body: "Rotate, delete, insert and reorder pages, with deep undo behind every change.",
      },
      {
        title: "Combine, extract, split",
        body: "Assemble and break apart documents while keeping links, form fields, layers and bookmarks intact.",
      },
      {
        title: "Fearless saves",
        body: "Incremental, atomic saves with autosave and crash recovery.",
      },
      {
        title: "Built-in security",
        body: "Opens everything from RC4 to AES-256 encryption and honors author permissions.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "pdfcraft-viewer.png",
        caption: "Viewer with threaded comments",
        alt: "PdfCraft showing a showcase PDF cover with the All tools panel and threaded comments",
      },
      {
        file: "organize.webp",
        source: "pdfcraft-organize.png",
        caption: "Organize pages like cards",
        alt: "PdfCraft page organizer with three pages selected and the page tools in the toolbar above",
      },
      {
        file: "palette.webp",
        source: "pdfcraft-palette.png",
        caption: "A command palette for every tool",
        alt: "PdfCraft command palette searching for page and listing the page tools",
      },
      {
        file: "twoup.webp",
        source: "pdfcraft-twoup.png",
        caption: "Two-up Read mode, dark theme",
        alt: "PdfCraft two-up Read mode in the dark theme showing typeset specimen pages",
      },
    ],
  },
  {
    slug: "effectcraft",
    prefix: "Effect",
    category: "Motion graphics & VFX",
    status: "In development",
    headline: ["Motion graphics and visual ", "effects", ", in pure Rust."],
    pitch: "Open-source motion graphics and visual effects, built in pure Rust.",
    lede: "Compositions, layers, keyframes, 259 effects, expressions, 3D cameras and lights, and a render queue in a native compositor written in pure Rust. Young, moving fast, and already usable.",
    schemaCategory: "MultimediaApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.95",
    features: [
      {
        title: "Animate the way you know",
        body: "Familiar panels and keyframes: linear, bezier, hold and eased keys, roving keys, and a graph editor with value and speed curves.",
      },
      {
        title: "Layers of every kind",
        body: "Solids, shapes, text, footage, nested compositions, nulls, adjustment layers, cameras and lights, with parenting, track mattes and 38 blend modes.",
      },
      {
        title: "259 effects",
        body: "Blur, color correction, distortion, generators, keying, particles and simulation, stylize and time effects, each with sensible defaults.",
      },
      {
        title: "Real 3D",
        body: "3D layers with cameras, depth of field and lights that cast soft ray-traced shadows, plus orbit, pan and dolly tools.",
      },
      {
        title: "Expressions",
        body: "JavaScript expressions with wiggle, loops and layer references, edited inline and linked straight to any property.",
      },
      {
        title: "Export anywhere",
        body: "H.264 and ProRes with alpha, PNG, TIFF and 32-bit EXR sequences, GIF, and Lottie import and export for the web. No FFmpeg inside.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "effectcraft-hero.png",
        caption: "An animated title on the timeline",
        alt: "EffectCraft's composition panel showing an animated EFFECTCRAFT title, with the project panel, a timeline of text, shape and solid layers, and the properties panel",
      },
      {
        file: "graph-editor.webp",
        source: "effectcraft-graph-editor.png",
        caption: "Graph editor with eased keyframes",
        alt: "EffectCraft's graph editor showing an eased value curve for a text animator",
      },
      {
        file: "effects.webp",
        source: "effectcraft-effects.png",
        caption: "Particle simulation effects",
        alt: "EffectCraft's effect controls for a particle simulation bursting from the center of the composition",
      },
      {
        file: "3d.webp",
        source: "effectcraft-3d.png",
        caption: "3D cameras, lights and soft shadows",
        alt: "EffectCraft's 3D showcase: intersecting cards lit by a spot light with soft shadows on a gridded floor, seen from a custom camera view",
      },
    ],
  },
  {
    slug: "anicraft",
    prefix: "Ani",
    category: "2D vector animation",
    status: "Early alpha",
    headline: ["Vector animation on a ", "timeline", " you know."],
    pitch: "Open-source 2D vector animation, built in pure Rust.",
    lede: "Draw on the stage, key it on the timeline and tween it with easing, in a native 2D vector animation studio written in pure Rust. Early alpha, open source, and yours.",
    schemaCategory: "MultimediaApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "Familiar by design",
        body: "Stage, tools, timeline, layers, keyframes, Properties and Library sit where animators expect them, with onion skinning for in-betweening.",
      },
      {
        title: "Tweens that ease",
        body: "Classic tweens with eight easing presets and custom ease curves, plus shape tweens that morph one vector contour into another.",
      },
      {
        title: "Symbols and scenes",
        body: "Graphic symbols and movie clips with nested timelines and loop modes, mask and guide layers, filters, blend modes and scenes.",
      },
      {
        title: "Real vector tools",
        body: "Pen, Pencil with curve fitting, shapes, text, Paint Bucket and Ink Bottle, with Bézier anchors and handles you edit point by point.",
      },
      {
        title: "Open formats",
        body: "Opens .fla and .xfl documents and imports SVG. Exports PNG sequences, GIF, SVG frames, sprite sheets, Lottie, and WebM or MP4 through your own FFmpeg.",
      },
      {
        title: "Agent-ready",
        body: "Every action is an engine command, so the CLI, a JSON-lines channel and an MCP server can draw, animate and export the way a person does.",
      },
    ],
    // The README's 1600×940 captures, padded above the menu bar to 16:10.
    shots: [
      {
        file: "hero.webp",
        source: "shot-1-stage.png",
        caption: "The sample animation on the timeline",
        alt: "AniCraft with the sample animation open: the stage shows a ball, a star and a sun over hills at dusk; the timeline below has five layers with violet classic-tween spans, and the Properties panel shows the selected tween's easing curve",
      },
      {
        file: "subselection.webp",
        source: "shot-2-subselection.png",
        caption: "Bézier anchors, Pen and Pencil",
        alt: "AniCraft's Subselection tool showing anchor points and Bézier handles on a blue shape, next to a wavy line drawn with the Pencil; the Properties panel shows the shape's position, scale, fill and stroke",
      },
      {
        file: "frames.webp",
        source: "shot-3-frames.png",
        caption: "Frame ranges across layers",
        alt: "A block of frames selected across three layers in AniCraft's timeline, with the ball squashed mid-tween on the stage",
      },
      {
        file: "transform.webp",
        source: "shot-4-transform.png",
        caption: "Free Transform on a symbol",
        alt: "AniCraft's Free Transform on the ball with corner and edge handles; the Properties panel shows the symbol instance's position, scale, rotation, alpha and looping",
      },
      {
        file: "palette.webp",
        source: "shot-5-palette.png",
        caption: "Every command, one search away",
        alt: "AniCraft's command palette open over the stage, searching for key and listing the keyframe commands with their shortcuts",
      },
    ],
  },
  {
    slug: "designcraft",
    prefix: "Design",
    category: "Page layout & publishing",
    status: "In development",
    headline: ["Page layout and ", "publishing", ", rebuilt in pure Rust."],
    pitch: "Open-source page layout and publishing, rebuilt in pure Rust.",
    lede: "Spreads and parent pages, threaded stories, styles, swatches and text wrap in a native layout app with a professional paragraph composer. No subscription, no licence server, no telemetry.",
    schemaCategory: "DesignApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "The layout tools you know",
        body: "Spreads and parent pages, frames and threaded stories, paragraph and character styles, swatches and text wrap, laid out the way you expect.",
      },
      {
        title: "Beautiful type",
        body: "A Knuth–Plass paragraph composer, dictionary hyphenation, optical margin alignment and baseline grids. Line breaks match on screen and in PDF.",
      },
      {
        title: "Print-ready PDF",
        body: "Real selectable text with embedded fonts, CMYK and spot colors, bleed, crop marks and archival PDF/A output.",
      },
      {
        title: "Fast",
        body: "Multithreaded SIMD rendering, copy-on-write documents with instant undo, and cached composition.",
      },
      {
        title: "Open formats",
        body: "A documented native format, PNG export, and layout interchange import and export for moving work between tools.",
      },
      {
        title: "Agent-native",
        body: "Every menu item, tool, panel and dialog can be driven over a JSON control channel and an MCP server.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "ui-spread.png",
        caption: "Threaded columns and text wrap — Quarterly",
        alt: "DesignCraft showing a magazine spread: a threaded three-column story with its thread line, a wrapped pull quote, and the Properties panel's text frame options",
      },
      {
        file: "cover.webp",
        source: "page-cover.png",
        caption: "Cover",
        alt: "Magazine cover for The Spring Issue: a dusk landscape of layered purple hills under a pale sun, with the serif headline The Quiet Art of Layout",
        portrait: true,
      },
      {
        file: "feature.webp",
        source: "page-2.png",
        caption: "Styles",
        alt: "Feature opener titled Notes on the Grid with a kicker rule, italic deck, landscape picture, caption and two columns of justified body text",
        portrait: true,
      },
      {
        file: "columns.webp",
        source: "page-3.png",
        caption: "Threading and wrap",
        alt: "Three columns of justified, hyphenated body text wrapping around a shaded pull quote",
        portrait: true,
      },
      {
        file: "swatches.webp",
        source: "page-4.png",
        caption: "Swatches",
        alt: "Coming Next page titled Color, Ink and Paper on a plum background with four labeled color swatches",
        portrait: true,
      },
    ],
  },
  {
    slug: "figcraft",
    prefix: "Fig",
    category: "Interface design",
    status: "Early alpha",
    headline: ["Interface design, ", "rebuilt", " in pure Rust."],
    pitch: "Open-source interface design and prototyping, rebuilt in pure Rust.",
    lede: "Frames, auto layout, components and variants, vector networks, styles, variables and prototypes in a native app that opens instantly and works offline. No account, no telemetry, no subscription.",
    schemaCategory: "DesignApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.95",
    features: [
      {
        title: "Familiar by design",
        body: "The toolbar, layers panel, Design panel, menus and shortcuts sit where your hands expect them. Productive on day one, no retraining.",
      },
      {
        title: "Layouts that build themselves",
        body: "Auto layout in both directions with wrap and grid, padding, gaps and Hug, Fill and Fixed sizing, plus constraints and layout grids for everything else.",
      },
      {
        title: "Components that scale",
        body: "Instances with overrides that survive edits, component sets with variants and properties, and styles and variables with modes for light and dark.",
      },
      {
        title: "Real vector networks",
        body: "Pen and pencil, a shape builder, booleans whose operands stay editable, variable-width strokes and smooth corners.",
      },
      {
        title: "Prototype and hand off",
        body: "Connections, triggers and animated transitions, a presentation view, and Dev Mode with measurements, annotations and generated CSS, HTML, React, SwiftUI and Compose code.",
      },
      {
        title: "Agent-ready",
        body: "Every menu item, tool and gesture runs one of 400+ commands, so the CLI, a JSON control channel and an MCP server can do anything you can click.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "shot-1-hero.png",
        caption: "Ridgeline — auto layout screens in light and dark",
        alt: "FigCraft editing the Ridgeline hiking app: three phone screens on the canvas, the Featured trail card instance selected, the layers panel showing its auto layout tree, and the Design panel showing Fill and Hug sizing and the Theme variable mode",
      },
      {
        file: "components.webp",
        source: "shot-2-components.png",
        caption: "Components, variants and the Assets panel",
        alt: "FigCraft's Assets panel with live component thumbnails beside a Button component set of nine variants, and the Design panel listing its Style and State variant properties",
      },
      {
        file: "prototype.webp",
        source: "shot-3-prototype.png",
        caption: "Prototype connections and flows",
        alt: "Four onboarding phone screens in FigCraft's Prototype tab joined by connection curves, with the Prototype panel showing an On click, Navigate to interaction",
      },
      {
        file: "dev-mode.webp",
        source: "shot-4-devmode.png",
        caption: "Dev Mode with annotations and generated code",
        alt: "FigCraft's Dev Mode on the Ridgeline home screen with a Ready for dev badge, an annotation callout, and the Inspect panel showing generated React code for the selected trail row",
      },
      {
        file: "vector.webp",
        source: "shot-5-vector.png",
        caption: "Vector networks and variable-width strokes",
        alt: "FigCraft's vector edit mode on a wave path with a tapered gradient stroke, its anchor points and bezier handles visible, above a boolean-built mountain mark and a knot of excluded rings",
      },
      {
        file: "dashboard.webp",
        source: "shot-6-dashboard-light.png",
        caption: "Layout grids and styles, light theme",
        alt: "FigCraft in its light theme with a web analytics dashboard of KPI cards, bar, donut and area charts, and the frame's 12-column layout grid showing as tinted columns",
      },
      {
        file: "collab.webp",
        source: "shot-7-collab.png",
        caption: "Live session with cursor chat and spotlight",
        alt: "A FigCraft live session with three participant avatars, a spotlight banner with a Follow button, two collaborators' cursors and selections on the canvas, and a cursor chat bubble",
      },
    ],
    demo: {
      src: cdnMediaUrl("/videos/figcraft-collab-web.mp4"),
      poster: "collab-poster.webp",
      label: "Live sessions",
      headline: ["Design ", "together", ", in real time."],
      lede: "Host the open file from the app or a server of your own, share the invite link, and edit it together. Changes sync live with cursors, selections and cursor chat, and undo takes back only your own.",
      caption: "A host and a guest editing one file",
      alt: "Two people editing one FigCraft file live: each sees the other's cursor, selection and edits land instantly, ending on the FigCraft end card.",
    },
  },
  {
    slug: "texturecraft",
    prefix: "Texture",
    category: "3D texture painting",
    status: "In development",
    headline: ["3D texture painting, ", "rebuilt", " in pure Rust."],
    pitch: "Open-source 3D texture painting, rebuilt in pure Rust.",
    lede: "Paint PBR materials straight onto your models in layers with masks, bake mesh maps, drive smart materials from them and export textures for any engine. Open source, offline, and yours.",
    schemaCategory: "DesignApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.95",
    features: [
      {
        title: "Familiar by design",
        body: "Texture sets, a layer stack with per-channel blending, masks and generators, smart materials, the tool shelf and the 3D and 2D views, where texture artists expect them.",
      },
      {
        title: "Paint across seams",
        body: "Brush stamps live on the 3D surface, so strokes flow across UV seams, and the camera's visibility keeps paint off the back of your model.",
      },
      {
        title: "Bake on the GPU",
        body: "Ambient occlusion, curvature, thickness and more, ray traced about 12× faster than on the CPU, from the model itself or a high-poly mesh.",
      },
      {
        title: "Fast at 8K",
        body: "A tiled, copy-on-write texel engine on every CPU core and a native viewport on Metal, Vulkan, DirectX 12 and WebGPU keep 8K texture sets responsive.",
      },
      {
        title: "Open formats",
        body: "glTF, FBX, COLLADA, USD, Alembic, OBJ, PLY and STL in. PNG, JPEG, TGA, TIFF, EXR and more out at 8, 16 or 32 bits, with UDIM tiles and engine presets.",
      },
      {
        title: "Agent-ready",
        body: "Every menu item and tool is a command, so the CLI, a JSON control channel and an MCP server can paint, bake and export the way a person does.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "texturecraft-workspace.png",
        caption: "The workspace — a portable TV with wear and crayon doodles",
        alt: "The TextureCraft workspace: the material library on the left, the 3D viewport and the 2D UV view of a cream 1970s portable TV with orange dials and crayon doodles, and the texture set list, layer stack and fill properties on the right",
      },
      {
        file: "bake.webp",
        source: "texturecraft-bake.png",
        caption: "Mesh map baking on the GPU",
        alt: "TextureCraft's Bake mode: the TV's texture sets and the mesh map bakers on the left, the common bake parameters below them, and the Bake selected textures button under the viewport",
      },
      {
        file: "export.webp",
        source: "texturecraft-export.png",
        caption: "Export presets and output templates",
        alt: "TextureCraft's Export textures dialog over the TV project: texture sets to export, the output directory, an output template, file type, size, padding and normal map format",
      },
      {
        file: "rendering.webp",
        source: "texturecraft-rendering.png",
        caption: "Rendering mode, path traced on the GPU",
        alt: "TextureCraft's Rendering mode: the portable TV path traced on the GPU at 256 samples with denoising, and the render settings in a card over the viewport",
      },
      {
        file: "light.webp",
        source: "texturecraft-light.png",
        caption: "Light theme with the blue accent",
        alt: "TextureCraft in its light theme with the blue accent: light panels around the dark 3D and UV views of the portable TV",
      },
    ],
    showcase: {
      lede: "Original models, painted in layers with masks and generators, baked and path traced in TextureCraft. No outside textures.",
      renders: [
        {
          file: "tv.webp",
          caption: "1970s portable TV",
          alt: "A path-traced render of a cream 1970s portable TV with a chrome carry handle, orange dials, scuffed edges and a crayon flower and sun doodled on its side",
        },
        {
          file: "lantern.webp",
          source: "texturecraft-lantern.png",
          caption: "Storm lantern",
          alt: "A path-traced render of a storm lantern: red enamel chipped down to bare steel, a brass burner, a glass globe and a lit flame",
        },
        {
          file: "camera.webp",
          source: "texturecraft-camera.png",
          caption: "Rangefinder camera",
          alt: "A path-traced render of a vintage rangefinder camera: black paint worn through to brass on the edges, brown leatherette and chrome dials",
        },
      ],
    },
  },
  {
    slug: "materialcraft",
    prefix: "Material",
    category: "Procedural materials",
    status: "In development",
    headline: ["Procedural materials, ", "node", " by node."],
    pitch: "Open-source, node-based procedural materials, built in pure Rust.",
    lede: "Build tileable PBR materials from noises, patterns and filters in a node graph, watch them update live in 2D and on a 3D model, and export the maps for any engine. Open source, offline, and yours.",
    schemaCategory: "DesignApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.95",
    features: [
      {
        title: "Familiar by design",
        body: "A package explorer, a node library with previews, the graph with live thumbnails, 3D and 2D views and a properties panel, where material artists expect them.",
      },
      {
        title: "Cooks as you drag",
        body: "Every node cooks on every CPU core, and a content-addressed cache re-cooks only what lies downstream of an edit. The brick wall sample cooks in about 40 ms.",
      },
      {
        title: "Tileable by design",
        body: "Noises and patterns live on whole-number lattices, so every material tiles seamlessly at any resolution, from 16 px to 8K.",
      },
      {
        title: "Open formats",
        body: "Export base color, normal, roughness, metallic, height and ambient occlusion as PNG, JPEG, TGA, TIFF, EXR and more at 8, 16 or 32 bits.",
      },
      {
        title: "Works with TextureCraft",
        body: "Send a material to TextureCraft as a .mcmat fill layer. Its exposed inputs stay live sliders and colors there, re-cooked for each texture set.",
      },
      {
        title: "Agent-ready",
        body: "Every menu item is a command, so the CLI, a JSON control channel and an MCP server can build materials the way a person does.",
      },
    ],
    // shortcut: no `source` while storytold/materialcraft is private, so "Full size" opens the site's copy; add them once it's public.
    shots: [
      {
        file: "hero.webp",
        caption: "The workspace — the brick wall sample",
        alt: "The MaterialCraft workspace: the explorer and node library on the left, a brick wall material as a node graph with live thumbnails in the middle over a 3D view of a rounded cube in red brick and a 2D view of the base color, and the brick generator's parameters on the right",
      },
      {
        file: "materials.webp",
        caption: "Eight materials, all procedural",
        alt: "Eight material spheres made in MaterialCraft: red brick, lava rock with glowing cracks, blue painted metal plates with rivets, wood planks, wicker weave, mossy ground, cracked stone tiles and polished white marble",
        wide: true,
      },
      {
        file: "lava.webp",
        caption: "Lava rock with emissive cracks",
        alt: "A lava rock graph in MaterialCraft: Voronoi plates with cracks and glowing seams, shown as dark rock with orange emissive cracks on the rounded cube",
      },
      {
        file: "wood.webp",
        caption: "Wood grain warped over planks",
        alt: "A wood planks graph in MaterialCraft: anisotropic noise warped by Perlin noise and multiplied over a plank pattern, shown on the rounded cube and in the 2D view",
      },
      {
        file: "ground.webp",
        caption: "Mossy ground, height-blended",
        alt: "A mossy ground graph in MaterialCraft: stones height-blended with dirt and moss grown in the crevices, on the rounded cube and in the 2D view",
      },
      {
        file: "new-graph.webp",
        caption: "New graph from twelve templates",
        alt: "MaterialCraft's New graph dialog: template spheres for empty, PBR, brick wall, stone tiles, wood planks, painted metal plates, rusty metal, lava rock, polished marble, wicker weave, woven fabric and mossy ground, beside the graph name and size",
      },
    ],
  },
  {
    slug: "soundcraft",
    prefix: "Sound",
    category: "Digital audio workstation",
    status: "In development",
    headline: ["Professional audio recording and ", "mixing", ", rebuilt in pure Rust."],
    pitch: "Professional audio recording, editing and mixing in pure Rust.",
    lede: "Dedicated Edit and Mix windows, multitrack audio and MIDI, ten inserts and sends per track, surround panning, and offline AudioSuite in a native DAW built from scratch.",
    schemaCategory: "MultimediaApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "The studio workflow",
        body: "Dedicated Edit and Mix windows, Shuffle, Slip, Spot and Grid modes, comping playlists, memory locations, and single-key Commands Focus shortcuts.",
      },
      {
        title: "Full mixing console",
        body: "Ten inserts and ten sends per track, busses, aux inputs, VCAs, routing folders, solo-in-place, and automatic plugin delay compensation.",
      },
      {
        title: "Live automation",
        body: "Write, Touch, Latch and Trim automation passes recorded live for volume, pan, mutes, sends and every plugin parameter.",
      },
      {
        title: "Original plugins & CLAP support",
        body: "Built-in EQ, dynamic processors, reverbs, delays, modulation, synthesisers, plus support for loading external CLAP plugins.",
      },
      {
        title: "MIDI & notation",
        body: "Piano-roll MIDI editor with velocity lane, step input, quantize, transposition, score notation editor, and Audio-to-MIDI pitch detection.",
      },
      {
        title: "Surround & video sync",
        body: "Surround panning up to 9.1.6, live speaker rendering, and a dedicated picture track with video playback synchronized to the playhead.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "edit.png",
        caption: "Edit window — arranging and editing the demo session",
        alt: "SoundCraft Edit window showing audio waveforms, MIDI tracks, rulers, markers and transport controls for a multi-track session",
      },
      {
        file: "mix.webp",
        source: "mix.png",
        caption: "Mix console with inserts and sends",
        alt: "SoundCraft Mix window with ten inserts and sends per track, pan knobs, faders, meters and an EQ plugin window",
      },
      {
        file: "midi.webp",
        source: "midi.png",
        caption: "Piano-roll MIDI editor",
        alt: "SoundCraft MIDI editor showing note velocity lanes and piano roll editing",
      },
      {
        file: "automation.webp",
        source: "automation.png",
        caption: "Breakpoint automation and memory locations",
        alt: "SoundCraft displaying volume automation curves on a track alongside the Memory Locations window",
      },
      {
        file: "surround.webp",
        source: "surround.png",
        caption: "Immersive surround renderer",
        alt: "SoundCraft Renderer window displaying a 7.1.4 surround speaker layout and spatial panners",
      },
    ],
  },
  {
    slug: "wordcraft",
    prefix: "Word",
    category: "Word processing",
    status: "In development",
    headline: ["A fast, open-source ", "word processor", ", rebuilt in pure Rust."],
    pitch: "Fast, open-source word processing, rebuilt in pure Rust.",
    lede: "The ribbon, styles, tables, track changes, references and mail merge in a native word processor that reads and writes .docx. Open source, offline, and fast.",
    schemaCategory: "BusinessApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "The ribbon you know",
        body: "Tabs, groups, shortcuts and the live Styles gallery. Enter continues a list, Tab demotes it, and formatting works as your hands expect.",
      },
      {
        title: "Real document formats",
        body: "Opens and saves .docx natively, imports and exports .odt, .rtf, .html, .md and .txt, and exports clean PDF with selectable text.",
      },
      {
        title: "Instant layout",
        body: "Paragraph layout is cached: typing in a 188-page document re-lays it out in about 1.4 ms, with pages rendered on demand.",
      },
      {
        title: "Track changes & review",
        body: "Comment balloons in the margin, accept and reject changes, document comparison, plus offline spelling and grammar as you type.",
      },
      {
        title: "Academic & business references",
        body: "Generate tables of contents, footnotes, citations and bibliographies in APA, MLA, Chicago and IEEE styles, indexes, and captions.",
      },
      {
        title: "Agent-ready commands",
        body: "389 discrete commands drive the ribbon, keyboard shortcuts, a command-line tool, a JSON control channel and an MCP server.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "hero.png",
        caption: "The Open Studio Handbook — ribbon, styles and navigation",
        alt: "WordCraft with the Home tab of the ribbon open over a two-page document titled The Open Studio Handbook, the Navigation pane on the left, and the Styles gallery showing live previews",
      },
      {
        file: "review.webp",
        source: "review.png",
        caption: "Review and track changes",
        alt: "WordCraft's Review tab with Track Changes on, inline insertions and deletions, and margin comment balloons",
      },
      {
        file: "references.webp",
        source: "references.png",
        caption: "Table of contents and citations",
        alt: "WordCraft's References tab showing a table of contents with dot leaders on page one and citations on page two",
      },
      {
        file: "layout.webp",
        source: "layout.png",
        caption: "Drop caps and text wrap",
        alt: "WordCraft layout tab showing a three-line drop cap, text wrapping around an object, and margin line numbers",
      },
      {
        file: "dark.webp",
        source: "dark.png",
        caption: "Dark mode with formatting marks",
        alt: "WordCraft in dark mode with the Insert tab open and formatting marks visible",
      },
    ],
  },
  {
    slug: "deckcraft",
    prefix: "Deck",
    category: "Presentations & slide shows",
    status: "In development",
    headline: ["Fast, dynamic slide ", "presentations", ", in pure Rust."],
    pitch: "Build and deliver dynamic slide presentations, in pure Rust.",
    lede: "Slide masters, themes, 150+ vector shapes, transitions, animations and presenter view in a native app that opens and saves presentation files. No subscription, no cloud.",
    schemaCategory: "BusinessApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "Master slides & themes",
        body: "Slide masters and eleven layouts with inheriting placeholders, eight original themes with font and colour schemes, sections, and presenter notes.",
      },
      {
        title: "Vector shapes & drawing",
        body: "Over 150 preset shapes with adjustment handles, sticky connectors, curve booleans, gradient fills, and outline styling.",
      },
      {
        title: "Transitions & animation",
        body: "Slide transitions including Morph, entrance, emphasis, exit and motion-path animations, with by-paragraph builds.",
      },
      {
        title: "Presenter view",
        body: "Full-screen slide show delivery with speaker notes, upcoming slide previews, elapsed timers, rehearsal timings, and pen drawing.",
      },
      {
        title: "Format compatibility",
        body: "Open and save presentation files (.pptx), export vector PDF slides and handouts, and render slide images.",
      },
      {
        title: "Automated with MCP",
        body: "Over 200 commands scriptable from the CLI, a JSON control channel, and an MCP server for autonomous agents.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "editor.png",
        caption: "Slide editor with process diagram",
        alt: "DeckCraft slide editor showing the ribbon, slide thumbnails, notes panel, and a vector process diagram on the canvas",
      },
      {
        file: "shape-format.webp",
        source: "shape-format.png",
        caption: "Shape formatting and geometry",
        alt: "DeckCraft Shape Format tab with selection handles and alignment tools on an active shape",
      },
      {
        file: "format-pane.webp",
        source: "format-pane.png",
        caption: "Format Shape pane and gradient stops",
        alt: "DeckCraft Format Shape pane configuring gradient fill angles, stops and transparency",
      },
      {
        file: "slide-sorter.webp",
        source: "slide-sorter.png",
        caption: "Slide Sorter view with transitions",
        alt: "DeckCraft Slide Sorter showing all slides in the deck with assigned transition badges",
      },
      {
        file: "dark-mode.webp",
        source: "dark-mode.png",
        caption: "Dark mode with chart slide",
        alt: "DeckCraft dark mode editing a presentation slide featuring a native chart",
      },
    ],
  },
  {
    slug: "cadcraft",
    prefix: "CAD",
    category: "Computer-aided design & drafting",
    status: "In development",
    headline: ["Computer-aided design and drafting, ", "reimagined", " in pure Rust."],
    pitch: "Fast, open-source computer-aided design and drafting in pure Rust.",
    lede: "The command line, object snaps, layers, dimensions, hatches, blocks and drawings you already know. Fast, native, and built for both people and AI agents.",
    schemaCategory: "DesignApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "The drafting workflow",
        body: "Type commands, click points, direct distance entry, object snaps, polar tracking, ortho, grips, and right-click-to-repeat.",
      },
      {
        title: "Open drawing formats",
        body: "Reads and writes DXF (ASCII and binary, R12–2018), opens DWG (R13–2018), and exports to PDF, SVG, and PNG.",
      },
      {
        title: "Paper space & viewports",
        body: "Layout sheets with floating viewports, per-viewport layer overrides, page setups, and scale-exact plotting.",
      },
      {
        title: "Associative annotations",
        body: "Linear, aligned, angular and radial dimensions that follow geometry, multileaders, tables, and custom drafting fonts.",
      },
      {
        title: "Hatching & block libraries",
        body: "Pick-point boundary hatching with islands, pattern fills, block definitions with attributes, and nested blocks.",
      },
      {
        title: "Parametric constraints",
        body: "Geometric and dimensional constraints with expression parameters that automatically re-solve as you edit.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "ui-apartment.png",
        caption: "Apartment floor plan with hatching and dimensions",
        alt: "CADCraft displaying an architectural floor plan with pick-point wall hatching, room schedules, dimensions and the command line",
      },
      {
        file: "layout.webp",
        source: "ui-layout.png",
        caption: "Paper space layout with scaled viewport",
        alt: "CADCraft paper space layout showing a title block sheet with an active scaled model viewport",
      },
      {
        file: "bracket.webp",
        source: "ui-bracket.png",
        caption: "Mechanical part drawing with section hatch",
        alt: "CADCraft drafting a mechanical mounting bracket with section lines, dimensions and title block",
      },
    ],
  },
  {
    slug: "stencilcraft",
    prefix: "Stencil",
    category: "Stencil & cut preparation",
    status: "In development",
    headline: ["Cut-ready stencils, ", "built", " in pure Rust."],
    pitch: "Open-source stencil and cut-preparation studio for laser, vinyl and blade cutters.",
    lede: "Prepare vector art for laser, vinyl and blade cutters with kerf compensation, sheet tiling, layered cut operations and G-code preview, in a native Rust app that is open source and yours.",
    schemaCategory: "DesignApplication",
    platforms: ["macOS", "Windows", "Linux"],
    rustVersion: "1.95",
    features: [
      {
        title: "Cut-ready geometry",
        body: "Kerf compensation with miter, round or bevel joins, path offsets, boolean path operations, replicate arrays and node editing in millimetres.",
      },
      {
        title: "Layered cut operations",
        body: "Group artwork into named cut, score and engrave passes with per-material profiles, cutting mats and live kerf preview.",
      },
      {
        title: "Oversized sheet tiling",
        body: "Split large designs across sheets with configurable overlap, registration marks and page or artwork bounds.",
      },
      {
        title: "Safe dry-run workflow",
        body: "Preview exact G-code and device command streams before sending a job; hardware output is always an explicit, deliberate step.",
      },
      {
        title: "Open formats",
        body: "Plain JSON .stencilcraft documents, SVG import and export, DXF R2000 and G-code output, plus direct copy-paste with other Craft apps.",
      },
      {
        title: "Agent-ready",
        body: "Every edit is an undoable engine command reachable from the CLI, a JSON-lines control channel and an MCP server.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "stencilcraft-editor-rosette-dark.png",
        caption: "Art Deco rosette — four layered cut operations",
        alt: "StencilCraft in dark mode displaying a layered Art Deco rosette in teal, gold, ivory and jade with four named vinyl cut operations and transform controls on the right",
      },
      {
        file: "botanical.webp",
        source: "stencilcraft-botanical-stencil-dark.png",
        caption: "Botanical stencil — 33 closed cut paths",
        alt: "StencilCraft in dark mode showing a botanical stencil of three flowers and six diamonds as 33 closed red cut paths in a single cut operation",
      },
      {
        file: "herbs-dark.webp",
        source: "stencilcraft-editor-herbs-label-dark.png",
        caption: "Fresh Herbs label — lettering and layered borders",
        alt: "StencilCraft in dark mode displaying a forest green, gold and cream Fresh Herbs label split across four layered cut operations",
      },
      {
        file: "herbs-light.webp",
        source: "stencilcraft-editor-herbs-label-light.png",
        caption: "Light theme — Fresh Herbs label",
        alt: "StencilCraft in its light theme displaying the Fresh Herbs label with the Geometry, Operations and Transform panels on the right",
      },
    ],
  },
  {
    slug: "gridcraft",
    prefix: "Grid",
    category: "Spreadsheets & data analysis",
    status: "In development",
    headline: ["Fast, native spreadsheets, ", "rebuilt", " in pure Rust."],
    pitch: "Fast, open-source spreadsheets and data analysis, rebuilt in pure Rust.",
    lede: "Ribbon tabs, formula bar, 500+ calculation functions, dynamic arrays, PivotTables and charts in a native spreadsheet app that reads and writes .xlsx files.",
    schemaCategory: "BusinessApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.90",
    features: [
      {
        title: "The spreadsheet workflow",
        body: "Formula bar, Name Box, sheet tabs, fill handle, colored cell references, conditional formatting, and familiar shortcuts.",
      },
      {
        title: "Native XLSX compatibility",
        body: "Styles, themes, formulas, dynamic arrays, tables, validation, comments, sparklines and PivotTables round-trip cleanly.",
      },
      {
        title: "500+ calculation functions",
        body: "Full dependency-graph calculation engine with dynamic arrays, spilling, LET, LAMBDA, MAP, REDUCE, and table references.",
      },
      {
        title: "Charts & PivotTables",
        body: "Seventeen chart types with customizable formatting, plus PivotTables with filters, field lists, layouts, and date grouping.",
      },
      {
        title: "High-performance engine",
        body: "Copy-on-write workbooks with instant undo snapshots, incremental recalculation, and a virtualised grid.",
      },
      {
        title: "Agent-native automation",
        body: "Every ribbon button, menu item, and formula can be driven by AI agents over an MCP server, CLI, or JSON control channel.",
      },
    ],
    shots: [
      {
        file: "hero.webp",
        source: "hero-sales.png",
        caption: "Quarterly sales dashboard with charts and sparklines",
        alt: "GridCraft sales dashboard featuring a styled table with conditional formatting, sparklines, and column and pie charts",
      },
      {
        file: "budget.webp",
        source: "budget.png",
        caption: "Household budget with conditional formatting",
        alt: "GridCraft budget sheet showing accounting currency formats, color scales, and comparison bar charts",
      },
      {
        file: "grades-formulas.webp",
        source: "grades-formulas.png",
        caption: "Formulas and function library",
        alt: "GridCraft formula bar and Formulas ribbon tab calculating averages and letter grades",
      },
      {
        file: "pivot.webp",
        source: "pivot.png",
        caption: "PivotTable and field list",
        alt: "GridCraft PivotTable report summarizing data with the PivotTable Fields pane open on the right",
      },
      {
        file: "format-chart.webp",
        source: "format-chart.png",
        caption: "Chart Design and Format Chart Area pane",
        alt: "GridCraft configuring a column chart with the Format Chart Area pane and highlighted source range",
      },
    ],
  },
  {
    slug: "craft-anything",
    prefix: "",
    nameSuffix: " Anything",
    category: "Software exploration & creation",
    status: "Early alpha",
    headline: ["Understand how software works, then ", "craft", " your own."],
    pitch: "Explore how software works and build your own version.",
    lede: "Study websites, apps, games and files with evidence-backed tools, then work with a coding agent to build and check your own project.",
    schemaCategory: "DesignApplication",
    platforms: ["macOS", "Windows", "Linux", "Web"],
    rustVersion: "1.97",
    features: [
      { title: "Study software", body: "Inspect websites, applications, games and files with tools that record the evidence behind their findings." },
      { title: "Build your own", body: "Describe what you want and work with a coding agent to build a new project." },
      { title: "Check and refine", body: "Compare the result with the original, review the differences and ask for changes." },
      { title: "Choose your approach", body: "Use clean-room tools or opt into deeper inspection when you need it." },
      { title: "Work with agents", body: "Use the desktop app, command line or MCP server to access the same engine." },
      { title: "Stay in control", body: "Review requests for actions outside the rules you set before they run." },
    ],
    shots: [
      { file: "project-website.webp", source: "project-website.png", caption: "Review a website project", alt: "Craft Anything showing a website project with build checks, an approval request and a plan" },
      { file: "make.webp", source: "make.png", caption: "Start a project", alt: "Craft Anything's Make screen for choosing a target and describing a project" },
      { file: "project-game.webp", source: "project-game.png", caption: "Play a finished project", alt: "Craft Anything showing a finished game project" },
      { file: "workbench.webp", source: "workbench.png", caption: "Explore the workbench", alt: "Craft Anything's workbench" },
    ],
  },
];

const COUNT_WORDS = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
];

/** "Seven" — the family size as a capitalized word, for headlines. */
export const CRAFTING_APPS_COUNT_WORD =
  COUNT_WORDS[CRAFTING_APPS.length] ?? String(CRAFTING_APPS.length);

const LIST_FORMAT = new Intl.ListFormat("en", { type: "conjunction" });

/** "a, b and c" — Oxford comma per the en locale. */
export function formatList(items: string[]): string {
  return LIST_FORMAT.format(items);
}

const BROWSER_APP_NAMES = CRAFTING_APPS.filter((app) =>
  app.platforms.includes("Web"),
).map(craftAppName);

// Family-wide rules, shown on the /apps hub.
export const CRAFTING_APPS_PRINCIPLES: Tip[] = [
  {
    title: "Open source",
    body: "Every line is on GitHub under permissive licenses. Read it, fork it, build on it.",
  },
  {
    title: "Native, not wrapped",
    body: "Pure Rust compiled to real desktop apps for macOS, Windows and Linux. No Electron, no web views.",
  },
  {
    title: "Familiar from day one",
    body: "Layouts, tools and shortcuts that working professionals already know, so there's nothing to relearn.",
  },
  {
    title: "Your files, your machine",
    body: "Everything runs locally on your own files. No cloud round-trips between you and your work.",
  },
  {
    title: "Agent-ready",
    body: "Drive every app from a CLI, a JSON control channel or an MCP server, built for automation and AI agents.",
  },
  {
    title: "Also in your browser",
    body: `${formatList(BROWSER_APP_NAMES)} also compile to WebAssembly and run in a browser tab.`,
  },
];

export const CRAFTING_APPS_OG_IMAGE = mediaUrl("/images/apps/og.jpg");

export function getCraftApp(slug: string): CraftApp | undefined {
  return CRAFTING_APPS.find((app) => app.slug === slug);
}

export function craftAppName(app: CraftApp): string {
  return `${app.prefix}Craft${app.nameSuffix ?? ""}`;
}

/** Two-digit lineup position, e.g. "03". */
export function craftAppIndex(app: CraftApp): string {
  return String(CRAFTING_APPS.indexOf(app) + 1).padStart(2, "0");
}

export function craftAppPath(app: CraftApp): string {
  return `/apps/${app.slug}`;
}

export function craftAppRepo(app: CraftApp): string {
  return `${CRAFTING_APPS_GITHUB_ORG}/${app.slug}`;
}

export function craftAppDocsUrl(app: CraftApp): string {
  return `${CRAFT_WIKI_URL}/apps/${app.slug}/overview/`;
}

/** Site-relative path; use craftShotUrl for an <img> src. */
export function craftShotPath(app: CraftApp, shot: CraftShot): string {
  return `/images/apps/${app.slug}/${shot.file}`;
}

export function craftShotUrl(app: CraftApp, shot: CraftShot): string {
  return mediaUrl(craftShotPath(app, shot));
}

export function craftShotSourceUrl(app: CraftApp, shot: CraftShot): string {
  return shot.source
    ? `https://raw.githubusercontent.com/storytold/${app.slug}/main/docs/images/${shot.source}`
    : craftShotUrl(app, shot);
}

export function craftDemoPosterUrl(app: CraftApp, demo: CraftDemo): string {
  return mediaUrl(`/images/apps/${app.slug}/${demo.poster}`);
}

export function craftAppIconPath(app: CraftApp): string {
  return `/images/apps/${app.slug}/icon.webp`;
}

export function craftAppIconUrl(app: CraftApp): string {
  return mediaUrl(craftAppIconPath(app));
}

/** The repo's 1024 px icon render (press kit download). */
export function craftAppIconSourceUrl(app: CraftApp): string {
  return `https://raw.githubusercontent.com/storytold/${app.slug}/main/assets/app-icon/${app.slug}-1024.png`;
}

export function craftAppRelease(app: CraftApp): CraftRelease | null {
  return CRAFT_APP_RELEASES[app.slug];
}

export function craftReleaseTag(release: CraftRelease): string {
  return release.tag ?? `v${release.version}`;
}

export function craftReleasePageUrl(app: CraftApp, release: CraftRelease): string {
  return `${craftAppRepo(app)}/releases/tag/${craftReleaseTag(release)}`;
}

export function craftReleasesUrl(app: CraftApp): string {
  return `${craftAppRepo(app)}/releases`;
}

/** Every file in the release, in catalog order. */
export function craftReleaseDownloads(
  app: CraftApp,
  release: CraftRelease,
): CraftDownload[] {
  return releaseDownloads(craftAppRepo(app), app.slug, release);
}

/** Every file in a release of `repo`, in catalog order; `{slug}` defaults to `fileSlug`. */
export function releaseDownloads(
  repo: string,
  fileSlug: string,
  release: CraftRelease,
): CraftDownload[] {
  const base = `${repo}/releases/download/${craftReleaseTag(release)}`;
  const catalog: Record<string, string[]> = freebsdAssetCatalog;
  const freebsdFiles = catalog[`${fileSlug}@${craftReleaseTag(release)}`] ?? [];
  const split = (macosSplitReleases as readonly string[]).includes(`${fileSlug}@${craftReleaseTag(release)}`);
  const assets = [...(split ? nativeMacosAssets(release.assets) : release.assets), ...freebsdReleaseAssets(freebsdFiles)];
  return assets.map(({ file, ...asset }) => {
    const fileName = file
      .replaceAll("{slug}", release.fileSlug ?? fileSlug)
      .replaceAll("{version}", release.version);
    return { ...asset, fileName, href: `${base}/${fileName}` };
  });
}

/** Expand the universal templates only for tags where release sync verified both CPUs. */
export function nativeMacosAssets(assets: readonly CraftReleaseAsset[]): CraftReleaseAsset[] {
  return assets.flatMap((asset) => {
    if (asset.group !== "macOS" || asset.arch !== "universal") return [asset];
    const studio = asset.file.startsWith("ArtCraft_") && asset.file.endsWith("_universal.dmg");
    if (!studio && !asset.file.includes("-macos-universal.")) return [asset];
    return (["aarch64", "x86_64"] as const).map((arch) => {
      const chip = arch === "aarch64" ? "Apple silicon" : "Intel";
      const file = studio
        ? asset.file.replace(/_universal\.dmg$/, `_${arch === "x86_64" ? "x64" : arch}.dmg`)
        : asset.file.replace("-macos-universal.", `-macos-${arch}.`);
      return {
        ...asset, arch, file,
        label: asset.label.replace("Universal", chip),
        description: `For ${chip} Macs.`,
      };
    });
  });
}

/** Prefer a published package for each CPU, and keep the archive available. */
export function freebsdReleaseAssets(files: readonly string[]): CraftReleaseAsset[] {
  const assets: CraftReleaseAsset[] = [];
  for (const arch of ["x86_64", "aarch64"] as const) {
    const builds = files.filter((file) => file.includes(`-freebsd-${arch}.`));
    const pkg = builds.find((file) => file.endsWith(".pkg"));
    const archive = builds.find((file) => file.endsWith(".tar.gz"));
    for (const file of [pkg, archive]) {
      if (!file) continue;
      assets.push({
        file,
        arch,
        group: "FreeBSD",
        label: `${file === pkg ? "Package" : "Tarball"} (${arch})`,
        description: file === pkg ? "Install with pkg add." : "Plain binaries for FreeBSD 15.1.",
        recommended: file === (pkg ?? archive),
      });
    }
  }
  return assets;
}

export function craftAppOgImage(app: CraftApp): string {
  return mediaUrl(`/images/apps/${app.slug}/og.jpg`);
}

export function craftAppBuildCommand(app: CraftApp): string {
  return [
    `git clone ${craftAppRepo(app)}.git`,
    `cd ${app.slug}`,
    `cargo run --release -p ${app.slug}`,
  ].join("\n");
}
