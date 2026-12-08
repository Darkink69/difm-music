import { useFavorites } from "../hooks/useFavorites";
import TrackRow from "./TrackRow";

export default function FavoritesView() {
  const { favorites } = useFavorites();

  if (favorites.length === 0) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-10 flex items-center justify-center">
        <p className="text-neutral-500 text-sm">Пока здесь ничего нет</p>
      </div>
    );
  }

  const channel = { site: "favorites", channelId: 0, channelName: "Избранное" };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-8 overflow-hidden">
      <h2 className="text-3xl font-bold mb-6">Избранное</h2>
      <div className="w-full overflow-hidden">
        {favorites.map((t) => (
          <TrackRow key={t.id} track={t} queue={favorites} channel={channel} />
        ))}
      </div>
    </div>
  );
}
