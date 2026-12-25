// track.ts
export interface Track {
  id: number;
  titleExecutorFull: string;
  titleTrack: string;
  coverOriginal: string;
  audiofile: string;
  duration: number;
  albumTitle?: string;
  year?: string;
}

export interface ActiveChannelInfo {
  site: string;
  channelId: number;
  channelName: string;
  imageUrl?: string;
}
