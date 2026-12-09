import { useEffect, useRef } from "react";
import { useSearch } from "../search/SearchContext";

const DEBOUNCE_MS = 500;
const MIN_QUERY_LEN = 3;

export default function SearchBar() {
  const { query, setQuery, runSearch, clear } = useSearch();
  const timer = useRef<number | null>(null);

  // debounce-поиск
  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current);
    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY_LEN) return;

    timer.current = window.setTimeout(() => {
      runSearch(trimmed);
    }, DEBOUNCE_MS);

    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [query, runSearch]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (timer.current) window.clearTimeout(timer.current);
      runSearch(query);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-4">
      <div className="w-full flex items-center bg-neutral-900 rounded-full px-5 py-3 border border-neutral-800 focus-within:border-neutral-600 transition-colors">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Найти трек или исполнителя"
          className="flex-1 bg-transparent outline-none text-white placeholder-neutral-500 text-sm"
        />

        {query.length > 0 ? (
          <button
            onClick={clear}
            aria-label="Очистить"
            className="text-neutral-400 hover:text-white transition-colors"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        ) : (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="text-neutral-400"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        )}
      </div>
    </div>
  );
}
