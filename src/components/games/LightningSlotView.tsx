import React, { useState } from 'react';
import { Wallet, X, Zap } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';

interface LightningSlotViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit: () => void;
  onClose: () => void;
}

const GEM_POOL = [
  { id: 'crown', glyph: '👑', glow: 'from-amber-400 to-yellow-600', value: 4.5 },
  { id: 'ruby', glyph: '♦', glow: 'from-rose-500 to-red-700', value: 3 },
  { id: 'sapphire', glyph: '💎', glow: 'from-cyan-400 to-blue-600', value: 2.5 },
  { id: 'emerald', glyph: '✦', glow: 'from-emerald-400 to-green-700', value: 2 },
  { id: 'bolt', glyph: '⚡', glow: 'from-violet-400 to-purple-700', value: 5 },
  { id: 'star', glyph: '★', glow: 'from-fuchsia-400 to-pink-600', value: 1.5 },
];

export const LightningSlotView: React.FC<LightningSlotViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  const [bet, setBet] = useState(20);
  const [grid, setGrid] = useState(() =>
    Array.from({ length: 15 }, (_, i) => GEM_POOL[i % GEM_POOL.length])
  );
  const [orbMult, setOrbMult] = useState<number>(1);
  const [spinning, setSpinning] = useState(false);
  const [lastWin, setLastWin] = useState(0);
  const [winningId, setWinningId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const spinLightning = () => {
    if (spinning) return;
    if (balance < bet) {
      setStatusMsg(language === 'bn' ? 'ব্যালেন্স কম! ডিপোজিট করুন' : 'Low balance! Please deposit');
      return;
    }

    onUpdateBalance(-bet);
    setSpinning(true);
    setWinningId(null);
    setLastWin(0);
    setStatusMsg('');

    window.setTimeout(() => {
      const nextGrid = Array.from(
        { length: 15 },
        () => GEM_POOL[Math.floor(Math.random() * GEM_POOL.length)]
      );
      setGrid(nextGrid);
      setSpinning(false);

      // Count cluster frequencies (Gates of Olympus style cluster pays)
      const counts: Record<string, number> = {};
      nextGrid.forEach((g) => {
        counts[g.id] = (counts[g.id] || 0) + 1;
      });

      const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      const hitMult =
        Math.random() > 0.55 ? [2, 3, 5, 10, 15, 25][Math.floor(Math.random() * 6)] : 1;
      setOrbMult(hitMult);

      if (best && best[1] >= 4) {
        const gemMeta = GEM_POOL.find((g) => g.id === best[0])!;
        const win = Math.round(bet * gemMeta.value * (best[1] - 2) * hitMult);
        setWinningId(gemMeta.id);
        onUpdateBalance(win);
        setLastWin(win);
        setStatusMsg(
          language === 'bn'
            ? `লাইটনিং স্ট্রাইক (${hitMult}x)! +৳${win} জয়!`
            : `LIGHTNING STRIKE (${hitMult}x)! +৳${win}`
        );
      } else {
        setStatusMsg(
          language === 'bn' ? 'আবার লাইটনিং স্পিন করুন!' : 'Spin for Lightning Orbs!'
        );
      }
    }, 480);
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-[#190B2E] text-white shadow-[0_0_35px_rgba(168,85,247,0.45)] border-2 border-violet-400/60 overflow-hidden flex flex-col max-h-[94vh]">
      {/* Illuminated Top Bar */}
      <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#2E1065] via-[#4C1D95] to-[#2E1065] border-b border-violet-400/40 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Zap className="w-4 h-4 text-amber-300 fill-amber-300 shrink-0" />
          <span className="font-display font-extrabold text-sm sm:text-base text-amber-200 truncate">
            {game.title}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenDeposit}
            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>+ ৳{balance.toLocaleString()}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Multiplier Lighting Orb Banner */}
      <div className="px-3 py-2 bg-[#120722] flex items-center justify-between text-xs border-b border-violet-500/20">
        <span className="text-violet-200 font-semibold">
          {language === 'bn' ? 'বজ্রপাত মাল্টিপ্লায়ার:' : 'Lightning Orb:'}
        </span>
        <span
          className={`px-3 py-0.5 rounded-full font-display font-extrabold text-sm tabular-nums ${
            orbMult > 1
              ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-[#190B2E] shadow-[0_0_14px_rgba(250,204,21,0.85)]'
              : 'bg-violet-900/70 text-violet-200'
          }`}
        >
          ⚡ {orbMult}x
        </span>
      </div>

      {/* 5x3 Illuminated Gem Grid */}
      <div className="p-3 bg-[radial-gradient(circle_at_center,#3B0764_0%,#140724_100%)] flex-1">
        <div className="grid grid-cols-5 gap-2">
          {grid.map((gem, idx) => {
            const isWin = winningId === gem.id;
            return (
              <div
                key={idx}
                className={`aspect-square rounded-xl bg-gradient-to-br ${gem.glow} p-[2px] shadow-md transition-transform ${
                  spinning ? 'animate-pulse scale-95' : ''
                } ${isWin ? 'ring-2 ring-amber-300 scale-105 shadow-[0_0_16px_rgba(250,204,21,0.85)]' : ''}`}
              >
                <div className="w-full h-full rounded-[10px] bg-[#160A2B]/85 flex items-center justify-center text-2xl select-none">
                  {gem.glyph}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="p-3 bg-[#140724] border-t border-violet-400/35 space-y-2 shrink-0">
        <div className="flex items-center justify-between text-xs">
          <span className="font-display font-bold text-amber-300">
            WIN <strong className="text-white text-sm ml-1 tabular-nums">৳{lastWin}</strong>
          </span>
          <span className="text-violet-200 text-[11px] truncate max-w-[200px]">
            {statusMsg || (language === 'bn' ? 'লাইটনিং স্পিন চাপুন' : 'Tap to Spin')}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {[10, 20, 50, 100].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setBet(v)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-bold tabular-nums ${
                  bet === v
                    ? 'bg-amber-400 text-[#190B2E] shadow-[0_0_10px_rgba(250,204,21,0.6)]'
                    : 'bg-white/10 text-violet-100'
                }`}
              >
                ৳{v}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={spinLightning}
            disabled={spinning}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-[#190B2E] font-display font-extrabold text-xs shadow-[0_0_18px_rgba(245,158,11,0.6)] disabled:opacity-55"
          >
            {spinning ? '...' : '⚡ SPIN'}
          </button>
        </div>
      </div>
    </div>
  );
};
