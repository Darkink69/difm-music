// Tabs.tsx

import { useEffect, useState } from "react";
import NetworkBlock from "./NetworkBlock";
import PlaylistView from "./PlaylistView";
import FavoritesView from "./FavoritesView";
import SearchResultsView from "./SearchResultsView";
import { NETWORKS } from "../config/networks";
import type { Channel } from "../types/channel";
import type { ActiveChannelInfo } from "../types/track";
import { buildAssetUrl } from "../api/channels";
import { useSearch } from "../search/SearchContext";

type ThirdTab =
  | { kind: "channel"; info: ActiveChannelInfo }
  | { kind: "search" }
  | null;

export default function Tabs() {
  const [active, setActive] = useState<"favorites" | "playlists" | "third">(
    "playlists",
  );
  const [thirdTab, setThirdTab] = useState<ThirdTab>(null);

  const { lastRunAt } = useSearch();

  // при новом поиске — переключаемся на третью вкладку (результаты)
  useEffect(() => {
    if (lastRunAt > 0) {
      setThirdTab({ kind: "search" });
      setActive("third");
    }
  }, [lastRunAt]);

  const handleChannelSelect = (channel: Channel, site: string) => {
    setThirdTab({
      kind: "channel",
      info: {
        site,
        channelId: channel.id,
        channelName: channel.name,
        imageUrl: channel.image_square
          ? buildAssetUrl(channel.image_square)
          : undefined,
      },
    });
    setActive("third");
  };

  const tabBtn = (key: "favorites" | "playlists" | "third") =>
    `flex items-center gap-2 flex-shrink-0 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
      active === key
        ? "border-white text-white"
        : "border-transparent text-neutral-500 hover:text-neutral-300"
    }`;

  const thirdLabel =
    thirdTab?.kind === "channel"
      ? thirdTab.info.channelName
      : thirdTab?.kind === "search"
        ? "Результаты поиска"
        : null;

  return (
    <div className="w-full">
      <div className="w-full max-w-7xl mx-auto px-0 md:px-6">
        <div className="overflow-x-auto no-scrollbar">
          <div className="flex gap-2 border-b border-neutral-800 px-4 md:px-0 min-w-max">
            <button
              onClick={() => setActive("favorites")}
              className={tabBtn("favorites")}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 21s-7-4.35-9.5-8.5C.5 9 2.5 5 6.5 5c2 0 3.5 1.2 4.5 2.5C12 6.2 13.5 5 15.5 5c4 0 6 4 4 7.5C19 16.65 12 21 12 21z" />
              </svg>
              Избранное
            </button>
            <button
              onClick={() => setActive("playlists")}
              className={tabBtn("playlists")}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18V6l10-2v12" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="16" cy="16" r="3" />
              </svg>
              Плейлисты
            </button>

            {thirdLabel && (
              <button
                onClick={() => setActive("third")}
                className={tabBtn("third")}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="4" y1="6" x2="20" y2="6" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="18" x2="14" y2="18" />
                </svg>
                {thirdLabel}
              </button>
            )}
          </div>
        </div>
      </div>

      {active === "favorites" && <FavoritesView />}

      {active === "playlists" && (
        <div className="w-full max-w-7xl mx-auto">
          {NETWORKS.map((net) => (
            <NetworkBlock
              key={net.site}
              network={net}
              onSelect={handleChannelSelect}
            />
          ))}
        </div>
      )}

      {active === "third" && thirdTab?.kind === "channel" && (
        <PlaylistView activeChannel={thirdTab.info} />
      )}

      {active === "third" && thirdTab?.kind === "search" && (
        <SearchResultsView />
      )}
    </div>
  );
}
