interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
}

const OTHER_PROJECTS = [
  {
    img: "/quiz.jpg",
    title:
      "Сложный музыкальный квиз. Угадай композицию по случайному фрагменту, обложке, исполнителю",
    url: "https://hard-quiz.vercel.app/",
  },
  // {
  //   img: "/difm.jpg",
  //   title: "Интернет-радио DI.FM",
  //   url: "https://my-difm.netlify.app/",
  // },
];

const DONATE_URL = "https://pay.cloudtips.ru/p/2fa6b923";

function openExternal(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

export default function MenuOverlay({ open, onClose }: MenuOverlayProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-100 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="min-h-full w-full flex flex-col items-center px-6 py-16"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Закрыть */}
        <button
          onClick={onClose}
          aria-label="Закрыть меню"
          className="absolute top-5 right-6 text-white/80 hover:text-white transition-colors"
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
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>

        {/* Основные кнопки */}
        {/* <div className="flex flex-col items-center gap-4 mt-10">
          <button
            onClick={() => {

            }}
            className="px-8 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-white text-base font-medium transition-colors min-w-55"
          >
            Настройки
          </button>
          <button
            onClick={() => {

            }}
            className="px-8 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-white text-base font-medium transition-colors min-w-55"
          >
            Подробнее
          </button>
        </div> */}

        {/* Другие проекты */}
        <div className="w-full max-w-3xl mt-14">
          <h3 className="text-neutral-400 text-sm font-medium mb-4 text-center">
            Другие проекты
          </h3>
          <div className="flex flex-col md:flex-row gap-6 items-stretch justify-center">
            {OTHER_PROJECTS.map((p) => (
              <button
                key={p.url}
                onClick={() => openExternal(p.url)}
                className="group flex flex-col items-center text-center focus:outline-none"
              >
                <img
                  src={p.img}
                  alt={p.title}
                  className="w-full md:w-56 rounded-lg object-cover transition-transform duration-200 group-hover:scale-[1.03] group-hover:shadow-2xl group-hover:shadow-black/60"
                />
                <span className="mt-3 text-white text-sm group-hover:text-neutral-300 transition-colors">
                  {p.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Донат */}
        <div className="mt-auto pt-14 pb-4">
          <button
            onClick={() => openExternal(DONATE_URL)}
            className="px-8 py-3 rounded-full bg-[#26a69a] hover:bg-[#22958a] text-white text-base font-semibold transition-colors"
          >
            Сделать донат
          </button>
        </div>
      </div>
    </div>
  );
}
