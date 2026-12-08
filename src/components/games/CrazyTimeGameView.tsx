import React, { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';

interface CrazyTimeGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

type CrazySpot = '1' | '2' | '5' | '10' | 'COIN_FLIP' | 'PACHINKO' | 'CASH_HUNT' | 'CRAZY_TIME';

const WHEEL_SLICES: Array<{ id: CrazySpot; label: string; color: string; mult: number }> = [
  { id: '1', label: '1', color: '#5DA6A7', mult: 1 },
  { id: '2', label: '2', color: '#E2B74B', mult: 2 },
  { id: '1', label: '1', color: '#5DA6A7', mult: 1 },
  { id: 'COIN_FLIP', label: 'COIN', color: '#3B82F6', mult: 8 },
  { id: '1', label: '1', color: '#5DA6A7', mult: 1 },
  { id: '5', label: '5', color: '#D67F93', mult: 5 },
  { id: '2', label: '2', color: '#E2B74B', mult: 2 },
  { id: 'PACHINKO', label: 'PACH', color: '#A855F7', mult: 12 },
  { id: '1', label: '1', color: '#5DA6A7', mult: 1 },
  { id: '10', label: '10', color: '#7C6BB1', mult: 10 },
  { id: '2', label: '2', color: '#E2B74B', mult: 2 },
  { id: 'CASH_HUNT', label: 'HUNT', color: '#16A34A', mult: 15 },
  { id: '1', label: '1', color: '#5DA6A7', mult: 1 },
  { id: '5', label: '5', color: '#D67F93', mult: 5 },
  { id: '2', label: '2', color: '#E2B74B', mult: 2 },
  { id: 'CRAZY_TIME', label: 'CRAZY', color: '#DC2626', mult: 25 },
];

const INITIAL_HISTORY = ['CRAZY_TIME', '2', '2', '5', 'COIN_FLIP', '1', '2', '1'];

export const CrazyTimeGameView: React.FC<CrazyTimeGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [chipValue, setChipValue] = useState(10);
  const [bets, setBets] = useState<Partial<Record<CrazySpot, number>>>({});
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [history, setHistory] = useState<string[]>(INITIAL_HISTORY);
  const [resultMsg, setResultMsg] = useState('');

  const totalBet = Object.values(bets).reduce((sum, v) => sum + (v || 0), 0);

  const placeChip = (spot: CrazySpot) => {
    if (spinning) return;
    if (balance < totalBet + chipValue) {
      setResultMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }
    setBets((prev) => ({
      ...prev,
      [spot]: (prev[spot] || 0) + chipValue,
    }));
  };

  const doubleBets = () => {
    if (spinning || totalBet === 0) return;
    if (balance < totalBet * 2) return;
    setBets((prev) => {
      const next: Partial<Record<CrazySpot, number>> = {};
      (Object.keys(prev) as CrazySpot[]).forEach((k) => {
        next[k] = (prev[k] || 0) * 2;
      });
      return next;
    });
  };

  const spinWheel = () => {
    if (spinning) return;
    if (totalBet === 0) {
      setResultMsg(language === 'bn' ? 'যেকোনো ঘরে চিপ বসান!' : 'Place chips on a spot first!');
      return;
    }
    if (balance < totalBet) {
      setResultMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }

    onUpdateBalance(-totalBet);
    setSpinning(true);
    setResultMsg('');

    const idx = Math.floor(Math.random() * WHEEL_SLICES.length);
    const chosen = WHEEL_SLICES[idx];
    const sliceDeg = 360 / WHEEL_SLICES.length;
    const spinTarget = 360 * 5 + (360 - (idx * sliceDeg + sliceDeg / 2));
    setRotation((r) => r + spinTarget);

    window.setTimeout(() => {
      setSpinning(false);
      setHistory((prev) => [chosen.id, ...prev.slice(0, 7)]);
      const betOnSpot = bets[chosen.id] || 0;
      if (betOnSpot > 0) {
        const winAmt = betOnSpot * (chosen.mult + 1);
        onUpdateBalance(winAmt);
        setResultMsg(
          language === 'bn'
            ? `${chosen.label} হিট করেছে! +৳${winAmt} জিতেছেন!`
            : `${chosen.label} HIT! Won +৳${winAmt}!`
        );
      } else {
        setResultMsg(
          language === 'bn'
            ? `ফলাফল: ${chosen.label} (${chosen.mult}x)`
            : `Result: ${chosen.label} (${chosen.mult}x)`
        );
      }
    }, 2200);
  };

  const renderNumberCard = (
    spot: CrazySpot,
    num: string,
    pays: string,
    bgClass: string
  ) => {
    const betAmt = bets[spot] || 0;
    return (
      <button
        type="button"
        onClick={() => placeChip(spot)}
        className={`relative rounded-xl ${bgClass} border-2 border-amber-200/70 py-2.5 px-2 flex flex-col items-center justify-center shadow-md active:scale-95 transition-transform`}
      >
        <span className="font-display font-extrabold text-2xl text-white drop-shadow leading-none">
          {num}
        </span>
        <span className="mt-1 px-2 py-[1px] rounded bg-black/55 text-[9px] font-bold tracking-wider text-amber-200">
          {pays}
        </span>
        {betAmt > 0 && (
          <span className="absolute -top-2 -right-1 px-1.5 py-0.5 rounded-full bg-amber-400 text-[#1F1606] font-display font-extrabold text-[10px] shadow tabular-nums">
            {betAmt}
          </span>
        )}
      </button>
    );
  };

  const renderBonusTicket = (
    spot: CrazySpot,
    title: string,
    bgClass: string
  ) => {
    const betAmt = bets[spot] || 0;
    return (
      <button
        type="button"
        onClick={() => placeChip(spot)}
        className={`relative rounded-xl ${bgClass} border-2 border-amber-200/75 py-2.5 px-2 flex flex-col items-center justify-center shadow-md active:scale-95 transition-transform`}
      >
        <span className="font-display font-extrabold text-sm sm:text-base text-[#FEF08A] drop-shadow leading-tight text-center">
          {title}
        </span>
        <span className="mt-1 px-2 py-[1px] rounded bg-black/55 text-[8px] font-bold tracking-wider text-white">
          BONUS GAME
        </span>
        {betAmt > 0 && (
          <span className="absolute -top-2 -right-1 px-1.5 py-0.5 rounded-full bg-amber-400 text-[#1F1606] font-display font-extrabold text-[10px] shadow tabular-nums">
            {betAmt}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-[#9F822A] text-white shadow-2xl border-2 border-amber-300/60 overflow-hidden flex flex-col max-h-[94vh]">
      {/* Top Studio Wheel Stage matching Screenshot 3 */}
      <div className="relative bg-gradient-to-b from-[#4B1228] via-[#6F1936] to-[#8C6D1E] pt-3 pb-4 px-3 flex flex-col items-center shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-2.5 top-2.5 z-20 w-8 h-8 rounded-lg bg-black/40 hover:bg-black/60 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Pointer */}
        <div className="z-20 -mb-2.5 w-0 h-0 border-l-[9px] border-r-[9px] border-t-[16px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow" />

        {/* Wheel */}
        <div className="p-1.5 rounded-full bg-gradient-to-b from-amber-200 via-amber-500 to-amber-800 shadow-xl">
          <div className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden border-2 border-amber-200">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full transition-transform duration-[2100ms] ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {WHEEL_SLICES.map((s, i) => {
                const deg = 360 / WHEEL_SLICES.length;
                const a1 = ((i * deg - 90) * Math.PI) / 180;
                const a2 = (((i + 1) * deg - 90) * Math.PI) / 180;
                const x1 = 100 + 100 * Math.cos(a1);
                const y1 = 100 + 100 * Math.sin(a1);
                const x2 = 100 + 100 * Math.cos(a2);
                const y2 = 100 + 100 * Math.sin(a2);
                const mid = i * deg + deg / 2;
                return (
                  <g key={i}>
                    <path
                      d={`M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                      fill={s.color}
                      stroke="#FEF08A"
                      strokeWidth="0.9"
                    />
                    <text
                      x="100"
                      y="24"
                      fill="#FFFFFF"
                      fontFamily="Outfit, sans-serif"
                      fontWeight="800"
                      fontSize="9"
                      textAnchor="middle"
                      transform={`rotate(${mid} 100 100)`}
                    >
                      {s.label}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-14 h-14 rounded-full bg-[#B91C1C] border-2 border-amber-300 shadow flex flex-col items-center justify-center text-center">
                <span className="font-display font-extrabold text-[10px] text-amber-200 leading-none">
                  {game.title === 'Crazy Time' ? 'CRAZY' : 'BONUS'}
                </span>
                <span className="font-display font-extrabold text-[10px] text-white leading-none">
                  TIME
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Result History Beads */}
        <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {history.map((h, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-md bg-black/45 border border-amber-200/40 text-[10px] font-display font-bold text-amber-200 shrink-0"
            >
              {h.replace('_', ' ')}
            </span>
          ))}
        </div>
      </div>

      {/* 2x4 Betting Grid matching Screenshot 3 */}
      <div className="p-3 space-y-2.5 bg-[#A3842B] overflow-y-auto flex-1">
        <div className="grid grid-cols-2 gap-2">
          {renderNumberCard('1', '1', 'PAYS 1X', 'bg-[#699A99]')}
          {renderNumberCard('2', '2', 'PAYS 2X', 'bg-[#B3934B]')}
          {renderNumberCard('5', '5', 'PAYS 5X', 'bg-[#AE7C8B]')}
          {renderNumberCard('10', '10', 'PAYS 10X', 'bg-[#8681A8]')}
          {renderBonusTicket('COIN_FLIP', 'COIN FLIP', 'bg-[#3C7B9D]')}
          {renderBonusTicket('PACHINKO', 'Pachinko', 'bg-[#99438D]')}
          {renderBonusTicket('CASH_HUNT', 'CASH HUNT', 'bg-[#4E8E57]')}
          {renderBonusTicket('CRAZY_TIME', 'CRAZY TIME', 'bg-[#C44549]')}
        </div>

        {resultMsg && (
          <div className="rounded-lg bg-black/45 px-3 py-1.5 text-center text-xs font-bold text-amber-200">
            {resultMsg}
          </div>
        )}

        {/* Bottom Controls */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setBets({})}
            disabled={spinning}
            className="w-10 h-10 rounded-full bg-black/35 border border-amber-200/40 flex items-center justify-center text-amber-100 hover:bg-black/50"
            title="Undo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {[10, 50, 100].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setChipValue(v)}
                className={`w-10 h-10 rounded-full font-display font-extrabold text-xs border-2 transition-transform ${
                  chipValue === v
                    ? 'bg-amber-400 text-[#1F1606] border-white scale-110'
                    : 'bg-black/40 text-amber-200 border-amber-300/40'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={doubleBets}
            disabled={spinning}
            className="w-10 h-10 rounded-full bg-black/35 border border-amber-200/40 font-display font-bold text-xs text-amber-100"
          >
            x2
          </button>

          <button
            type="button"
            onClick={spinWheel}
            disabled={spinning}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-display font-extrabold text-xs uppercase tracking-wider shadow-lg disabled:opacity-55"
          >
            {spinning ? '...' : 'SPIN'}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-black/20">
          <span>
            Total Bet <strong className="text-amber-200 tabular-nums">BDT {totalBet}</strong>
          </span>
          <span>
            Balance <strong className="text-amber-200 tabular-nums">BDT {balance.toLocaleString()}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
