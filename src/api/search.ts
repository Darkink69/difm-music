import type { Track } from "../types/track";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
export const SEARCH_LIMIT = 20;
export const SEARCH_LIMIT_MORE = 100;

export async function searchTracks(
  q: string,
  limit: number = SEARCH_LIMIT,
  signal?: AbortSignal,
): Promise<Track[]> {
  const params = new URLSearchParams({ q, limit: String(limit) });
  const res = await fetch(`${API_BASE}/api/search?${params}`, { signal });
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return (await res.json()) as Track[];
}
