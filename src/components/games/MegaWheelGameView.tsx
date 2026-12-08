import React, { useState } from 'react';
import { X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';

interface MegaWheelGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

const MEGA_NUMBERS = [
  { num: 1, label: '1x', color: '#E2E8F0', text: '#0F172A' },
  { num: 2, label: '2x', color: '#CA8A04', text: '#FFFFFF' },
  { num: 5, label: '5x', color: '#2563EB', text: '#FFFFFF' },
  { num: 8, label: '8x', color: '#7E22CE', text: '#FFFFFF' },
  { num: 10, label: '10x', color: '#DC2626', text: '#FFFFFF' },
  { num: 15, label: '15x', color: '#EA580C', text: '#FFFFFF' },
  { num: 20, label: '20x', color: '#0D9488', text: '#FFFFFF' },
  { num: 30, label: '30x', color: '#4F46E5', text: '#FFFFFF' },
  { num: 40, label: '40x', color: '#9333EA', text: '#FFFFFF' },
];

const WHEEL_SEGMENTS = [1, 2, 1, 5, 1, 10, 2, 1, 8, 1, 15, 2, 1, 20, 5, 1, 30, 2, 1, 40];

export const MegaWheelGameView: React.FC<MegaWheelGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [bets, setBets] = useState<Record<number, number>>({});
  const [chip, setChip] = useState(20);
  const [megaBoost, setMegaBoost] = useState<{ num: number; mult: number }>({ num: 5, mult: 15 });
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [history, setHistory] = useState<number[]>([1, 1, 1, 1, 10, 2, 10, 1, 2, 8]);
  const [statusMsg, setStatusMsg] = useState('');

  const totalBet = Object.values(bets).reduce((a, b) => a + b, 0);

  const toggleNumberBet = (num: number) => {
    if (spinning) return;
    if (balance < totalBet + chip) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }
    setBets((prev) => ({
      ...prev,
      [num]: (prev[num] || 0) + chip,
    }));
  };

  const betOnAll = () => {
    if (spinning) return;
    const cost = MEGA_NUMBERS.length * chip;
    if (balance < totalBet + cost) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }
    setBets((prev) => {
      const next = { ...prev };
      MEGA_NUMBERS.forEach((n) => {
        next[n.num] = (next[n.num] || 0) + chip;
      });
      return next;
    });
  };

  const handleSpin = () => {
    if (spinning) return;
    if (totalBet === 0) {
      setStatusMsg(language === 'bn' ? 'প্রথমে নম্বর নির্বাচন করুন!' : 'Select numbers to bet first!');
      return;
    }
    if (balance < totalBet) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }

    onUpdateBalance(-totalBet);
    setSpinning(true);
    setStatusMsg('');

    // Pick random Mega Multiplier spotlight for this round
    const boostedTarget = MEGA_NUMBERS[Math.floor(Math.random() * MEGA_NUMBERS.length)];
    const boostedMult = boostedTarget.num * (Math.random() > 0.5 ? 3 : 2);
    setMegaBoost({ num: boostedTarget.num, mult: boostedMult });

    const idx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const landedNum = WHEEL_SEGMENTS[idx];
    const degPerSlice = 360 / WHEEL_SEGMENTS.length;
    setRotation((r) => r + 360 * 5 + (360 - (idx * degPerSlice + degPerSlice / 2)));

    window.setTimeout(() => {
      setSpinning(false);
      setHistory((prev) => [landedNum, ...prev.slice(0, 9)]);
      const betAmt = bets[landedNum] || 0;
      const effectiveMult = landedNum === boostedTarget.num ? boostedMult : landedNum;
      if (betAmt > 0) {
        const win = betAmt * (effectiveMult + 1);
        onUpdateBalance(win);
        setStatusMsg(
          language === 'bn'
            ? `${landedNum} এসেছে! (${effectiveMult}x) +৳${win} জয়!`
            : `Landed on ${landedNum} (${effectiveMult}x)! Won +৳${win}!`
        );
      } else {
        setStatusMsg(
          language === 'bn' ? `ফলাফল: ${landedNum}` : `Result: ${landedNum}`
        );
      }
    }, 2200);
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-[#1A0B2E] text-white shadow-2xl border border-purple-500/40 overflow-hidden flex flex-col max-h-[94vh]">
      {/* Studio Stage matching Screenshot 4 */}
      <div className="relative bg-gradient-to-b from-[#3B0A18] via-[#270A33] to-[#1A0B2E] pt-3 pb-3 px-3 flex flex-col items-center shrink-0">
        <div className="w-full flex items-center justify-between text-[11px] text-purple-200/80 mb-1">
          <span>{game.title} · ৳5 - 200,000</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Purple Pointer */}
        <div className="z-20 -mb-2.5 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[14px] border-l-transparent border-r-transparent border-t-purple-400" />

        {/* Wheel */}
        <div className="p-1.5 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-amber-800 shadow-[0_0_25px_rgba(245,158,11,0.35)]">
          <div className="relative w-40 h-40 rounded-full overflow-hidden border-2 border-amber-200">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full transition-transform duration-[2100ms] ease-out"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {WHEEL_SEGMENTS.map((val, i) => {
                const deg = 360 / WHEEL_SEGMENTS.length;
                const a1 = ((i * deg - 90) * Math.PI) / 180;
                const a2 = (((i + 1) * deg - 90) * Math.PI) / 180;
                const x1 = 100 + 100 * Math.cos(a1);
                const y1 = 100 + 100 * Math.sin(a1);
                const x2 = 100 + 100 * Math.cos(a2);
                const y2 = 100 + 100 * Math.sin(a2);
                const meta = MEGA_NUMBERS.find((n) => n.num === val) || MEGA_NUMBERS[0];
                const mid = i * deg + deg / 2;
                return (
                  <g key={i}>
                    <path
                      d={`M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                      fill={meta.color}
                      stroke="#1A0B2E"
                      strokeWidth="0.8"
                    />
                    <text
                      x="100"
                      y="22"
                      fill={meta.text}
                      fontFamily="Outfit, sans-serif"
                      fontWeight="800"
                      fontSize="9"
                      textAnchor="middle"
                      transform={`rotate(${mid} 100 100)`}
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-12 h-12 rounded-full bg-gradient-to-b from-amber-400 to-red-600 border-2 border-amber-200 flex items-center justify-center shadow">
                <span className="font-display font-extrabold text-xl text-white">M</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2x5 Number Grid matching Screenshot 4 */}
      <div className="p-3 space-y-2.5 overflow-y-auto flex-1">
        <div className="grid grid-cols-5 gap-2">
          {MEGA_NUMBERS.map((item) => {
            const isBoosted = megaBoost.num === item.num;
            const betAmt = bets[item.num] || 0;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => toggleNumberBet(item.num)}
                className={`relative rounded-xl bg-[#2B1748] hover:bg-[#371E5C] border p-2 flex flex-col items-center justify-center transition-colors ${
                  isBoosted ? 'border-amber-400' : 'border-purple-500/30'
                }`}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center font-display font-extrabold text-sm"
                  style={{ backgroundColor: item.color, color: item.text }}
                >
                  {item.num}
                </div>
                <span
                  className={`mt-1 text-[10px] font-display font-bold ${
                    isBoosted
                      ? 'px-1.5 rounded bg-amber-500 text-black'
                      : 'text-purple-300'
                  }`}
                >
                  {isBoosted ? `${megaBoost.mult}x` : item.label}
                </span>
                {betAmt > 0 && (
                  <span className="absolute -top-1.5 -right-1 px-1.5 rounded-full bg-emerald-500 text-white font-display font-bold text-[9px] tabular-nums">
                    {betAmt}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={betOnAll}
            className="rounded-xl bg-[#2B1748] hover:bg-[#371E5C] border border-purple-500/30 p-1.5 flex items-center justify-center text-center text-[10px] font-bold text-purple-200 leading-tight"
          >
            BET ON ALL
          </button>
        </div>

        {/* Chip + Spin Row */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            {[10, 20, 50, 100].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setChip(v)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-bold tabular-nums ${
                  chip === v
                    ? 'bg-amber-400 text-[#1A0B2E]'
                    : 'bg-[#2B1748] text-purple-200'
                }`}
              >
                ৳{v}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBets({})}
              className="px-2.5 py-1.5 rounded-lg bg-[#2B1748] text-xs text-purple-200"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleSpin}
              disabled={spinning}
              className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B1F16] font-display font-extrabold text-xs disabled:opacity-55"
            >
              {spinning ? '...' : 'SPIN'}
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="rounded-lg bg-purple-950/80 border border-purple-400/30 px-3 py-1.5 text-center text-xs font-bold text-amber-300">
            {statusMsg}
          </div>
        )}

        {/* Recent Balls Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
          {history.map((num, idx) => {
            const meta = MEGA_NUMBERS.find((n) => n.num === num) || MEGA_NUMBERS[0];
            return (
              <span
                key={idx}
                className="w-6 h-6 rounded-full flex items-center justify-center font-display font-bold text-[10px] shrink-0"
                style={{ backgroundColor: meta.color, color: meta.text }}
              >
                {num}
              </span>
            );
          })}
        </div>

        {/* Balance Footer */}
        <div className="flex items-center justify-between text-xs pt-1 border-t border-purple-500/20">
          <div>
            <div className="text-[10px] text-purple-300">BALANCE</div>
            <div className="font-display font-bold tabular-nums">৳ {balance.toFixed(2)}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-purple-300">TOTAL BET</div>
            <div className="font-display font-bold tabular-nums">৳ {totalBet.toFixed(2)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
