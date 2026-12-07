"use client";

import { useEffect, useState, type CSSProperties } from "react";
import styles from "./site-snow.module.css";

// Browser timeouts use a signed 32-bit delay.
const maxTimeoutDelay = 2 ** 31 - 1;

// Fixed offsets give each gutter its own repeatable pattern.
const gutters = [0, 1].map((side) =>
  Array.from({ length: 10 }, (_, index) => {
    const offset = index * 2 + side;
    return {
      left: `${20 + (offset * 37.7) % 56}%`,
      "--size": `${((2 + (offset * 13 % 23) / 10) * 1.2).toFixed(2)}px`,
      "--drift": `${(offset * 23 % 9) - 4}px`,
      "--duration": `${15 + offset * 7 % 13}s`,
      "--delay": `-${(offset * 7.3) % 27}s`,
      opacity: 0.32 + (offset * 11 % 31) / 100,
    } satisfies CSSProperties & Record<`--${string}`, string>;
  }),
);

export default function SiteSnow() {
  const [snowing, setSnowing] = useState(false);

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

  return (
    <div className={styles.snow} aria-hidden="true" data-site-snow>
      {gutters.map((flakes, side) => (
        <div key={side} className={styles.gutter}>
          {flakes.map((style, index) => (
            <span key={index} className={styles.flake} style={style} />
          ))}
        </div>
      ))}
    </div>
  );
}
