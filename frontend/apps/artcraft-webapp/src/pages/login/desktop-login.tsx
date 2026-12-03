import { Navigate } from "react-router-dom";
import { DesktopLoginApproval, LOGIN_BRIDGE_PATH } from "@frontend/login";
import { useSession } from "../../lib/session";
import { artCraftIdHref } from "../../lib/login-bridge-context";

export function DesktopLogin() {
  const { loggedIn, authChecked, user } = useSession();
  const sameOriginApproval = import.meta.env.VITE_ARTCRAFT_ID_DESKTOP_APPROVAL === "true";
  const legacyLogin = `/login?from=${encodeURIComponent(LOGIN_BRIDGE_PATH)}`;
  return <DesktopLoginApproval
    key={user?.user_token ?? "signed-out"}
    loggedIn={loggedIn}
    authChecked={authChecked}
    sameOriginApproval={sameOriginApproval}
    signIn={sameOriginApproval ? (
      <main className="flex min-h-svh items-center justify-center bg-ui-panel p-6 text-white">
        <section className="w-full max-w-md border border-white/15 bg-white/5 p-6">
          <h1 className="mb-5 text-2xl font-semibold">Sign in to approve desktop login</h1>
          <a className="mb-4 block underline" href={artCraftIdHref("desktop")}>Continue with ArtCraft ID</a>
          <a className="mb-4 block underline" href={artCraftIdHref("desktop", "connect")}>Connect your existing ArtCraft profile</a>
          <a className="block underline" href={legacyLogin}>Use my existing ArtCraft sign-in</a>
        </section>
      </main>
    ) : <Navigate to={legacyLogin} replace />}
  />;
}
