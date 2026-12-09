import { useEffect, useState } from "react";
import type { Track } from "../types/track";

const cache = new Map<string, Track[]>();

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function useChannelTracks(site: string, channelId: number | null) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (channelId == null) {
      setTracks([]);
      return;
    }
    const key = `${site}_${channelId}`;
    if (cache.has(key)) {
      setTracks(cache.get(key)!);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(`/${key}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load ${key}.json`);
        return r.json();
      })
      .then((data: Track[]) => {
        const shuffled = shuffle(data); // перемешиваем 1 раз
        cache.set(key, shuffled);
        if (!cancelled) setTracks(shuffled);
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
  }, [site, channelId]);

  return { tracks, loading, error };
}
