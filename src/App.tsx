import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import Tabs from "./components/Tabs";
import { PlayerProvider } from "./player/PlayerContext";

export default function App() {
  return (
    <PlayerProvider>
      <div className="min-h-screen w-full bg-black text-white flex flex-col pb-28">
        <Header />
        <SearchBar />
        <main className="w-full flex-1">
          <Tabs />
        </main>
      </div>
    </PlayerProvider>
  );
}
