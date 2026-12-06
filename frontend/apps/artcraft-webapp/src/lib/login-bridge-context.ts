export { captureLoginBridgeContext, clearLoginBridgeContext, LOGIN_BRIDGE_PATH, safeAuthReturnPath, authContinuationUrl } from "@frontend/login";

export function artCraftIdHref(target?: "artcraft" | "desktop", mode?: "connect") {
  const query = new URLSearchParams();
  if (target) query.set("continue", target);
  if (mode) query.set("mode", mode);
  const search = query.toString();
  return search ? `/auth/craft?${search}` : "/auth/craft";
}
