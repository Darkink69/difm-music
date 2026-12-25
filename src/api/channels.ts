// channels.ts
import type { Channel } from "../types/channel";

export async function fetchChannels(site: string): Promise<Channel[]> {
  const res = await fetch(
    `https://api.audioaddict.com/v1/${site}/channels.json`,
  );
  if (!res.ok) throw new Error(`Failed to load channels for ${site}`);
  const data = await res.json();

  return (data as any[])
    .map((c) => ({
      id: c.id,
      name: c.name,
      network_id: c.network_id,
      description: c.description ?? "",
      image_square: c?.images?.square ?? null,
    }))
    .filter((c) => c.image_square);
}

/**
 * Из шаблона вида:
 *   //cdn-images.audioaddict.com/.../xxx.png{?size,height,width,quality,pad}
 * получаем:
 *   https://cdn-images.audioaddict.com/.../xxx.png?size=280x280&quality=75
 */
export function buildAssetUrl(template: string): string {
  // отрезаем шаблон параметров {?size,height,width,quality,pad}
  const base = template.replace(/\{\?[^}]*\}$/, "");
  const absolute = base.startsWith("//") ? `https:${base}` : base;
  return `${absolute}?size=280x280&quality=75`;
}
