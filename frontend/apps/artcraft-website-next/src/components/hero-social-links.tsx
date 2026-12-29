import { fetchStarCounts } from "@/lib/github-stars";
import SocialLinks from "./social-links";

// The nav's Discord | X | GitHub stars as one hairline strip, matching the
// height and outline of the large secondary buttons it sits beside.
export default async function HeroSocialLinks() {
  return (
    <div
      role="group"
      aria-label="Community links"
      className="flex h-12 w-fit border border-line-strong bg-bg *:border-line-strong *:text-ink *:first:border-l-0 max-sm:*:flex-1"
    >
      <SocialLinks starCounts={await fetchStarCounts()} />
    </div>
  );
}
