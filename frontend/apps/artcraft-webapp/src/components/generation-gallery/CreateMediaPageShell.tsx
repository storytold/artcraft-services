import { CreateEmptyState } from "./CreateEmptyState";
import { type ReactNode, useState } from "react";
import { LoaderCircleIcon } from "lucide-react";
import { type PopoverItem } from "@storyteller/ui-popover";
import { TabSelector } from "@storyteller/ui-tab-selector";
import Seo from "../../components/seo";
import { useIsMobile } from "../ui/use-mobile";
import {
  GalleryAutoplayToggle,
  GallerySelectToggle,
  GalleryViewToggle,
} from "./GalleryViewToggle";
import {
  MobileCreateTabsProvider,
  type MobileCreateTab,
} from "./mobile-create-tabs";

interface CreateMediaPageShellProps {
  // SEO
  title: string;
  description: string;
  // Auth state - `authChecked` gates the initial spinner so we don't flash
  // logged-out chrome while the session resolves. Pages stay viewable for
  // logged-out users; the signup CTA modal is triggered at generate time.
  authChecked: boolean;
  // Content
  hasContent: boolean;
  // Video page only: playing/still toggle for video preview thumbnails,
  // rendered next to the grid/list toggle on the mobile History tab.
  showAutoplayToggle?: boolean;
  // Multi-select + batch download toggle, rendered in the same mobile
  // History-tab cluster (the desktop toggle lives in the TopBar).
  showSelectToggle?: boolean;
  emptyStateTitle: string;
  emptyStateSubtitle: string;
  // Optional CTA rendered under the empty-state subtitle (e.g. a signup button
  // for logged-out visitors). Omitted for logged-in users.
  emptyStateCta?: ReactNode;
  bottomOffset: number;
  // Model selector
  modelItems: PopoverItem[];
  onModelChange: (item: PopoverItem) => void;
  // Children slots
  gridContent: ReactNode;
  promptBox: ReactNode;
  // Mobile-only form rendered on the "Generate" tab. When provided and the
  // viewport is mobile, the shell swaps the floating prompt box for a tabbed
  // Generate / History layout.
  promptForm?: ReactNode;
  modals: ReactNode;
}

const MOBILE_TABS = [
  { id: "generate", label: "Generate" },
  { id: "history", label: "History" },
];

export function CreateMediaPageShell({
  title,
  description,
  authChecked,
  hasContent,
  showAutoplayToggle = false,
  showSelectToggle = false,
  emptyStateTitle,
  emptyStateSubtitle,
  emptyStateCta,
  bottomOffset,
  gridContent,
  promptBox,
  promptForm,
  modals,
}: CreateMediaPageShellProps) {
  const viewportIsMobile = useIsMobile();
  const [mobileTab, setMobileTab] = useState<MobileCreateTab>("generate");

  if (!authChecked) {
    return (
      <div className="flex h-full items-center justify-center bg-ui-background">
        <LoaderCircleIcon className="animate-spin text-4xl text-white/60" />
      </div>
    );
  }

  // Mobile: split into Generate (form) / History (gallery) tabs so the prompt
  // box no longer overlaps results. Desktop keeps the floating prompt box.
  if (viewportIsMobile && promptForm) {
    return (
      <MobileCreateTabsProvider
        value={{
          tab: mobileTab,
          setTab: setMobileTab,
          goToHistory: () => setMobileTab("history"),
        }}
      >
        <div className="flex h-full w-full flex-col bg-ui-background text-white">
          <Seo title={title} description={description} />

          {/* Flex (not absolute) keeps the toggle cluster from overlapping
              the tabs - the tabs stay centered via the equal flex-1 sides and
              just shift left if the cluster outgrows its half. */}
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-y-2 border-b border-ui-panel-border bg-ui-panel px-3 py-2">
            <div className="flex-1" />
            <TabSelector
              tabs={MOBILE_TABS}
              activeTab={mobileTab}
              onTabChange={(id) => setMobileTab(id as MobileCreateTab)}
              className="flex w-auto shrink-0"
              tabClassName="px-3 py-1"
            />
            <div className="flex flex-1 items-center justify-end gap-1.5 [&:not(:empty)]:pl-2">
              {mobileTab === "history" && hasContent && (
                <>
                  {showSelectToggle && <GallerySelectToggle />}
                  {showAutoplayToggle && <GalleryAutoplayToggle />}
                  <GalleryViewToggle />
                </>
              )}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden">
            {mobileTab === "generate" ? (
              promptForm
            ) : hasContent ? (
              <div className="h-full w-full overflow-y-auto p-3">
                {gridContent}
              </div>
            ) : (
              <div className="flex h-full overflow-y-auto p-5">
                <CreateEmptyState compact title={emptyStateTitle} subtitle="Your generations will appear here." />
              </div>
            )}
          </div>
        </div>

        {modals}
      </MobileCreateTabsProvider>
    );
  }

  return (
    <div className="relative isolate flex h-full w-full bg-ui-background text-white">
      <Seo title={title} description={description} />

      <div className="relative z-[1] h-full w-full">
        <div className="flex h-full w-full flex-col">
          {!hasContent && (
            <div
              className="flex min-h-0 flex-1 overflow-y-auto px-8 py-6"
              style={{ marginBottom: bottomOffset }}
            >
              <CreateEmptyState title={emptyStateTitle} subtitle={emptyStateSubtitle}>
                {emptyStateCta}
              </CreateEmptyState>
            </div>
          )}

          {hasContent && (
            <div
              className="h-full w-full overflow-y-auto px-4 pt-4"
              style={{ paddingBottom: bottomOffset }}
            >
              {gridContent}
            </div>
          )}

          {/* Bottom fade behind the floating prompt box so it stays legible
              over the feed. Sits under the prompt box (z-30). */}
          {hasContent && (
            <div
              aria-hidden
              className="pointer-events-none fixed bottom-0 right-0 z-20 h-48 bg-gradient-to-t from-ui-background to-transparent"
              style={{ left: "var(--ac-sidebar-offset, 0px)" }}
            />
          )}

          {promptBox}
        </div>
      </div>

      {modals}
    </div>
  );
}
