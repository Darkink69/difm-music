import { useState } from "react";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import Tabs from "./components/Tabs";
import MenuOverlay from "./components/MenuOverlay";
import { PlayerProvider } from "./player/PlayerContext";
import { SearchProvider } from "./search/SearchContext";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <SearchProvider>
      <PlayerProvider>
        <div className="min-h-screen w-full bg-black text-white flex flex-col pb-28">
          <Header onMenuClick={() => setMenuOpen(true)} />
          <SearchBar />
          <main className="w-full flex-1">
            <Tabs />
          </main>
        </div>
        <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
      </PlayerProvider>
    </SearchProvider>
  );
}
