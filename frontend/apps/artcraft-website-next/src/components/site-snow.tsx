"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useTunerStore } from "@/lib/tuner";
import { snowTuner } from "./site-snow-tunables";
import styles from "./site-snow.module.css";

// Browser timeouts use a signed 32-bit delay.
const maxTimeoutDelay = 2 ** 31 - 1;

function flakeStyle(offset: number, snow: ReturnType<typeof snowTuner.read>) {
  const duration = snow.duration + (offset * 7 % 13) / 12 * snow.durationSpread;
  return {
    left: `${snow.xStart + (offset * 37.7) % Math.max(snow.xSpread, 0.01)}%`,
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
  const [narrow, setNarrow] = useState(false);
  useTunerStore((state) => state.version);
  const snow = snowTuner.read();
  const mobileMaxWidth = snow.mobileMaxWidth;

  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${mobileMaxWidth}rem)`);
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [mobileMaxWidth]);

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
  const desktopCount = flakeCount("count", snow.count);
  const mobileCount = flakeCount("mobileCount", snow.mobileCount);
  const count = narrow ? mobileCount : desktopCount;
  const snowVars = {
    "--snow-top": `${snow.topInset}rem`,
    "--snow-dark-mix": `${snow.darkMix}%`,
  } satisfies CSSProperties & Record<`--${string}`, string>;

  return (
    <div className={styles.snow} style={snowVars} aria-hidden="true" data-site-snow>
      {[0, 1].map((side) => (
        <div key={side} className={styles.gutter}>
          {Array.from({ length: count }, (_, index) => (
            <span
              key={index}
              className={styles.flake}
              style={flakeStyle(index * 2 + side, snow)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
