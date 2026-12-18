import { AUTH_LABEL_CLASSES, AUTH_INPUT_CLASSES, AUTH_FORM_PADDING } from "../../components/auth/auth-form-styles";
import { ArrowLeftIcon, LoaderCircleIcon, MailIcon } from "lucide-react";
import { Button } from "@storyteller/ui-button";
import { Input } from "@storyteller/ui-input";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PasswordResetApi } from "@storyteller/api";

import { AuthHeader } from "../../components/auth/auth-layout";
import { AuthPageFrame } from "../../components/auth/auth-page-frame";
import Seo from "../../components/seo";
import { authContinuationUrl, LOGIN_BRIDGE_PATH } from "../../lib/login-bridge-context";

const ForgotPassword = () => {
  const [searchParams] = useSearchParams();
  const from = searchParams.get("from");
  const artCraftIdEnabled = import.meta.env.VITE_ARTCRAFT_ID_WEB === "true";
  const recoveryTarget = from === LOGIN_BRIDGE_PATH
    && import.meta.env.VITE_ARTCRAFT_ID_DESKTOP_APPROVAL === "true" ? "desktop" : "artcraft";
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleRequestReset = async () => {
    setError(null);

    if (!email.trim()) {
      setError("Please enter your email or username.");
      return;
    }

    setIsLoading(true);

    const api = new PasswordResetApi();
    const response = await api.RequestPasswordReset({
      usernameOrEmail: email.trim(),
    });

    setIsLoading(false);

    if (response.success) {
      setSubmitted(true);
    } else {
      setError(
        response.errorMessage ||
          "Failed to send reset email. Please try again.",
      );
    }
  };

  return (
    <AuthPageFrame>
      <Seo
        title="Reset Password - ArtCraft"
        description="Reset your ArtCraft password."
      />

      <main className={AUTH_FORM_PADDING}>
        <div className="w-full">
          {!submitted ? (
            <>
              <AuthHeader title={<>Reset your <span className="font-serif-italic">password.</span></>} subtitle="Enter your email or username to receive a reset code." />

              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleRequestReset();
                }}
              >
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 text-sm text-center">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <label className={AUTH_LABEL_CLASSES}>
                    Email or Username
                  </label>
                  <Input
                    id="reset-email"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    inputClassName={AUTH_INPUT_CLASSES}
                  />
                </div>

                <div className="pt-2">
                  <Button
                    id="send-reset-btn"
                    className="w-full justify-center h-10"
                    type="submit"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <LoaderCircleIcon className="animate-spin" />
                    ) : (
                      "Send Reset Code"
                    )}
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 border border-white/15 bg-green-500/10 flex items-center justify-center mx-auto mb-4 text-green-500">
                <MailIcon className="text-2xl" />
              </div>
              <h3 className="text-xl font-medium mb-2">Check your email</h3>
              <p className="text-white/60 text-sm mb-6">
                If your account uses legacy recovery, we’ll email a reset code.
              </p>
              <Link to={authContinuationUrl("/forgot-password/verify", from)}>
                <Button className="w-full justify-center h-10 mb-3">
                  Enter Verification Code
                </Button>
              </Link>
              <Button
                className="w-full bg-transparent border border-white/15 hover:bg-white/10 text-white justify-center h-10"
                onClick={() => setSubmitted(false)}
              >
                Try another email
              </Button>
            </div>
          )}

          {artCraftIdEnabled && (
            <div className="mt-6 space-y-2 text-center text-sm">
              <a href={`/auth/craft?continue=${recoveryTarget}`} className="font-medium text-white underline underline-offset-4">
                Recover your ArtCraft ID
              </a>
              <p className="text-white/60">Choose Forgot Password on the ArtCraft ID sign-in screen.</p>
            </div>
          )}

          <div className="mt-8 text-center text-sm">
            <Link
              to={authContinuationUrl("/login", from)}
              className="text-white/60 hover:text-white transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeftIcon /> Back to Log in
            </Link>
          </div>
        </div>
      </main>
    </AuthPageFrame>
  );
};

export default ForgotPassword;
