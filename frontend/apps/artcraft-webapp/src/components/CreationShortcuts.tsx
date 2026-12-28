import { ArrowRightIcon, BoxIcon, ImageIcon, VideoIcon, WandSparklesIcon } from "lucide-react";
import { Link } from "react-router-dom";

const SHORTCUTS = [
  { to: "/create-image", icon: ImageIcon, label: "Image" },
  { to: "/create-video", icon: VideoIcon, label: "Video" },
  { to: "/background-change", icon: WandSparklesIcon, label: "BG Change" },
  { to: "/edit-3d", icon: BoxIcon, label: "Edit 3D" },
];

export function CreationShortcuts({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <div className="mb-2 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-white/10">
          <WandSparklesIcon className="h-4 w-4 text-white/70" />
        </div>
        <h2 className={compact ? "text-lg font-medium" : "text-xl font-medium sm:text-2xl"}>
          Start creating right here
        </h2>
      </div>
      <p className={compact ? "mb-4 text-sm text-white/60" : "mb-6 text-white/60"}>
        No download needed - jump straight in from your browser.
      </p>
      <div className="grid gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {SHORTCUTS.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className={`group flex items-center gap-2 rounded-[3px] border border-white/15 p-3 text-sm font-medium text-white/90 transition-colors hover:border-white/30 hover:bg-white/10 ${compact ? "bg-ui-background" : "bg-ui-controls"}`}
          >
            <Icon className="h-4 w-4 shrink-0 text-white/70" />
            {label}
            <ArrowRightIcon className="ml-auto h-3 w-3 shrink-0 text-white/50 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </>
  );
}
