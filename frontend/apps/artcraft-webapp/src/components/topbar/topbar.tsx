import { Link, useLocation } from "react-router-dom";
import { SidebarTrigger, useSidebar } from "../ui/sidebar";
import {
  GalleryAutoplayToggle,
  GallerySelectToggle,
  GalleryViewToggle,
} from "../generation-gallery/GalleryViewToggle";
import { Breadcrumbs } from "./breadcrumbs";
import { TopBarActions } from "./TopBarActions";

// Create pages whose generation feed supports the grid/list layout toggle.
const GALLERY_VIEW_ROUTES = new Set(["/create-image", "/create-video"]);

export function TopBar() {
  const { state, isMobile } = useSidebar();
  const { pathname } = useLocation();
  const showTopbarLogo = isMobile || state === "collapsed";
  // On mobile the toggle lives next to the Generate/History tabs (see
  // CreateMediaPageShell), so keep it out of the top bar there.
  const showViewToggle = !isMobile && GALLERY_VIEW_ROUTES.has(pathname);
  // Playing/still video previews only matter where the feed has videos.
  const showAutoplayToggle = showViewToggle && pathname === "/create-video";
  // Multi-select + batch download on the create feeds (image + video).
  const showSelectToggle = showViewToggle;

  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 border-b sm:gap-3 border-ui-border bg-ui-panel px-3 py-3 sm:px-5">
      {/* Left: sidebar trigger (mobile only) + logo (when sidebar closed) + breadcrumbs */}
      <div className="flex items-center min-w-0 gap-2">
        <SidebarTrigger className="md:hidden" />
        <div className="flex h-8 min-w-0 gap-3 xl:gap-6">
          {showTopbarLogo && (
            <Link to="/" className="flex items-center shrink-0">
              {/* The wordmark is too wide on phones — use the square icon there. */}
              <img
                src={
                  isMobile
                    ? "/images/artcraft-icon-2.png"
                    : "/images/artcraft-logo-2.png"
                }
                alt="ArtCraft"
                className={isMobile ? "h-5 w-auto" : "st-wordmark h-5 w-auto"}
              />
            </Link>
          )}
          <Breadcrumbs />
        </div>
      </div>

      {/* Right: gallery layout toggle (create pages) + credits / upgrade / task queue / avatar */}
      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        {showSelectToggle && <GallerySelectToggle />}
        {showAutoplayToggle && <GalleryAutoplayToggle />}
        {showViewToggle && <GalleryViewToggle />}
        <TopBarActions />
      </div>
    </header>
  );
}
