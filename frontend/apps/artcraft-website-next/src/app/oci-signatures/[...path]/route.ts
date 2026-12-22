import { getOciImageSignature, parseSignatureLookasidePath } from "@/lib/flatpak-signatures";
import { SITE_URL } from "@/lib/links";

type RouteProps = {
  params: Promise<{
    path: string[];
  }>;
};

/**
 * containers/image signature lookaside consumed by Flatpak for OCI pulls.
 * @see https://github.com/containers/image/blob/main/docs/signature-protocols.md
 */
export async function GET(_request: Request, props: RouteProps) {
  const { path } = await props.params;
  const request = parseSignatureLookasidePath(path ?? []);
  if (!request) {
    return new Response("Not found", { status: 404 });
  }

  // signature-1 names the registry, signature-2 this remote's host (flatpak/flatpak#6962); a 404
  // past those is how Flatpak stops asking for more.
  if (request.index !== 1 && request.index !== 2) {
    return new Response("Not found", { status: 404 });
  }

  // A fixed host, as in the static build: request headers must not choose the signed identity.
  const identityHost = request.index === 2 ? new URL(SITE_URL).host : undefined;
  const signature = await getOciImageSignature(request.repository, request.digest, identityHost);
  if (!signature) {
    return new Response("Signature not found", { status: 404 });
  }

  return new Response(new Uint8Array(signature), {
    headers: {
      "Content-Type": "application/pgp-signature",
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
