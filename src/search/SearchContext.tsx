// SearchContext.tsx
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { Track } from "../types/track";
import {
  searchTracks,
  searchTracksSecond,
  SEARCH_LIMIT,
  SEARCH_LIMIT_MORE,
} from "../api/search";

interface SearchState {
  query: string;
  results: Track[];
  loading: boolean;
  error: string | null;
  hasSearched: boolean;
  lastRunAt: number;
  /** Второй источник (/api/search2) уже был запрошен для текущего запроса */
  usedMoreLimit: boolean;
}

interface SearchCtx extends SearchState {
  setQuery: (q: string) => void;
  runSearch: (q: string) => Promise<void>;
  searchMore: () => Promise<void>;
  clear: () => void;
}

const Ctx = createContext<SearchCtx | null>(null);

function dedupeById(list: Track[]): Track[] {
  const seen = new Set<string | number>();
  const out: Track[] = [];
  for (const t of list) {
    if (seen.has(t.id)) continue;
    seen.add(t.id);
    out.push(t);
  }
  return out;
}

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastRunAt, setLastRunAt] = useState<number>(0);
  const [usedMoreLimit, setUsedMoreLimit] = useState(false);

  const runSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 3) return;

    setLastRunAt(Date.now());
    setLoading(true);
    setError(null);
    setHasSearched(true);
    setUsedMoreLimit(false);
    try {
      const data = await searchTracks(trimmed, SEARCH_LIMIT);
      setResults(data);
    } catch (e: any) {
      setError(e?.message ?? "Ошибка поиска");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const searchMore = useCallback(async () => {
    const trimmed = query.trim();
    if (trimmed.length < 3) return;
    if (usedMoreLimit || loading) return;

    setLoading(true);
    setError(null);
    try {
      const data = await searchTracksSecond(trimmed, SEARCH_LIMIT_MORE);
      // ВАЖНО: дополняем, а не заменяем. Дедуп по id на случай пересечения баз.
      setResults((prev) => dedupeById([...prev, ...data]));
      setUsedMoreLimit(true);
    } catch (e: any) {
      setError(e?.message ?? "Ошибка поиска");
      // Результаты первого поиска не трогаем — они остаются на экране.
    } finally {
      setLoading(false);
    }
  }, [query, usedMoreLimit, loading]);

  const clear = useCallback(() => {
    setQuery("");
    setResults([]);
    setError(null);
    setHasSearched(false);
    setUsedMoreLimit(false);
  }, []);

  const value = useMemo<SearchCtx>(
    () => ({
      query,
      results,
      loading,
      error,
      hasSearched,
      lastRunAt,
      usedMoreLimit,
      setQuery,
      runSearch,
      searchMore,
      clear,
    }),
    [
      query,
      results,
      loading,
      error,
      hasSearched,
      lastRunAt,
      usedMoreLimit,
      runSearch,
      searchMore,
      clear,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSearch() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSearch must be used within SearchProvider");
  return ctx;
}
