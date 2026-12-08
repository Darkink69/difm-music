import { useFavorites } from "../hooks/useFavorites";
import type { ActiveChannelInfo, Track } from "../types/track";
import { buildAudioUrl, buildImageUrl, formatDuration } from "../utils/format";
import { usePlayer } from "../player/PlayerContext";

interface Props {
  track: Track;
  queue: Track[];
  channel: ActiveChannelInfo;
}

export default function TrackRow({ track, queue, channel }: Props) {
  const { play } = usePlayer();
  const { isFavorite, toggle } = useFavorites();
  const favorite = isFavorite(track.id);

  const disabled = !track.audiofile;

  const handlePlay = () => {
    if (disabled) return;
    play(track, queue, channel);
  };

  const handleDownload = async () => {
    if (disabled) return;

    const href = buildAudioUrl(track.audiofile);
    if (!href) return;

    const fileName = `${track.titleExecutorFull} - ${track.titleTrack}.mp3`;

    try {
      // 1. Скачиваем файл как Blob
      const response = await fetch(href);
      if (!response.ok) throw new Error("Network response was not ok");

      const blob = await response.blob();

      // 2. Создаём временную ссылку того же домена
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = fileName;

      // 3. Триггерим скачивание и убираем за собой
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Download failed:", err);
      // Опционально: показать пользователю сообщение об ошибке
    }
  };

  return (
    <div
      className={`flex items-center gap-4 py-3 border-b border-neutral-900 group ${
        disabled ? "opacity-40 grayscale select-none" : ""
      }`}
    >
      {/* обложка + Play */}
      <button
        onClick={handlePlay}
        disabled={disabled}
        className="relative w-16 h-16 rounded-md overflow-hidden shrink-0 bg-neutral-900 disabled:cursor-not-allowed"
      >
        <img
          src={buildImageUrl(track.coverOriginal)}
          alt={track.titleTrack}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        {!disabled && (
          <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <polygon points="8,5 19,12 8,19" />
            </svg>
          </span>
        )}
      </button>

      {/* название / исполнитель */}
      <div className="min-w-0 flex-1">
        <div className="text-white font-semibold truncate">
          {track.titleTrack}
        </div>
        <div className="text-neutral-400 text-sm font-thin truncate">
          {track.titleExecutorFull}
        </div>
      </div>

      {/* правая панель */}
      <div className="flex items-center gap-3 text-neutral-400">
        <span className="text-sm tabular-nums">
          {formatDuration(track.duration)}
        </span>

        <button
          onClick={handleDownload}
          disabled={disabled}
          className="relative hover:text-white transition-colors p-1 group/dl disabled:pointer-events-none"
          aria-label="Скачать"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span className="pointer-events-none absolute bottom-full mb-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-neutral-800 px-2 py-1 text-xs text-white opacity-0 group-hover/dl:opacity-100 transition-opacity">
            Скачать
          </span>
        </button>

        <button
          onClick={() => toggle(track)}
          className={`relative p-1 transition-colors group/fav ${
            favorite ? "text-pink-500" : "hover:text-white"
          }`}
          aria-label="Избранное"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill={favorite ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 21s-7-4.35-9.5-8.5C.5 9 2.5 5 6.5 5c2 0 3.5 1.2 4.5 2.5C12 6.2 13.5 5 15.5 5c4 0 6 4 4 7.5C19 16.65 12 21 12 21z" />
          </svg>
          <span className="pointer-events-none absolute bottom-full mb-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-neutral-800 px-2 py-1 text-xs text-white opacity-0 group-hover/fav:opacity-100 transition-opacity">
            {favorite ? "Убрать из избранного" : "В избранное"}
          </span>
        </button>
      </div>
    </div>
  );
}
