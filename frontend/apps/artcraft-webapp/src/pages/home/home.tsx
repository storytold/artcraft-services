import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BoxIcon,
  FilmIcon,
  GlobeIcon,
  GroupIcon,
  ImageIcon,
  ImagesIcon,
  MusicIcon,
  VideoIcon,
  WandSparklesIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { DynamicIcon } from "@storyteller/icons";
import { ToolBadge } from "../../components/ui/tool-badge";
import Seo from "../../components/seo";
import { Reveal, RevealGroup } from "../../components/motion/reveal";

type AppCard = {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  iconTile: string;
  hoverStyle: string;
  badge?: string;
};

const CREATE_APPS: AppCard[] = [
  {
    label: "Image",
    description: "Generate images from prompts and references.",
    href: "/create-image",
    icon: ImageIcon,
    iconTile: "border-blue-400/40 bg-blue-500/20 text-blue-300",
    hoverStyle: "hover:border-blue-400/60 hover:bg-blue-500/10",
  },
  {
    label: "Video",
    description: "Generate cinematic clips from text or images.",
    href: "/create-video",
    icon: VideoIcon,
    iconTile: "border-purple-400/40 bg-purple-500/20 text-purple-300",
    hoverStyle: "hover:border-purple-400/60 hover:bg-purple-500/10",
  },
  {
    label: "Audio",
    description: "Generate songs and sound effects from prompts.",
    href: "/create-audio",
    icon: MusicIcon,
    iconTile: "border-pink-400/40 bg-pink-500/20 text-pink-300",
    hoverStyle: "hover:border-pink-400/60 hover:bg-pink-500/10",
  },
  {
    label: "3D Object",
    description: "Turn a prompt or image into a 3D model.",
    href: "/create-object",
    icon: BoxIcon,
    iconTile: "border-cyan-400/40 bg-cyan-500/20 text-cyan-300",
    hoverStyle: "hover:border-cyan-400/60 hover:bg-cyan-500/10",
  },
  {
    label: "3D World",
    description: "Turn a prompt or image into an explorable world.",
    href: "/create-world",
    icon: GlobeIcon,
    iconTile: "border-teal-400/40 bg-teal-500/20 text-teal-300",
    hoverStyle: "hover:border-teal-400/60 hover:bg-teal-500/10",
  },
];

const STUDIO_APPS: AppCard[] = [
  {
    label: "Edit 3D",
    description: "Compose 3D scenes and render with AI cameras.",
    href: "/edit-3d",
    icon: BoxIcon,
    iconTile: "border-amber-400/40 bg-amber-500/20 text-amber-300",
    hoverStyle: "hover:border-amber-400/60 hover:bg-amber-500/10",
  },
  {
    label: "Edit Video",
    description: "Trim, arrange, and edit clips on a timeline.",
    href: "/video-editor",
    icon: FilmIcon,
    iconTile: "border-rose-400/40 bg-rose-500/20 text-rose-300",
    hoverStyle: "hover:border-rose-400/60 hover:bg-rose-500/10",
    badge: "BETA",
  },
  {
    label: "Background Change",
    description: "Swap or remove backgrounds with AI VFX.",
    href: "/background-change",
    icon: WandSparklesIcon,
    iconTile: "border-emerald-400/40 bg-emerald-500/20 text-emerald-300",
    hoverStyle: "hover:border-emerald-400/60 hover:bg-emerald-500/10",
  },
  {
    label: "Moodboard",
    description: "Collect references and ideas to steer a generation.",
    href: "/moodboard",
    icon: GroupIcon,
    iconTile: "border-indigo-400/40 bg-indigo-500/20 text-indigo-300",
    hoverStyle: "hover:border-indigo-400/60 hover:bg-indigo-500/10",
    badge: "BETA",
  },
  {
    label: "Frame Extractor",
    description: "Grab a still frame from any video.",
    href: "/frame-extractor",
    icon: ImagesIcon,
    iconTile: "border-orange-400/40 bg-orange-500/20 text-orange-300",
    hoverStyle: "hover:border-orange-400/60 hover:bg-orange-500/10",
    badge: "NEW",
  },
];

export function Home() {
  return (
    <div className="page-inset mx-auto w-full max-w-6xl shrink-0">
      <Seo
        title="ArtCraft - Create AI Images and Video"
        description="Generate AI images and video with ArtCraft."
      />
      <p className="hud-label mb-3 text-ui-accent-ink">Your creative workspace</p>
      <Reveal
        as="h1"
        inView={false}
        y={20}
        className="max-w-3xl text-balance font-display text-3xl leading-tight tracking-tight sm:text-5xl"
      >
        What will you <span className="text-ui-accent-ink">craft</span> today?
      </Reveal>

      <p className="mt-3 max-w-xl text-sm leading-relaxed text-base-fg/70 sm:text-base">
        Start with an idea. Choose a tool to bring it to life.
      </p>

      <ToolSection title="Create" apps={CREATE_APPS} />
      <ToolSection title="Studio" apps={STUDIO_APPS} />
    </div>
  );
}

function ToolSection({ title, apps }: { title: string; apps: AppCard[] }) {
  return (
    <section className="mt-8 sm:mt-10">
      <h2 className="hud-label mb-4 flex items-center gap-4 text-base-fg/70 after:h-px after:flex-1 after:bg-ui-border">
        {title}
      </h2>
      <RevealGroup
        inView={false}
        delayChildren={0.12}
        stagger={0.06}
        className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-5"
      >
        {apps.map((app) => (
          <Reveal key={app.href} y={12} className="last:odd:col-span-full xl:last:odd:col-span-1">
            <Link
              to={app.href}
              className={`group relative flex h-full items-start gap-3 rounded-[3px] border border-ui-border bg-white/5 p-4 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary xl:flex-col xl:gap-5 xl:max-[1360px]:px-3 ${app.hoverStyle}`}
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center border ${app.iconTile}`}>
                <DynamicIcon icon={app.icon} className="h-[18px] w-[18px]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <h3 className="text-sm font-bold uppercase leading-5 tracking-tight text-ui-ink">
                    {app.label}
                  </h3>
                  {app.badge && (
                    <ToolBadge label={app.badge} className="xl:absolute xl:left-16 xl:top-7" />
                  )}
                </div>
                <p className="mt-1.5 text-pretty text-sm leading-5 text-base-fg/70">
                  {app.description}
                </p>
              </div>
              <ArrowRightIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/40 transition-colors group-hover:text-white xl:absolute xl:right-4 xl:top-7 xl:mt-0" />
            </Link>
          </Reveal>
        ))}
      </RevealGroup>
    </section>
  );
}

export default Home;
