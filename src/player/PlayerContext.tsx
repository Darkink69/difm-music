// PlayerContext.tsx

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import H5AudioPlayer, { RHAP_UI } from "react-h5-audio-player";
import "react-h5-audio-player/lib/styles.css";
import type { ActiveChannelInfo, Track } from "../types/track";
import { buildAudioUrl, buildImageUrl } from "../utils/format";
import { useFavorites } from "../hooks/useFavorites";

interface PlayerCtx {
  queue: Track[];
  currentIndex: number;
  currentTrack: Track | null;
  currentChannel: ActiveChannelInfo | null;
  isPlaying: boolean;
  play: (track: Track, queue: Track[], channel: ActiveChannelInfo) => void;
  next: () => void;
  prev: () => void;
  togglePlay: () => void;
}

const Ctx = createContext<PlayerCtx | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<Track[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [currentChannel, setCurrentChannel] =
    useState<ActiveChannelInfo | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const playerRef = useRef<H5AudioPlayer>(null);
  const { favorites } = useFavorites();
  const initializedRef = useRef(false);
  const baseFaviconRef = useRef<string | null>(null);

  useEffect(() => {
    if (initializedRef.current) return;
    if (favorites.length === 0) return;
    if (queue.length > 0) return;

    initializedRef.current = true;
    // const last = favorites[favorites.length - 1];

    setQueue(favorites);
    setCurrentIndex(favorites.length - 1);
    setCurrentChannel({
      site: "favorites",
      channelId: 0,
      channelName: "Избранное",
    });
  }, [favorites, queue.length]);

  const currentTrack =
    currentIndex >= 0 && currentIndex < queue.length
      ? queue[currentIndex]
      : null;

  const play = useCallback(
    (track: Track, list: Track[], channel: ActiveChannelInfo) => {
      const idx = list.findIndex((t) => t.id === track.id);
      setQueue(list);
      setCurrentIndex(idx >= 0 ? idx : 0);
      setCurrentChannel(channel);
      setTimeout(() => {
        playerRef.current?.audio.current?.play().catch(() => {});
      }, 0);
    },
    [],
  );

  const next = useCallback(() => {
    let i = currentIndex;
    while (i + 1 < queue.length) {
      i += 1;
      if (queue[i].audiofile) break;
      if (i === queue.length - 1) {
        setCurrentIndex(i);
        return;
      }
    }
    if (i !== currentIndex) {
      setCurrentIndex(i);
      setTimeout(() => {
        playerRef.current?.audio.current?.play().catch(() => {});
      }, 0);
    }
  }, [currentIndex, queue]);

  const prev = useCallback(() => {
    let i = currentIndex;
    while (i - 1 >= 0) {
      i -= 1;
      if (queue[i].audiofile) break;
      if (i === 0) {
        setCurrentIndex(i);
        return;
      }
    }
    if (i !== currentIndex) {
      setCurrentIndex(i);
      setTimeout(() => {
        playerRef.current?.audio.current?.play().catch(() => {});
      }, 0);
    }
  }, [currentIndex, queue]);

  const togglePlay = useCallback(() => {
    const audio = playerRef.current?.audio.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }, []);

  useEffect(() => {
    if (currentTrack) {
      document.title = `${currentTrack.titleExecutorFull} - ${currentTrack.titleTrack}`;
    } else {
      document.title = "difm music";
    }
  }, [currentTrack]);

  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
    baseFaviconRef.current = link?.href ?? null;
  }, []);

  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }

    if (currentTrack) {
      link.href = buildImageUrl(currentTrack.coverOriginal);
    } else if (baseFaviconRef.current) {
      link.href = baseFaviconRef.current;
    }
  }, [currentTrack]);

  useEffect(() => {
    if (!pipWindow) return;
    const onPageHide = () => setPipWindow(null);
    pipWindow.addEventListener("pagehide", onPageHide);
    return () => pipWindow.removeEventListener("pagehide", onPageHide);
  }, [pipWindow]);

  const value = useMemo<PlayerCtx>(
    () => ({
      queue,
      currentIndex,
      currentTrack,
      currentChannel,
      isPlaying,
      play,
      next,
      prev,
      togglePlay,
    }),
    [
      queue,
      currentIndex,
      currentTrack,
      currentChannel,
      isPlaying,
      play,
      next,
      prev,
      togglePlay,
    ],
  );

  const openPip = async () => {
    if (!("documentPictureInPicture" in window)) {
      alert("Document Picture-in-Picture не поддерживается в этом браузере");
      return;
    }
    if (pipWindow) {
      pipWindow.close();
      setPipWindow(null);
      return;
    }
    const win: Window = await (
      window as any
    ).documentPictureInPicture.requestWindow({
      width: 300,
      height: 300,
    });

    // Базовый ресет PiP-документа + шрифт
    win.document.documentElement.style.height = "100%";
    win.document.body.style.margin = "0";
    win.document.body.style.padding = "0";
    win.document.body.style.height = "100%";
    win.document.body.style.overflow = "hidden";
    win.document.body.style.background = "#000";
    win.document.body.style.color = "#fff";
    win.document.body.style.fontFamily = "system-ui, -apple-system, sans-serif";

    setPipWindow(win);
  };

  return (
    <Ctx.Provider value={value}>
      {children}
      <PlayerBar
        playerRef={playerRef}
        onOpenPip={openPip}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      {pipWindow &&
        createPortal(
          <MiniPlayer
            track={currentTrack}
            isPlaying={isPlaying}
            onPrev={prev}
            onNext={next}
            onTogglePlay={togglePlay}
          />,
          pipWindow.document.body,
        )}
    </Ctx.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}

