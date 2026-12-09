interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="w-full flex items-center justify-between px-6 py-4 border-b border-neutral-800">
      <img src="/difm_music.png" alt="DI.FM Music" className="h-20" />
      <button
        aria-label="Меню"
        onClick={onMenuClick}
        className="text-white hover:text-neutral-300 transition-colors p-2"
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>
    </header>
  );
}
