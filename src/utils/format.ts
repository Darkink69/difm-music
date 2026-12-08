export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const AUDIO_BASE = "https://cdnec3.101.ru/vardata/modules/musicdb/files";
const COVER_BASE = "https://cdnec5.101.ru/proxy/vardata/modules/musicdb/files";

export function buildAudioUrl(audiofile: string): string {
  if (!audiofile) return "";
  if (/^https?:\/\//.test(audiofile)) return audiofile;
  return `${AUDIO_BASE}${audiofile.startsWith("/") ? "" : "/"}${audiofile}`;
}

export function buildImageUrl(path: string): string {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  // протокол-относительные (//cdn-images...) — оставляем как https
  if (path.startsWith("//")) return `https:${path}`;
  // относительные /201803/11/... — добавляем базу
  if (path.startsWith("/")) return `${COVER_BASE}${path}`;
  return `${COVER_BASE}/${path}`;
}
