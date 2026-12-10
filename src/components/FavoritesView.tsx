import { useFavorites } from "../hooks/useFavorites";
import { buildAudioUrl } from "../utils/format";
import TrackRow from "./TrackRow";

function downloadM3U8(tracks: ReturnType<typeof useFavorites>["favorites"]) {
  const lines: string[] = ["#EXTM3U"];
  for (const t of tracks) {
    if (!t.audiofile) continue;
    const title = `${t.titleExecutorFull} - ${t.titleTrack}`.replace(
      /\n/g,
      " ",
    );
    lines.push(`#EXTINF:${t.duration},${title}`);
    lines.push(buildAudioUrl(t.audiofile));
  }
  const content = lines.join("\n");
  const blob = new Blob([content], { type: "application/vnd.apple.mpegurl" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "favorites.m3u8";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function FavoritesView() {
  const { favorites } = useFavorites();

  if (favorites.length === 0) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-10 flex items-center justify-center">
        <p className="text-neutral-500 text-sm">Пока здесь ничего нет</p>
      </div>
    );
  }

  const channel = { site: "favorites", channelId: 0, channelName: "Избранное" };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-8 overflow-hidden">
      <h2 className="text-3xl font-bold mb-6">Избранное</h2>

      <div className="w-full overflow-hidden">
        {favorites.map((t) => (
          <TrackRow key={t.id} track={t} queue={favorites} channel={channel} />
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <button
          onClick={() => downloadM3U8(favorites)}
          className="px-6 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-sm text-neutral-200 transition-colors"
        >
          Скачать m3u8
        </button>
      </div>
    </div>
  );
}
