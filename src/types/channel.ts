// channel.ts

export interface ChannelImages {
  default?: string;
  compact?: string;
  vertical?: string;
  square?: string;
}

export interface Channel {
  id: number;
  name: string;
  network_id: number;
  description: string;
  image_square: string | null;
}

export interface NetworkConfig {
  site: string;
  name: string;
  logo: string;
}
