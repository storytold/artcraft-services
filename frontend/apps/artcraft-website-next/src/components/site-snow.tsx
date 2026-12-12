"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { defineTunables, useTunerStore } from "@/lib/tuner";
import styles from "./site-snow.module.css";

// Browser timeouts use a signed 32-bit delay.
const maxTimeoutDelay = 2 ** 31 - 1;

const snowTuner = defineTunables("snow", "Snow", {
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
});

function flakeStyle(offset: number, snow: ReturnType<typeof snowTuner.read>) {
  const duration = snow.duration + (offset * 7 % 13) / 12 * snow.durationSpread;
  return {
    left: `${20 + (offset * 37.7) % 56}%`,
    "--size": `${(snow.size + (offset * 13 % 23) / 22 * snow.sizeSpread).toFixed(2)}px`,
    "--drift": `${((offset * 23 % 9) - 4) / 4 * snow.drift}px`,
    "--duration": `${duration}s`,
    "--delay": `-${(offset * 7.3) % (snow.duration + snow.durationSpread)}s`,
    opacity: Math.min(1, snow.opacity + (offset * 11 % 31) / 30 * snow.opacitySpread),
  } satisfies CSSProperties & Record<`--${string}`, string>;
}

function flakeCount(key: "count" | "mobileCount", value: number) {
  const { min, max, default: fallback } = snowTuner.defs[key];
  return Number.isFinite(value) ? Math.min(max, Math.max(min, Math.trunc(value))) : fallback;
}

export default function SiteSnow() {
  const [snowing, setSnowing] = useState(false);
  useTunerStore((state) => state.version);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let timeout: number | undefined;

    function suspendSnow() {
      window.clearTimeout(timeout);
      setSnowing(false);
    }

    function updateSnow() {
      if (document.hidden || !motion.matches) {
        suspendSnow();
        return;
      }

      const now = new Date();
      const month = now.getMonth();
      const year = now.getFullYear();
      // Months are zero-based. Winter starts December 1 and ends March 1.
      const inSeason = month === 11 || month < 2;
      const nextChange = inSeason
        ? new Date(year + (month === 11 ? 1 : 0), 2, 1)
        : new Date(year, 11, 1);

      setSnowing(inSeason);
      window.clearTimeout(timeout);
      timeout = window.setTimeout(updateSnow, Math.min(nextChange.getTime() - now.getTime(), maxTimeoutDelay));
    }

    updateSnow();
    document.addEventListener("visibilitychange", updateSnow);
    motion.addEventListener("change", updateSnow);
    window.addEventListener("focus", updateSnow);
    window.addEventListener("pageshow", updateSnow);
    window.addEventListener("pagehide", suspendSnow);

    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", updateSnow);
      motion.removeEventListener("change", updateSnow);
      window.removeEventListener("focus", updateSnow);
      window.removeEventListener("pageshow", updateSnow);
      window.removeEventListener("pagehide", suspendSnow);
    };
  }, []);

  if (!snowing) return null;
  const snow = snowTuner.read();
  const desktopCount = flakeCount("count", snow.count);
  const mobileCount = flakeCount("mobileCount", snow.mobileCount);

  return (
    <div className={styles.snow} aria-hidden="true" data-site-snow>
      {[0, 1].map((side) => (
        <div key={side} className={styles.gutter}>
          {Array.from({ length: Math.max(desktopCount, mobileCount) }, (_, index) => (
            <span
              key={index}
              className={styles.flake}
              data-desktop-hidden={index >= desktopCount || undefined}
              data-mobile-hidden={index >= mobileCount || undefined}
              style={flakeStyle(index * 2 + side, snow)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
