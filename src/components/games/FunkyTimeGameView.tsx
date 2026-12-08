import React, { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';

interface FunkyTimeGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

const DIGI_WHEEL = [
  { id: '1', label: '1', color: '#D97706', mult: 1 },
  { id: 'P', label: 'P', color: '#B45309', mult: 25 },
  { id: 'BAR', label: 'BAR', color: '#16A34A', mult: 6 },
  { id: 'L', label: 'L', color: '#CA8A04', mult: 25 },
  { id: '1', label: '1', color: '#D97706', mult: 1 },
  { id: 'F', label: 'F', color: '#E11D48', mult: 25 },
  { id: 'DISCO', label: 'DISCO', color: '#0284C7', mult: 15 },
  { id: 'U', label: 'U', color: '#DB2777', mult: 25 },
  { id: '1', label: '1', color: '#D97706', mult: 1 },
  { id: 'T', label: 'T', color: '#9333EA', mult: 25 },
  { id: 'STAYIN_ALIVE', label: 'ALIVE', color: '#0D9488', mult: 20 },
  { id: 'M', label: 'M', color: '#7E22CE', mult: 25 },
  { id: 'BAR', label: 'BAR', color: '#16A34A', mult: 6 },
  { id: 'E', label: 'E', color: '#6D28D9', mult: 25 },
  { id: 'VIP_DISCO', label: 'VIP', color: '#DC2626', mult: 35 },
  { id: 'K', label: 'K', color: '#BE123C', mult: 25 },
];

const LETTER_ROWS = [
  [
    { id: 'P', color: 'bg-[#7A6126]' },
    { id: 'L', color: 'bg-[#7A6126]' },
    { id: 'A', color: 'bg-[#7A6126]' },
    { id: 'Y', color: 'bg-[#7A6126]' },
  ],
  [
    { id: 'F', color: 'bg-[#7E3A47]' },
    { id: 'U', color: 'bg-[#7E3A47]' },
    { id: 'N', color: 'bg-[#7E3A47]' },
    { id: 'K', color: 'bg-[#7E3A47]' },
  ],
  [
    { id: 'T', color: 'bg-[#6F386E]' },
    { id: 'I', color: 'bg-[#6F386E]' },
    { id: 'M', color: 'bg-[#6F386E]' },
    { id: 'E', color: 'bg-[#6F386E]' },
  ],
];

export const FunkyTimeGameView: React.FC<FunkyTimeGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [chip, setChip] = useState(10);
  const [bets, setBets] = useState<Record<string, number>>({});
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const totalBet = Object.values(bets).reduce((a, b) => a + b, 0);

  const placeBet = (spot: string) => {
    if (spinning) return;
    if (balance < totalBet + chip) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }
    setBets((prev) => ({
      ...prev,
      [spot]: (prev[spot] || 0) + chip,
    }));
  };

  const spinDigiWheel = () => {
    if (spinning) return;
    if (totalBet === 0) {
      setStatusMsg(language === 'bn' ? 'যেকোনো টাইল নির্বাচন করুন!' : 'Tap a tile to place bet!');
      return;
    }
    if (balance < totalBet) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }

    onUpdateBalance(-totalBet);
    setSpinning(true);
    setStatusMsg('');

    const idx = Math.floor(Math.random() * DIGI_WHEEL.length);
    const chosen = DIGI_WHEEL[idx];
    const degPerSlice = 360 / DIGI_WHEEL.length;
    setRotation((r) => r + 360 * 5 + (360 - (idx * degPerSlice + degPerSlice / 2)));

    window.setTimeout(() => {
      setSpinning(false);
      const betAmt = bets[chosen.id] || 0;
      if (betAmt > 0) {
        const win = betAmt * (chosen.mult + 1);
        onUpdateBalance(win);
        setStatusMsg(
          language === 'bn'
            ? `${chosen.label} হিট করেছে! +৳${win} জিতেছেন!`
            : `GROOVY! ${chosen.label} hit for +৳${win}!`
        );
      } else {
        setStatusMsg(
          language === 'bn'
            ? `ফলাফল: ${chosen.label} (${chosen.mult}x)`
            : `Result: ${chosen.label} (${chosen.mult}x)`
        );
      }
    }, 2200);
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-[#540B0B] text-white shadow-2xl border-2 border-amber-400/50 overflow-hidden flex flex-col max-h-[94vh]">
      {/* Top Disco Stage matching Screenshot 5 */}
      <div className="relative bg-gradient-to-b from-[#2A0509] via-[#5B0F12] to-[#540B0B] pt-3 pb-3 px-3 flex flex-col items-center shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-2.5 top-2.5 z-20 w-8 h-8 rounded-lg bg-black/40 hover:bg-black/60 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Red Triangle Top Pointer */}
        <div className="z-20 -mb-2.5 w-0 h-0 border-l-[9px] border-r-[9px] border-t-[15px] border-l-transparent border-r-transparent border-t-amber-300" />

        {/* DigiWheel */}
        <div className="p-1.5 rounded-full bg-gradient-to-b from-amber-200 via-amber-500 to-amber-800 shadow-[0_0_24px_rgba(245,158,11,0.4)]">
          <div className="relative w-40 h-40 rounded-full overflow-hidden border-2 border-amber-200">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full transition-transform duration-[2100ms] ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {DIGI_WHEEL.map((seg, i) => {
                const deg = 360 / DIGI_WHEEL.length;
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
                      fill={seg.color}
                      stroke="#FDE68A"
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
                      {seg.label}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-14 h-14 rounded-full bg-gradient-to-b from-[#7F1D1D] to-[#450A0A] border-2 border-amber-300 flex flex-col items-center justify-center text-center shadow">
                <span className="font-display font-extrabold italic text-[10px] text-amber-300 leading-none">
                  Funky
                </span>
                <span className="font-display font-extrabold italic text-[10px] text-white leading-none">
                  Time
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Betting Board matching Screenshot 5 */}
      <div className="p-3 space-y-2 overflow-y-auto flex-1">
        {/* Top Row: 1 & BAR */}
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: '1', label: '1', bg: 'bg-[#947632]' },
            { id: 'BAR', label: 'BAR', bg: 'bg-[#466E2E]' },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => placeBet(b.id)}
              className={`relative h-10 rounded-lg ${b.bg} border border-amber-200/40 font-display font-extrabold text-lg text-amber-100 hover:brightness-110 active:scale-95 transition-transform`}
            >
              {b.label}
              {bets[b.id] ? (
                <span className="absolute -top-1.5 -right-1 px-1.5 rounded-full bg-amber-400 text-black text-[9px] font-bold">
                  {bets[b.id]}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* PLAY / FUNK / TIME 3x4 Grid */}
        <div className="space-y-1">
          {LETTER_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-4 gap-1">
              {row.map((cell) => (
                <button
                  key={cell.id}
                  type="button"
                  onClick={() => placeBet(cell.id)}
                  className={`relative h-9 rounded-md ${cell.color} border border-amber-200/35 font-display font-extrabold text-sm text-amber-100 hover:brightness-110 active:scale-95 transition-transform`}
                >
                  {cell.id}
                  {bets[cell.id] ? (
                    <span className="absolute -top-1 -right-1 px-1 rounded-full bg-amber-400 text-black text-[9px] font-bold">
                      {bets[cell.id]}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Bottom 3 Disco Bonus Buttons */}
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'DISCO', label: 'DISCO', bg: 'bg-[#4B587C]' },
            { id: 'STAYIN_ALIVE', label: "STAYIN' ALIVE", bg: 'bg-[#2B706B]' },
            { id: 'VIP_DISCO', label: 'VIP DISCO', bg: 'bg-[#8F3535]' },
          ].map((bonus) => (
            <button
              key={bonus.id}
              type="button"
              onClick={() => placeBet(bonus.id)}
              className={`relative h-12 rounded-lg ${bonus.bg} border border-amber-200/45 font-display font-extrabold text-[11px] text-amber-100 px-1 text-center leading-tight hover:brightness-110 active:scale-95 transition-transform`}
            >
              {bonus.label}
              {bets[bonus.id] ? (
                <span className="absolute -top-1.5 -right-1 px-1.5 rounded-full bg-amber-400 text-black text-[9px] font-bold">
                  {bets[bonus.id]}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {statusMsg && (
          <div className="rounded-lg bg-black/45 px-3 py-1.5 text-center text-xs font-bold text-amber-200">
            {statusMsg}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setBets({})}
            className="w-9 h-9 rounded-full bg-black/35 border border-amber-200/30 flex items-center justify-center"
            title="Clear"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {[10, 50, 100].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setChip(v)}
                className={`px-2.5 py-1.5 rounded-full text-xs font-display font-bold ${
                  chip === v
                    ? 'bg-amber-400 text-black'
                    : 'bg-black/35 text-amber-200 border border-amber-300/30'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={spinDigiWheel}
            disabled={spinning}
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#2A0509] font-display font-extrabold text-xs disabled:opacity-55"
          >
            {spinning ? '...' : 'SPIN'}
          </button>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-white/15">
          <span>
            Total Bet <strong className="text-amber-300 tabular-nums">BDT {totalBet}</strong>
          </span>
          <span>
            {game.title}{' '}
            <strong className="text-amber-300 tabular-nums">
              BDT {balance.toLocaleString()}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
};
