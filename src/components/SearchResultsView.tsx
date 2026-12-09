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
  const { results, loading, error, query, hasSearched } = useSearch();
  const [visible, setVisible] = useState(PAGE_SIZE);

  // сбрасываем пагинацию при новом наборе
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [results]);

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
        </>
      )}
    </div>
  );
}
