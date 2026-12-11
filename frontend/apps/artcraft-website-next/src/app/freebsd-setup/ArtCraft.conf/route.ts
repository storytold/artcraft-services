import { freebsdConfig } from "@/lib/freebsd-repo.mjs";
import { getRequestBaseUrl } from "@/lib/linux-repos";

export function GET(request: Request) {
  return freebsdConfig(getRequestBaseUrl(request));
}
