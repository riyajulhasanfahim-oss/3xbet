import React from 'react';
import { GameItem, Language } from '../types/jaya9';

interface GameGridProps {
  games: GameItem[];
  language: Language;
  onSelectGame: (game: GameItem) => void;
}

const HotBadge: React.FC = () => (
  <div
    className="absolute -top-1 -right-1 z-20 flex flex-col items-center pointer-events-none select-none"
    aria-label="Hot"
  >
    <svg viewBox="0 0 28 24" className="w-7 h-6 drop-shadow-sm" aria-hidden="true">
      <path
        d="M14 1C14 1 20 5.5 20 11C20 14.5 17.5 17 14 17C10.5 17 8 14.5 8 11C8 8 10.5 5 12.2 3.4L14 1Z"
        fill="#FF6B00"
      />
      <path
        d="M14 6C14 6 17 8.5 17 11.5C17 13.5 15.6 15 14 15C12.4 15 11 13.5 11 11.5C11 9.8 12.5 8 14 6Z"
        fill="#FFD600"
      />
    </svg>
    <span className="-mt-2.5 px-1.5 py-[1px] rounded bg-[#DC2626] text-white font-display font-extrabold text-[8px] tracking-wider leading-none shadow">
      HOT
    </span>
  </div>
);

const CustomArtworkCard: React.FC<{ game: GameItem }> = ({ game }) => {
  // High-contrast bespoke SVG/CSS illustrated artwork for games without photo files
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden p-2"
      style={{
        background: `linear-gradient(145deg, ${game.accentFrom} 0%, ${game.accentTo} 100%)`,
      }}
    >
      {/* Subtle geometric pattern */}
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 25%, #ffffff 1.5px, transparent 1.5px)',
          backgroundSize: '14px 14px',
        }}
      />
      {game.badgeText && (
        <span className="relative z-10 text-[9px] font-display font-bold tracking-widest uppercase text-amber-200/90 mb-1">
          {game.badgeText}
        </span>
      )}
      <div className="relative z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/15 border border-white/25 flex items-center justify-center mb-1">
        {game.categories.includes('fishing') ? (
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 13C6.5 8.5 11.5 7.5 15.5 10C17 11 18 12.5 18.5 13.5C15.5 16 10 17.5 4 13Z" />
            <path d="M18.5 13.5L21.5 10.5V16.5L18.5 13.5Z" fill="currentColor" />
            <circle cx="8" cy="12" r="1" fill="currentColor" />
          </svg>
        ) : game.mode === 'cricket' ? (
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 4L20 9L10 19L5 14L15 4Z" />
            <circle cx="17.5" cy="18.5" r="2" fill="currentColor" />
          </svg>
        ) : game.mode === 'crash' ? (
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 17L9 11L13 15L21 5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 5H21V10" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : game.mode === 'wheel' ? (
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="5" y="4" width="14" height="16" rx="2" />
            <path d="M12 9L14.5 12L12 15L9.5 12L12 9Z" fill="currentColor" />
          </svg>
        )}
      </div>
    </div>
  );
};

export const GameGrid: React.FC<GameGridProps> = ({ games, language, onSelectGame }) => {
  if (games.length === 0) {
    return (
      <div className="py-12 text-center bg-white rounded-xl border border-slate-200/80">
        <p className="text-slate-600 font-medium text-sm">
          {language === 'bn'
            ? 'এই বিভাগে কোনো গেম পাওয়া যায়নি।'
            : 'No games found matching your filter.'}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-2.5 sm:gap-4">
      {games.map((game) => (
        <button
          key={game.id}
          type="button"
          onClick={() => onSelectGame(game)}
          className="group relative flex flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ED6E0A] active:scale-[0.97] transition-transform duration-150"
        >
          <div className="relative w-full aspect-square rounded-xl overflow-hidden shadow-md bg-slate-900 border border-amber-400/25 group-hover:border-amber-400/85 group-hover:shadow-[0_0_20px_rgba(237,110,10,0.45)] transition-all duration-200">
            {game.image ? (
              <img
                src={game.image}
                alt={game.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
            ) : (
              <CustomArtworkCard game={game} />
            )}

            {/* Subtle top lighting sheen */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-transparent pointer-events-none" />

            {/* Bottom contrast scrim & game title */}
            <div className="absolute inset-x-0 bottom-0 pt-6 pb-1.5 px-1.5 bg-gradient-to-t from-black/92 via-black/55 to-transparent flex flex-col items-center justify-end">
              <span className="font-display font-bold text-white text-[11px] sm:text-xs leading-tight text-center truncate w-full drop-shadow">
                {game.title}
              </span>
              <span className="text-[9px] text-amber-300/95 truncate w-full text-center hidden sm:block">
                {game.provider}
              </span>
            </div>
          </div>

          {game.isHot && <HotBadge />}
        </button>
      ))}
    </div>
  );
};
