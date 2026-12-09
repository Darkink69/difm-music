import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { Track } from "../types/track";
import { searchTracks, SEARCH_LIMIT } from "../api/search";

interface SearchState {
  query: string;
  results: Track[];
  loading: boolean;
  error: string | null;
  hasSearched: boolean;
  lastRunAt: number; // метка времени последнего запуска поиска
}

interface SearchCtx extends SearchState {
  setQuery: (q: string) => void;
  runSearch: (q: string) => Promise<void>;
  clear: () => void;
}

const Ctx = createContext<SearchCtx | null>(null);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastRunAt, setLastRunAt] = useState<number>(0);

  const runSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 3) return;

    setLastRunAt(Date.now());
    setLoading(true);
    setError(null);
    setHasSearched(true);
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

  const clear = useCallback(() => {
    setQuery("");
    setResults([]);
    setError(null);
    setHasSearched(false);
  }, []);

  const value = useMemo<SearchCtx>(
    () => ({
      query,
      results,
      loading,
      error,
      hasSearched,
      lastRunAt,
      setQuery,
      runSearch,
      clear,
    }),
    [query, results, loading, error, hasSearched, lastRunAt, runSearch, clear],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSearch() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSearch must be used within SearchProvider");
  return ctx;
}
