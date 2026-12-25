// useChannels.ts

import { useEffect, useState } from "react";
import { fetchChannels } from "../api/channels";
import type { Channel } from "../types/channel";

export function useChannels(site: string) {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchChannels(site)
      .then((data) => {
        if (!cancelled) setChannels(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [site]);

  return { channels, loading, error };
}