/* ---------- SVG-кнопка мини-плеера ---------- */
function MiniPlayerButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Открыть мини-плеер"
      className="relative hidden md:flex items-center justify-center w-8 h-8 text-neutral-400 hover:text-white transition-colors group/mini ml-3"
    >
      <svg viewBox="0 0 16 16" fill="currentColor" width="18" height="18">
        <path d="M16 2.45c0-.8-.65-1.45-1.45-1.45H1.45C.65 1 0 1.65 0 2.45v11.1C0 14.35.65 15 1.45 15h5.557v-1.5H1.5v-11h13V7H16z" />
        <path d="M15.25 9.007a.75.75 0 0 1 .75.75v4.493a.75.75 0 0 1-.75.75H9.325a.75.75 0 0 1-.75-.75V9.757a.75.75 0 0 1 .75-.75z" />
      </svg>
      <span className="pointer-events-none absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-neutral-800 px-2 py-1 text-xs text-white opacity-0 group-hover/mini:opacity-100 transition-opacity z-10">
        Открыть мини-плеер
      </span>
    </button>
  );
}

/* ---------- Панель плеера ---------- */
interface PlayerBarProps {
  playerRef: RefObject<H5AudioPlayer | null>;
  onOpenPip: () => void;
  onPlay: () => void;
  onPause: () => void;
}

interface PlayerBarProps {
  playerRef: RefObject<H5AudioPlayer | null>;
  onOpenPip: () => void;
  onPlay: () => void;
  onPause: () => void;
}

