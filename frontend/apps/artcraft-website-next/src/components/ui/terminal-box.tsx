import { TerminalIcon } from "lucide-react";
import { CopyButton } from "./copy-button";

export function TerminalBox({ command }: { readonly command: string }) {
  return (
    <figure className="mt-3 border border-line bg-bg-sunken">
      <div className="flex items-center justify-between border-b border-line pl-4">
        <figcaption className="hud-label flex items-center gap-2 text-faint">
          <TerminalIcon aria-hidden className="h-3.5 w-3.5" />
          Terminal
        </figcaption>
        <CopyButton
          value={command}
          variant="ghost"
          className="h-9 border-l border-line px-3"
        />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-ink">
        <code>{command}</code>
      </pre>
    </figure>
  );
}
