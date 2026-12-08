import { useState } from "react";
import type { Channel } from "../types/channel";
import ChannelCard from "./ChannelCard";

interface Props {
  channels: Channel[];
  site: string;
  onSelect: (channel: Channel, site: string) => void;
}

const COLLAPSED_LIMIT = 16;

export default function ChannelGrid({ channels, site, onSelect }: Props) {
  const [expanded, setExpanded] = useState(false);
  const total = channels.length;
  const visible = expanded ? channels : channels.slice(0, COLLAPSED_LIMIT);
  const canExpand = total > COLLAPSED_LIMIT;

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
        {visible.map((ch) => (
          <ChannelCard
            key={ch.id}
            channel={ch}
            site={site}
            onSelect={onSelect}
          />
        ))}
      </div>

      {canExpand && (
        <div className="mt-6 flex justify-center">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="px-6 py-2 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-sm text-neutral-200 transition-colors"
          >
            {expanded ? "Свернуть" : "Показать все"}
          </button>
        </div>
      )}
    </div>
  );
}
