import { defineTunables } from "@/lib/tuner";

export const snowTuner = defineTunables("snow", "Snow", {
  count: {
    label: "Flakes per side", min: 0, max: 30, step: 1, default: 10,
    info: "Number of flakes in each desktop gutter.",
  },
  mobileCount: {
    label: "Mobile flakes per side", min: 0, max: 30, step: 1, default: 6,
    info: "Number of flakes in each narrow-screen gutter.",
  },
  size: {
    label: "Smallest flake px", min: 0.5, max: 8, step: 0.1, default: 2.4,
    info: "Diameter of the smallest flake.",
  },
  sizeSpread: {
    label: "Size variation px", min: 0, max: 8, step: 0.01, default: 2.64,
    info: "Up to this much is added to the smallest flake size.",
  },
  drift: {
    label: "Sideways drift px", min: 0, max: 16, step: 1, default: 4,
    info: "Maximum sideways travel during a fall.",
  },
  duration: {
    label: "Shortest fall seconds", min: 2, max: 40, step: 1, default: 15,
    info: "Time it takes the fastest flakes to fall down the viewport.",
  },
  durationSpread: {
    label: "Fall variation seconds", min: 0, max: 25, step: 1, default: 12,
    info: "Up to this much longer for the slowest flakes.",
  },
  opacity: {
    label: "Faintest flake", min: 0, max: 1, step: 0.01, default: 0.32,
    info: "Opacity of the faintest flake.",
  },
  opacitySpread: {
    label: "Opacity variation", min: 0, max: 1, step: 0.01, default: 0.30,
    info: "How much more opaque the brightest flakes can be.",
  },
  xStart: {
    label: "Gutter start %", min: 0, max: 50, step: 1, default: 20,
    info: "Where flakes may start across the gutter width, from its inner edge.",
  },
  xSpread: {
    label: "Gutter spread %", min: 0, max: 100, step: 1, default: 56,
    info: "How much of the gutter width flakes are spread across.",
  },
  topInset: {
    label: "Top inset rem", min: 0, max: 12, step: 0.25, default: 3,
    info: "Space kept clear of snow below the top of the viewport, under the site navigation.",
  },
  darkMix: {
    label: "Dark flake blue %", min: 0, max: 100, step: 1, default: 48,
    info: "How much blue tints the flakes in dark theme (the rest is the text colour).",
  },
  mobileMaxWidth: {
    label: "Mobile cutoff rem", min: 20, max: 90, step: 1, default: 48,
    info: "Screens up to this width show the mobile flake count.",
  },
});
