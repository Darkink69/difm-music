import { useState } from "react";
import NetworkBlock from "./NetworkBlock";
import PlaylistView from "./PlaylistView";
import FavoritesView from "./FavoritesView";
import { NETWORKS } from "../config/networks";
import type { Channel } from "../types/channel";
import type { ActiveChannelInfo } from "../types/track";
import type { TabKey } from "../config/tabs";
import { buildAssetUrl } from "../api/channels";

export default function Tabs() {
  const [active, setActive] = useState<TabKey>("playlists");
  const [activeChannel, setActiveChannel] = useState<ActiveChannelInfo | null>(
    null,
  );

  const handleChannelSelect = (channel: Channel, site: string) => {
    setActiveChannel({
      site,
      channelId: channel.id,
      channelName: channel.name,
      imageUrl: channel.image_square
        ? buildAssetUrl(channel.image_square)
        : undefined,
    });
    setActive("playlist");
  };

  const tabBtn = (key: TabKey) =>
    `flex items-center gap-2 flex-shrink-0 whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
      active === key
        ? "border-white text-white"
        : "border-transparent text-neutral-500 hover:text-neutral-300"
    }`;

  return (
    <div className="w-full">
      {/* Шапка табов: на мобильных — свайп по горизонтали */}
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

            {activeChannel && (
              <button
                onClick={() => setActive("playlist")}
                className={tabBtn("playlist")}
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
                {activeChannel.channelName}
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

      {active === "playlist" && activeChannel && (
        <PlaylistView activeChannel={activeChannel} />
      )}
    </div>
  );
}
