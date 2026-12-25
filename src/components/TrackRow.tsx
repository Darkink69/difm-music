// TrackRow.tsx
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
  const { play, currentTrack, isPlaying, togglePlay } = usePlayer();
  const { isFavorite, toggle } = useFavorites();
  const favorite = isFavorite(track.id);

  const disabled = !track.audiofile;
  const isCurrent = currentTrack?.id === track.id;

  const handlePlay = () => {
    if (disabled) return;
    play(track, queue, channel);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    if (!isCurrent) {
      play(track, queue, channel);
      return;
    }
    togglePlay();
  };

  const handleDownload = async () => {
    if (disabled) return;
    const href = buildAudioUrl(track.audiofile);
    if (!href) return;
    const fileName = `${track.titleExecutorFull} - ${track.titleTrack}.mp3`;
    try {
      const response = await fetch(href);
      if (!response.ok) throw new Error("Network response was not ok");
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Download failed:", err);
    }
  };

  return (
    <div
      className={`w-full flex items-center gap-4 py-3 border-b border-neutral-900 group overflow-hidden ${
        disabled ? "opacity-40 grayscale select-none" : ""
      }`}
    >
      {/* обложка + Play / эквалайзер */}
      <button
        onClick={isCurrent ? handleToggle : handlePlay}
        disabled={disabled}
        className="relative w-16 h-16 rounded-md overflow-hidden shrink-0 bg-neutral-900 disabled:cursor-not-allowed"
      >
        <img
          src={buildImageUrl(track.coverOriginal)}
          alt={track.titleTrack}
          loading="lazy"
          className="w-full h-full object-cover"
        />

        {/* Если этот трек играет — показываем анимацию/паузу постоянно */}
        {isCurrent && isPlaying && !disabled ? (
          // трек играет — постоянная анимация, hover → pause
          <span className="absolute inset-0 bg-black/70 flex items-center justify-center group/eq">
            <span className="group-hover/eq:hidden">
              <EqualizerIcon />
            </span>
            <span className="hidden group-hover/eq:flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            </span>
          </span>
        ) : (
          !disabled && (
            // трек не играет (в т.ч. текущий на паузе) — play только по hover
            <span className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="white">
                <polygon points="8,5 19,12 8,19" />
              </svg>
            </span>
          )
        )}
      </button>

      {/* название / исполнитель */}
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="text-white font-semibold truncate">
          {track.titleTrack}
        </div>
        <div className="text-neutral-400 text-sm font-thin truncate">
          {track.titleExecutorFull}
        </div>
      </div>

      {/* альбом и год — только на ≥1025px */}
      <div className="hidden lg:flex items-center gap-6 shrink-0 text-neutral-400">
        <div
          className="w-40 truncate text-sm"
          title={track.albumTitle || undefined}
        >
          {track.albumTitle ?? ""}
        </div>
        <div className="w-16 text-sm tabular-nums">{track.year ?? ""}</div>
      </div>

      {/* правая панель */}
      <div className="flex items-center gap-3 text-neutral-400 shrink-0">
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

/** Анимированный эквалайзер из SVG (столбики пульсируют по высоте) */
function EqualizerIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="3.9" y="0" width="2" height="14" fill="#26A69A">
        <animate
          attributeName="height"
          values="14;6;14;10;14"
          dur="1.1s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="y"
          values="0;4;0;2;0"
          dur="1.1s"
          repeatCount="indefinite"
        />
      </rect>
      <rect x="-0.1" y="4" width="2" height="10" fill="#26A69A">
        <animate
          attributeName="height"
          values="10;14;5;12;10"
          dur="1.3s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="y"
          values="4;0;9;2;4"
          dur="1.3s"
          repeatCount="indefinite"
        />
      </rect>
      <rect x="12" y="7" width="2" height="7" fill="#26A69A">
        <animate
          attributeName="height"
          values="7;14;3;10;7"
          dur="0.9s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="y"
          values="7;0;11;4;7"
          dur="0.9s"
          repeatCount="indefinite"
        />
      </rect>
      <rect x="8" y="10" width="2" height="4" fill="#26A69A">
        <animate
          attributeName="height"
          values="4;12;2;8;4"
          dur="1.2s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="y"
          values="10;2;12;6;10"
          dur="1.2s"
          repeatCount="indefinite"
        />
      </rect>
    </svg>
  );
}
