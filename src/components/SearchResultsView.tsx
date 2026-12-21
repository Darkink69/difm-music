// SearchResultsView.tsx
import { useEffect, useMemo, useState } from "react";
import { useSearch } from "../search/SearchContext";
import TrackRow from "./TrackRow";
import type { ActiveChannelInfo } from "../types/track";

const PAGE_SIZE = 50;

const SEARCH_PSEUDO_CHANNEL: ActiveChannelInfo = {
  site: "search",
  channelId: 0,
  channelName: "Результаты поиска",
};

export default function SearchResultsView() {
  const {
    results,
    loading,
    error,
    query,
    hasSearched,
    searchMore,
    usedMoreLimit,
    lastRunAt,
  } = useSearch();
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Сбрасываем пагинацию только при новом поиске (runSearch),
  // но НЕ при добавлении результатов из второго источника.
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [lastRunAt]);

  const shown = useMemo(() => results.slice(0, visible), [results, visible]);

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-8">
      <div className="mb-6">
        <h2 className="text-3xl font-bold">Результаты поиска</h2>
        {query && (
          <p className="text-neutral-400 text-sm mt-1">по запросу «{query}»</p>
        )}
      </div>

      {loading && <div className="text-neutral-500 text-sm">Поиск...</div>}
      {error && <div className="text-red-500 text-sm">Ошибка: {error}</div>}

      {!loading && !error && hasSearched && results.length === 0 && (
        <p className="text-neutral-500 text-sm">Ничего не найдено</p>
      )}

      {!loading && !error && results.length > 0 && (
        <>
          <div>
            {shown.map((t) => (
              <TrackRow
                key={t.id}
                track={t}
                queue={results}
                channel={SEARCH_PSEUDO_CHANNEL}
              />
            ))}
          </div>

          {/* Пагинация внутри текущей выдачи */}
          {visible < results.length && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="px-6 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-sm text-neutral-200 transition-colors"
              >
                Показать еще
              </button>
            </div>
          )}

          {/* Запрос ко второму источнику (/api/search2) */}
          {!usedMoreLimit && (
            <div className="mt-4 flex justify-center">
              <button
                onClick={() => searchMore()}
                disabled={loading}
                className="px-6 py-2 rounded-full bg-[#26a69a] hover:bg-[#22958a] disabled:opacity-50 text-sm text-white font-medium transition-colors"
              >
                Искать еще
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
