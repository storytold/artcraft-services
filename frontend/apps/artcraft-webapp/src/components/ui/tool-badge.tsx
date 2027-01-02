import { twMerge } from "tailwind-merge";

export function ToolBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={twMerge(
        "shrink-0 border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.12em]",
        label === "NEW"
          ? "border-purple-400/40 text-purple-300"
          : "border-amber-400/40 text-amber-300",
        className,
      )}
    >
      {label}
    </span>
  );
}
