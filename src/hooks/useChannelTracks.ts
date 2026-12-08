import { useEffect, useState } from "react";
import type { Track } from "../types/track";

/**
 * На текущем этапе грузим локальный JSON из /public.
 * Имя файла: {site}_{channelId}.json
 * Кешируем в module-level Map, чтобы повторно не читать файл.
 */
const cache = new Map<string, Track[]>();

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
        cache.set(key, data);
        if (!cancelled) setTracks(data);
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
