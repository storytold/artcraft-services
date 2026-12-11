import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { freebsdRepoResponse } from "@/lib/freebsd-repo.mjs";

export function GET(request: Request) {
  return freebsdRepoResponse(new URL(request.url).pathname, async (path: string, type: string) => {
    try {
      const data = await readFile(join(process.cwd(), "out", path));
      return new Response(new Uint8Array(data), { headers: { "Content-Type": type } });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response(null, { status: 404 });
      throw error;
    }
  });
}
