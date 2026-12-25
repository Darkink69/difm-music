// useChannelTracks.ts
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

/**
 * Перемешиваем треки, затем стабильно переносим «задизейбленные»
 * (без audiofile) в конец. Порядок внутри обеих групп — случайный.
 */
function arrangeTracks(list: Track[]): Track[] {
  const shuffled = shuffle(list);
  const playable: Track[] = [];
  const disabled: Track[] = [];
  for (const t of shuffled) {
    if (t.audiofile) playable.push(t);
    else disabled.push(t);
  }
  return [...playable, ...disabled];
}

export function useChannelTracks(site: string, channelId: number | null) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (channelId == null || !site) {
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
    fetch(`/${site}/${key}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load ${key}.json`);
        return r.json();
      })
      .then((data: Track[]) => {
        const arranged = arrangeTracks(data); // перемешиваем + disabled в конец, 1 раз
        cache.set(key, arranged);
        if (!cancelled) setTracks(arranged);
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
