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

const renderArtEmblem = (game: GameItem) => {
  const key = game.artKey;

  if (key === 'mines') {
    return (
      <div className="grid grid-cols-3 gap-1 p-1.5 rounded-lg bg-black/35 border border-cyan-300/35 shadow-[0_0_16px_rgba(34,211,238,0.35)]">
        {[true, false, true, false, true, false, true, false, true].map((isGem, i) => (
          <div
            key={i}
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded flex items-center justify-center text-[9px] ${
              isGem
                ? 'bg-cyan-400/25 border border-cyan-300/60 text-cyan-200'
                : 'bg-rose-500/25 border border-rose-400/50 text-rose-200'
            }`}
          >
            {isGem ? '💎' : '💣'}
          </div>
        ))}
      </div>
    );
  }

  if (key === 'plinko') {
    return (
      <svg viewBox="0 0 64 56" className="w-14 h-12 drop-shadow-[0_0_10px_rgba(192,132,252,0.7)]" aria-hidden="true">
        <circle cx="32" cy="9" r="4" fill="#FDE047" />
        <circle cx="24" cy="20" r="2.2" fill="#E9D5FF" />
        <circle cx="40" cy="20" r="2.2" fill="#E9D5FF" />
        <circle cx="17" cy="31" r="2.2" fill="#E9D5FF" />
        <circle cx="32" cy="31" r="2.2" fill="#E9D5FF" />
        <circle cx="47" cy="31" r="2.2" fill="#E9D5FF" />
        <rect x="6" y="42" width="11" height="8" rx="2" fill="#EF4444" />
        <rect x="20" y="42" width="11" height="8" rx="2" fill="#F59E0B" />
        <rect x="33" y="42" width="11" height="8" rx="2" fill="#22C55E" />
        <rect x="47" y="42" width="11" height="8" rx="2" fill="#EC4899" />
      </svg>
    );
  }

  if (key === 'chicken') {
    return (
      <div className="flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-amber-400/25 border border-amber-300/60 flex items-center justify-center text-2xl sm:text-3xl shadow-[0_0_16px_rgba(251,191,36,0.5)]">
          🐔
        </div>
        <div className="mt-1 flex gap-1">
          <span className="px-1 py-0.5 rounded bg-emerald-500/80 text-[8px] font-bold text-white">x2</span>
          <span className="px-1 py-0.5 rounded bg-orange-500/80 text-[8px] font-bold text-white">x5</span>
          <span className="px-1 py-0.5 rounded bg-amber-400/90 text-[8px] font-bold text-slate-950">x18</span>
        </div>
      </div>
    );
  }

  if (key === 'dice') {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white text-slate-900 font-black text-base flex items-center justify-center shadow-md rotate-[-8deg] border border-amber-300">
          ⚄
        </div>
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-amber-300 text-slate-950 font-black text-base flex items-center justify-center shadow-md rotate-[10deg] border border-white">
          ⚅
        </div>
      </div>
    );
  }

  if (key === 'tiger') {
    return (
      <div className="flex flex-col items-center">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-amber-300/35 to-red-600/40 border-2 border-amber-300/75 flex items-center justify-center text-3xl shadow-[0_0_18px_rgba(251,191,36,0.55)]">
          🐯
        </div>
      </div>
    );
  }

  if (key === 'mahjong') {
    return (
      <div className="flex items-center gap-1">
        <div className="w-7 h-10 sm:w-8 sm:h-11 rounded bg-gradient-to-b from-amber-50 to-amber-200 border-2 border-amber-400 text-emerald-700 font-bold text-lg flex items-center justify-center shadow-md">
          🀅
        </div>
        <div className="w-7 h-10 sm:w-8 sm:h-11 rounded bg-gradient-to-b from-amber-200 to-amber-400 border-2 border-yellow-100 text-red-700 font-bold text-lg flex items-center justify-center shadow-md">
          🀄
        </div>
      </div>
    );
  }

  if (key === 'aztec') {
    return (
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-amber-400/30 to-emerald-600/30 border-2 border-amber-300/75 flex items-center justify-center text-3xl shadow-[0_0_16px_rgba(245,158,11,0.5)]">
        🗿
      </div>
    );
  }

  if (key === 'candy') {
    return (
      <div className="flex items-center gap-1">
        <span className="text-2xl sm:text-3xl drop-shadow-[0_0_8px_rgba(244,114,182,0.8)]">🍭</span>
        <span className="text-xl sm:text-2xl drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]">🍬</span>
      </div>
    );
  }

  if (key === 'wanted') {
    return (
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-black/45 border-2 border-red-400/75 flex flex-col items-center justify-center shadow-[0_0_14px_rgba(239,68,68,0.5)]">
        <span className="text-xl sm:text-2xl leading-none">🤠</span>
        <span className="text-[8px] font-black tracking-widest text-amber-300 mt-0.5">VS</span>
      </div>
    );
  }

  if (key === 'color') {
    return (
      <div className="grid grid-cols-3 gap-1 p-1.5 rounded-xl bg-black/35 border border-white/25">
        <span className="w-3.5 h-3.5 rounded bg-yellow-400 shadow" />
        <span className="w-3.5 h-3.5 rounded bg-rose-500 shadow" />
        <span className="w-3.5 h-3.5 rounded bg-blue-500 shadow" />
        <span className="w-3.5 h-3.5 rounded bg-emerald-500 shadow" />
        <span className="w-3.5 h-3.5 rounded bg-white shadow" />
        <span className="w-3.5 h-3.5 rounded bg-pink-500 shadow" />
      </div>
    );
  }

  if (key === 'poker') {
    return (
      <div className="flex items-center -space-x-2">
        <div className="w-7 h-10 rounded bg-white border border-slate-300 text-slate-900 font-black text-xs flex flex-col items-center justify-center shadow -rotate-6">
          <span>A♠</span>
        </div>
        <div className="w-7 h-10 rounded bg-white border border-amber-400 text-rose-600 font-black text-xs flex flex-col items-center justify-center shadow rotate-6">
          <span>K♥</span>
        </div>
      </div>
    );
  }

  if (key === 'sports') {
    return (
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/15 border border-amber-300/60 flex items-center justify-center text-2xl sm:text-3xl shadow-[0_0_14px_rgba(168,85,247,0.5)]">
        🏆
      </div>
    );
  }

  if (key === 'fishing' || game.categories.includes('fishing')) {
    return (
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-cyan-400/20 border border-cyan-300/60 flex items-center justify-center text-2xl sm:text-3xl shadow-[0_0_16px_rgba(34,211,238,0.5)]">
        🦈
      </div>
    );
  }

  if (key === 'crash' || game.mode === 'crash') {
    return (
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-rose-500/25 border border-amber-300/60 flex items-center justify-center text-2xl sm:text-3xl shadow-[0_0_16px_rgba(244,63,94,0.5)]">
        🚀
      </div>
    );
  }

  if (game.mode === 'cricket') {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M15 4L20 9L10 19L5 14L15 4Z" />
        <circle cx="17.5" cy="18.5" r="2" fill="currentColor" />
      </svg>
    );
  }

  if (game.mode === 'wheel') {
    return (
      <svg viewBox="0 0 24 24" className="w-7 h-7 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="5" y="4" width="14" height="16" rx="2" />
      <path d="M12 9L14.5 12L12 15L9.5 12L12 9Z" fill="currentColor" />
    </svg>
  );
};

const CustomArtworkCard: React.FC<{ game: GameItem }> = ({ game }) => {
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden p-2 pb-7"
      style={{
        background: `radial-gradient(circle at 50% 28%, ${game.accentFrom} 0%, ${game.accentTo} 95%)`,
      }}
    >
      {/* Subtle geometric lighting mesh */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 25%, #ffffff 1.5px, transparent 1.5px)',
          backgroundSize: '14px 14px',
        }}
      />
      <div className="relative z-10 flex flex-col items-center justify-center">
        {renderArtEmblem(game)}
      </div>
    </div>
  );
};

export const GameGrid: React.FC<GameGridProps> = ({ games, language, onSelectGame }) => {
  if (games.length === 0) {
    return (
      <div className="py-12 text-center bg-[#0B1E21] rounded-2xl border border-emerald-400/18">
        <p className="text-emerald-100/75 font-medium text-sm">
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
          className="group relative flex flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 active:scale-[0.97] transition-transform duration-150"
        >
          <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-[0_4px_14px_rgba(0,0,0,0.42)] bg-[#0B1E21] border border-emerald-300/18 group-hover:border-amber-400/80 group-hover:shadow-[0_10px_26px_rgba(234,179,8,0.24)] transition-all duration-200">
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

            {/* Top-left badge */}
            {game.badgeText && (
              <span className="absolute top-1.5 left-1.5 z-10 px-1.5 py-[2px] rounded-md bg-[#061214]/80 backdrop-blur-xs border border-amber-300/45 text-[8px] font-display font-extrabold tracking-wider text-amber-200 uppercase shadow">
                {game.badgeText}
              </span>
            )}

            {/* Subtle top lighting sheen */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/12 via-transparent to-transparent pointer-events-none" />

            {/* Bottom contrast scrim & game title */}
            <div className="absolute inset-x-0 bottom-0 pt-6 pb-1.5 px-1.5 bg-gradient-to-t from-[#040D0E]/95 via-[#061416]/65 to-transparent flex flex-col items-center justify-end">
              <span className="font-display font-bold text-white text-[11px] sm:text-xs leading-tight text-center truncate w-full drop-shadow">
                {game.title}
              </span>
              <span className="text-[9px] text-amber-300/90 truncate w-full text-center hidden sm:block">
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
