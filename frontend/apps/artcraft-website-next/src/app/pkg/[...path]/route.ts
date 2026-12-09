import { freebsdRepoResponse } from "@/lib/freebsd-repo.mjs";

export function GET(request: Request) {
  return freebsdRepoResponse(new URL(request.url).pathname);
}
