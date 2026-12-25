// PlaylistView.tsx

import { useMemo, useState } from "react";
import { useChannelTracks } from "../hooks/useChannelTracks";
import type { ActiveChannelInfo } from "../types/track";
import TrackRow from "./TrackRow";

interface Props {
  activeChannel: ActiveChannelInfo | null;
}

const PAGE_SIZE = 50;

export default function PlaylistView({ activeChannel }: Props) {
  const { tracks, loading, error } = useChannelTracks(
    activeChannel?.site ?? "",
    activeChannel?.channelId ?? null,
  );
  const [visible, setVisible] = useState(PAGE_SIZE);

  const shown = useMemo(() => tracks.slice(0, visible), [tracks, visible]);

  if (!activeChannel) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-10 flex items-center justify-center">
        <p className="text-neutral-500 text-sm">Плейлист не открыт</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center gap-4 mb-6">
        {activeChannel.imageUrl && (
          <img
            src={activeChannel.imageUrl}
            alt={activeChannel.channelName}
            className="w-20 h-20 rounded-lg object-cover shrink-0"
          />
        )}
        <h2 className="text-3xl font-bold">{activeChannel.channelName}</h2>
      </div>

      {loading && <div className="text-neutral-500 text-sm">Загрузка...</div>}
      {error && <div className="text-red-500 text-sm">Ошибка: {error}</div>}

      {!loading && !error && (
        <>
          <div>
            {shown.map((t) => (
              <TrackRow
                key={t.id}
                track={t}
                queue={tracks}
                channel={activeChannel}
              />
            ))}
          </div>

          {visible < tracks.length && (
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
