import { useCallback, useEffect, useState } from "react";
import type { Track } from "../types/track";

const KEY = "difm:favorites";

function read(): Track[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Track[]) : [];
  } catch {
    return [];
  }
}

function write(list: Track[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  // уведомляем другие компоненты в этом же окне
  window.dispatchEvent(new Event("difm:favorites:changed"));
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<Track[]>(() => read());

  useEffect(() => {
    const onChange = () => setFavorites(read());
    window.addEventListener("difm:favorites:changed", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("difm:favorites:changed", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const isFavorite = useCallback(
    (trackId: number) => favorites.some((t) => t.id === trackId),
    [favorites],
  );

  const toggle = useCallback((track: Track) => {
    const list = read();
    const exists = list.some((t) => t.id === track.id);
    const next = exists
      ? list.filter((t) => t.id !== track.id)
      : [...list, track];
    write(next);
    setFavorites(next);
  }, []);

  return { favorites, isFavorite, toggle };
}
