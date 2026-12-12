import { useEffect, useRef, useState } from "react";
import { OmniGenApi } from "@storyteller/api";
import { Button } from "@storyteller/ui-button";

const OUTPUTS = [
  { resolution: "ten_eighty_p", label: "1080p" },
  { resolution: "four_k", label: "4K" },
] as const;

type FinalResolution = (typeof OUTPUTS)[number]["resolution"];

interface Props {
  mediaToken: string;
  onFinish: (resolution: FinalResolution) => Promise<void>;
}

export function SeedanceDraftFinishActions({ mediaToken, onFinish }: Props) {
  const [quotes, setQuotes] = useState<Partial<Record<FinalResolution, number>>>({});
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    let current = true;
    const api = new OmniGenApi();
    async function loadQuotes() {
      const entries = await Promise.all(OUTPUTS.map(async ({ resolution }) => {
        const result = await api.estimateVideoCost({
          model: "seedance_2p5",
          resolution,
          seedance_draft: { operation: "finish", media_token: mediaToken },
        }).catch(() => null);
        return [resolution, result?.success ? (result.cost_in_credits ?? undefined) : undefined] as const;
      }));
      if (current) setQuotes(Object.fromEntries(entries));
    }
    void loadQuotes();
    return () => { current = false; };
  }, [mediaToken]);

  async function finish(resolution: FinalResolution) {
    if (submitting.current) return;
    submitting.current = true;
    setPending(true);
    try {
      await onFinish(resolution);
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return OUTPUTS.map(({ resolution, label }) => {
    const credits = quotes[resolution];
    return credits == null ? null : (
      <Button
        key={resolution}
        className="w-full"
        variant="secondary"
        disabled={pending}
        onClick={() => void finish(resolution)}
      >
        Finish in {label} · {credits.toLocaleString()} credits
      </Button>
    );
  });
}
