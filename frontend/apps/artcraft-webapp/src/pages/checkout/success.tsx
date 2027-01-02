import {
  CircleCheckIcon,
  DownloadIcon,
  MonitorIcon,
  RocketIcon,
} from "lucide-react";
import { DiscordIcon } from "@storyteller/icons";
import { Button } from "@storyteller/ui-button";
import { Link, useSearchParams } from "react-router-dom";
import { isMobile, isMacOs } from "react-device-detect";
import { DOWNLOAD_LINKS, MAC_DOWNLOAD_URL, MACOS_SPLIT } from "../../config/github_download_links";
import { SOCIAL_LINKS } from "../../config/links";
import { CreationShortcuts } from "../../components/CreationShortcuts";
import Seo from "../../components/seo";
import { UsersApi } from "@storyteller/api";
import { useEffect, useState } from "react";

const CheckoutSuccess = () => {
  const [searchParams] = useSearchParams();
  const downloadUrl = isMacOs ? MAC_DOWNLOAD_URL : DOWNLOAD_LINKS.WINDOWS;
  const [isCheckingOnboarding, setIsCheckingOnboarding] = useState(true);

  useEffect(() => {
    const checkOnboarding = async () => {
      // If coming from completed onboarding, skip the check
      if (searchParams.get("onboarding_complete") === "true") {
        setIsCheckingOnboarding(false);
        return;
      }

      try {
        const usersApi = new UsersApi();
        const sessionResponse = await usersApi.GetSession();

        if (sessionResponse.success && sessionResponse.data?.loggedIn) {
          const onboarding = sessionResponse.data.onboarding;

          // If onboarding is undefined or has any required fields not set, redirect to onboarding
          // This handles the case where the backend hasn't populated onboarding data yet
          if (
            !onboarding ||
            onboarding.password_not_set ||
            onboarding.email_not_set ||
            onboarding.email_not_confirmed
          ) {
            // Use window.location for a hard redirect to ensure it works
            // Include redirect_to so user comes back here after onboarding
            // Do NOT set isCheckingOnboarding to false - keep showing loading spinner
            window.location.href =
              "/onboarding?redirect_to=" +
              encodeURIComponent("/checkout/success");
            return;
          }
        }
      } catch (error) {
        console.error("Error checking onboarding status:", error);
      }

      // Only set loading to false if we're actually staying on this page
      setIsCheckingOnboarding(false);
    };

    checkOnboarding();
  }, [searchParams]);

  if (isCheckingOnboarding) {
    return (
      <div className="relative min-h-full bg-ui-background text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/20 border-t-white"></div>
      </div>
    );
  }

  return (
    <div className="relative min-h-full bg-ui-background text-white">
      <Seo
        title="Payment Successful - ArtCraft"
        description="Your ArtCraft subscription is now active. Download and start creating!"
      />

      <main className="relative z-10 page-inset flex min-h-full flex-col items-center justify-center">
        {/* Success Card */}
        <div className="max-w-4xl w-full">
          <div className="bg-ui-panel border border-white/15 p-4 sm:p-8 lg:p-12 text-center">
            {/* Success Icon */}
            <div className="mb-6">
              <div className="w-20 h-20 mx-auto border border-white/15 bg-green-500/10 flex items-center justify-center">
                <CircleCheckIcon className="text-5xl text-green-400" />
              </div>
            </div>

            {/* Header */}
            <h1 className="text-3xl md:text-4xl font-medium mb-4 text-white">
              Thank You for Your Support!
            </h1>
            <p className="text-lg text-white/70 mb-8 max-w-md mx-auto">
              Your subscription is now active. Thank you for helping keep
              ArtCraft open-source and free for everyone. You're now ready to
              create amazing AI-generated art!
            </p>

            {/* Start creating in the browser */}
            <div className="bg-ui-controls border border-white/15 p-4 sm:p-6 mb-6 sm:mb-8 text-left">
              <CreationShortcuts compact />
            </div>

            {/* Next Steps */}
            <div className="bg-ui-controls border border-white/15 p-4 sm:p-6 mb-6 sm:mb-8 text-left">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 shrink-0 bg-white/10 flex items-center justify-center">
                  <RocketIcon className="text-white/70 text-sm" />
                </div>
                <h2 className="text-lg font-medium text-white">Next Steps</h2>
              </div>

              <div className="space-y-3">
                {[
                  "Download ArtCraft if you haven't already",
                  "Log in with your account",
                  "Your subscription is automatically activated",
                  "Start creating with all premium features!",
                ].map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-6 h-6 shrink-0 bg-white/10 border border-white/15 flex items-center justify-center font-mono text-[11px] font-semibold text-white mt-0.5">
                      {idx + 1}
                    </div>
                    <span className="text-white/80">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Buttons */}
            {!isMobile ? (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  as="link"
                  href={downloadUrl}
                  className="px-4 sm:px-8 py-3 justify-center"
                >
                  <DownloadIcon className="shrink-0" />
                  Download ArtCraft
                </Button>
              </div>
            ) : (
              <div className="bg-[#431407] border border-orange-900/50 p-6 text-orange-200 text-sm leading-relaxed">
                <div className="flex items-center justify-center mb-3 text-orange-400">
                  <MonitorIcon className="text-2xl" />
                </div>
                ArtCraft is a desktop application. <br />
                Please head to your computer to download and start creating.
              </div>
            )}

            {/* Download Links */}
            {!isMobile && (
              <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm font-medium text-white/40">
                <a
                  href={DOWNLOAD_LINKS.WINDOWS}
                  className="hover:text-white transition-colors flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 bg-current"></span>
                  Windows
                </a>
                <a
                  href={DOWNLOAD_LINKS.MACOS}
                  className="hover:text-white transition-colors flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 bg-current"></span>
                  {MACOS_SPLIT ? "Mac (Apple silicon)" : "Mac"}
                </a>
                {MACOS_SPLIT && (
                  <a href={DOWNLOAD_LINKS.MACOS_INTEL} className="hover:text-white transition-colors">
                    Mac (Intel)
                  </a>
                )}
              </div>
            )}

            {/* Discord CTA */}
            <div className="mt-8 pt-6 border-t border-white/15 flex flex-col gap-2 items-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-white/70 text-sm">
                  Join our community
                </span>
              </div>
              <Button
                as="link"
                href={SOCIAL_LINKS.DISCORD}
                target="_blank"
                className="bg-white text-black hover:bg-white/80 px-4 py-2 justify-center border-transparent"
              >
                <DiscordIcon />
                Join Discord
              </Button>
            </div>
          </div>

          {/* Footer Links */}
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-center sm:mt-8">
            <Link
              to="/"
              className="text-white/40 hover:text-white text-sm font-medium transition-colors"
            >
              Back to Home
            </Link>
            <span className="text-white/20">•</span>
            <Link
              to="/pricing"
              className="text-white/40 hover:text-white text-sm font-medium transition-colors"
            >
              View Plans
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CheckoutSuccess;
