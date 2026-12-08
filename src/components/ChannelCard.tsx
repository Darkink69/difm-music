import { buildAssetUrl } from "../api/channels";
import type { Channel } from "../types/channel";

interface Props {
  channel: Channel;
  site: string;
  onSelect: (channel: Channel, site: string) => void;
}

export default function ChannelCard({ channel, site, onSelect }: Props) {
  if (!channel.image_square) return null;

  return (
    <button
      onClick={() => onSelect(channel, site)}
      className="group relative aspect-square overflow-hidden rounded-lg bg-neutral-900 w-full"
      title={channel.name}
    >
      <img
        src={buildAssetUrl(channel.image_square)}
        alt={channel.name}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-110 group-hover:shadow-2xl group-hover:shadow-black/70"
      />
    </button>
  );
}
