export default function SearchBar() {
  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-4">
      <div className="w-full flex items-center bg-neutral-900 rounded-full px-5 py-3 border border-neutral-800 focus-within:border-neutral-600 transition-colors">
        <input
          type="text"
          placeholder="Найти трек или исполнителя"
          className="flex-1 bg-transparent outline-none text-white placeholder-neutral-500 text-sm"
        />
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="text-neutral-400"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </div>
    </div>
  );
}
