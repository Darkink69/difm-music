// NetworkBlock.tsx
import type { NetworkConfig, Channel } from "../types/channel";
import { useChannels } from "../hooks/useChannels";
import ChannelGrid from "./ChannelGrid";

interface Props {
  network: NetworkConfig;
  onSelect: (channel: Channel, site: string) => void;
}

export default function NetworkBlock({ network, onSelect }: Props) {
  const { channels, loading, error } = useChannels(network.site);

  return (
    <section className="w-full px-6 py-10 border-b border-neutral-900 last:border-b-0">
      <div className="mb-6">
        <img
          src={network.logo}
          alt={network.name}
          className="h-10 md:h-12 w-auto object-contain"
        />
      </div>

      {loading && <div className="text-neutral-500 text-sm">Загрузка...</div>}
      {error && <div className="text-red-500 text-sm">Ошибка: {error}</div>}

      {!loading && !error && (
        <ChannelGrid
          channels={channels}
          site={network.site}
          onSelect={onSelect}
        />
      )}
    </section>
  );
}