function PlayerBar({ playerRef, onOpenPip, onPlay, onPause }: PlayerBarProps) {
  const { currentTrack, currentChannel, next, prev } = usePlayer();
  const [progress, setProgress] = useState(0); // 0..1

  // Обновляем прогресс для мобильной полосы
  useEffect(() => {
    const audio = playerRef.current?.audio.current;
    if (!audio) return;
    const onTime = () => {
      if (!audio.duration || !isFinite(audio.duration)) return;
      setProgress(audio.currentTime / audio.duration);
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onTime);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onTime);
    };
  }, [playerRef, currentTrack]);

  const handleSeekMobile = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = playerRef.current?.audio.current;
    if (!audio || !audio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audio.currentTime = ratio * audio.duration;
    setProgress(ratio);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-neutral-950 border-t border-neutral-800">
      <div className="relative w-full px-3 md:px-6 py-2 md:py-3 flex items-center gap-2 md:gap-4 overflow-hidden player-bar">
        {/* Мобильная полоса прогресса — сверху, без отступов */}
        <div className="mobile-progress" onClick={handleSeekMobile}>
          <div
            className="mobile-progress-filled"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        {/* обложка — увеличили на мобильных (32 → 40) */}
        <div className="w-10 h-10 md:w-16 md:h-16 rounded-md overflow-hidden bg-neutral-900 shrink-0">
          {currentTrack && (
            <img
              src={buildImageUrl(currentTrack.coverOriginal)}
              alt={currentTrack.titleTrack}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        {/* инфо */}
        <div className="min-w-0 shrink w-40 sm:w-32 md:w-64">
          <div className="text-xs md:text-sm font-semibold text-white truncate">
            {currentTrack?.titleTrack ?? "---"}
          </div>
          <div className="text-[10px] md:text-xs text-neutral-400 truncate">
            {currentTrack?.titleExecutorFull ??
              (currentChannel ? currentChannel.channelName : "---")}
          </div>
        </div>

        {/* плеер */}
        <div className="flex-1 min-w-0 player-bar overflow-hidden">
          <H5AudioPlayer
            ref={playerRef}
            src={currentTrack ? buildAudioUrl(currentTrack.audiofile) : ""}
            autoPlayAfterSrcChange
            onPlay={onPlay}
            onPause={onPause}
            onEnded={next}
            showSkipControls
            showJumpControls={false}
            onClickNext={next}
            onClickPrevious={prev}
            customProgressBarSection={[]}
            customControlsSection={[
              RHAP_UI.MAIN_CONTROLS,
              RHAP_UI.PROGRESS_BAR,
              RHAP_UI.VOLUME,
              <MiniPlayerButton key="mini" onClick={onOpenPip} />,
            ]}
            customVolumeControls={[]}
            customAdditionalControls={[]}
            layout="horizontal"
            style={{
              background: "transparent",
              boxShadow: "none",
              width: "100%",
            }}
          />
        </div>
      </div>
    </div>
  );
}

/* ---------- Мини-плеер внутри PiP (только inline-стили) ---------- */
interface MiniPlayerProps {
  track: Track | null;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
}

function MiniPlayer({
  track,
  isPlaying,
  onPrev,
  onNext,
  onTogglePlay,
}: MiniPlayerProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#111",
        backgroundImage: track
          ? `url(${buildImageUrl(track.coverOriginal)})`
          : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.5)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.2s ease",
        }}
      >
        <button onClick={onPrev} aria-label="Назад" style={btnStyle(80)}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="#fff">
            <polygon points="19,5 9,12 19,19" />
            <rect x="5" y="5" width="3" height="14" />
          </svg>
        </button>

        <button
          onClick={onTogglePlay}
          aria-label={isPlaying ? "Pause" : "Play"}
          style={btnStyle(104)}
        >
          {isPlaying ? (
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#fff">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          ) : (
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#fff">
              <polygon points="6,4 20,12 6,20" />
            </svg>
          )}
        </button>

        <button onClick={onNext} aria-label="Вперёд" style={btnStyle(80)}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="#fff">
            <polygon points="5,5 15,12 5,19" />
            <rect x="16" y="5" width="3" height="14" />
          </svg>
        </button>
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: 12,
          background:
            "linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0))",
          color: "#fff",
        }}
      >
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {track?.titleTrack ?? "---"}
        </div>
        <div
          style={{
            fontSize: 12,
            color: "#d4d4d4",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {track?.titleExecutorFull ?? "---"}
        </div>
      </div>
    </div>
  );
}

function btnStyle(size: number): React.CSSProperties {
  return {
    width: size,
    height: size,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.2)",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#fff",
    cursor: "pointer",
    backdropFilter: "blur(6px)",
    WebkitBackdropFilter: "blur(6px)",
    padding: 0,
  };
}
