import React, { useState } from 'react';
import { RotateCw, X, Zap } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';

interface SuperAceGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

type CardSymbol = {
  id: string;
  topLabel: string;
  center: string;
  isRed?: boolean;
  isGolden?: boolean;
  payoutMult: number;
};

const CARD_POOL: CardSymbol[] = [
  { id: 'ace', topLabel: 'A', center: 'ACE', isGolden: true, payoutMult: 4 },
  { id: 'king', topLabel: 'K', center: '♔', isGolden: true, payoutMult: 3 },
  { id: 'queen', topLabel: 'Q', center: '♕', payoutMult: 2.5 },
  { id: 'jack', topLabel: 'J', center: '♘', payoutMult: 2 },
  { id: 'spade', topLabel: '', center: '♠', payoutMult: 1.2 },
  { id: 'heart', topLabel: '', center: '♥', isRed: true, payoutMult: 1.2 },
  { id: 'diamond', topLabel: '', center: '♦', isRed: true, payoutMult: 1 },
  { id: 'club', topLabel: '', center: '♣', payoutMult: 1 },
];

const CASCADE_MULTIPLIERS = [1, 2, 3, 5];
const BET_LEVELS = [2, 5, 10, 20, 50];

const buildInitialGrid = (): CardSymbol[][] => {
  // Match Screenshot 7 neat initial layout: A, K, Q, J, Spade across 5 columns x 4 rows
  const cols = [CARD_POOL[0], CARD_POOL[1], CARD_POOL[2], CARD_POOL[3], CARD_POOL[4]];
  return Array.from({ length: 4 }, () => cols.map((c) => c));
};

export const SuperAceGameView: React.FC<SuperAceGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [grid, setGrid] = useState<CardSymbol[][]>(buildInitialGrid);
  const [betIdx, setBetIdx] = useState(0); // Default Bet 2 matching Screenshot 7
  const [cascadeIdx, setCascadeIdx] = useState(0); // x1, x2, x3, x5
  const [spinning, setSpinning] = useState(false);
  const [turbo, setTurbo] = useState(false);
  const [lastWin, setLastWin] = useState(0);
  const [winningRow, setWinningRow] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const bet = BET_LEVELS[betIdx];

  const generateRandomGrid = (): CardSymbol[][] =>
    Array.from({ length: 4 }, () =>
      Array.from({ length: 5 }, () => CARD_POOL[Math.floor(Math.random() * CARD_POOL.length)])
    );

  const runSpin = (customBuyBonus = false) => {
    if (spinning) return;
    const cost = customBuyBonus ? bet * 20 : bet;
    if (balance < cost) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }

    onUpdateBalance(-cost);
    setSpinning(true);
    setWinningRow(null);
    setLastWin(0);
    setCascadeIdx(customBuyBonus ? 2 : 0);
    setStatusMsg('');

    const delay = turbo ? 240 : 520;

    window.setTimeout(() => {
      const nextGrid = generateRandomGrid();

      // If Buy Bonus, guarantee 3 matching Aces or Kings on row 1
      if (customBuyBonus) {
        nextGrid[1][0] = CARD_POOL[0];
        nextGrid[1][1] = CARD_POOL[0];
        nextGrid[1][2] = CARD_POOL[0];
      }

      setGrid(nextGrid);
      setSpinning(false);

      // Evaluate left-to-right 3+ consecutive match on any row (Super Ace cascade!)
      let totalWin = 0;
      let hitRow: number | null = null;
      let nextCascade = customBuyBonus ? 2 : 0;

      nextGrid.forEach((row, rIdx) => {
        const first = row[0].id;
        let streak = 1;
        for (let c = 1; c < row.length; c++) {
          if (row[c].id === first) streak++;
          else break;
        }
        if (streak >= 3) {
          hitRow = rIdx;
          const mult = CASCADE_MULTIPLIERS[Math.min(nextCascade, 3)];
          totalWin += Math.round(bet * row[0].payoutMult * streak * mult);
          nextCascade = Math.min(3, nextCascade + 1);
        }
      });

      // Small golden scatter bonus chance
      const goldenCount = nextGrid.flat().filter((c) => c.id === 'ace').length;
      if (totalWin === 0 && goldenCount >= 4) {
        totalWin = bet * 3;
      }

      if (totalWin > 0) {
        setWinningRow(hitRow);
        setCascadeIdx(nextCascade);
        onUpdateBalance(totalWin);
        setLastWin(totalWin);
        setStatusMsg(
          language === 'bn'
            ? `সুপার কম্বো (×${CASCADE_MULTIPLIERS[nextCascade]})! +৳${totalWin}`
            : `SUPER COMBO (×${CASCADE_MULTIPLIERS[nextCascade]})! +৳${totalWin}`
        );
      } else {
        setCascadeIdx(0);
        setStatusMsg(
          language === 'bn' ? 'আবার স্পিন করুন!' : 'Spin again for Golden Card cascade!'
        );
      }
    }, delay);
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-[#101827] text-white shadow-2xl border-2 border-amber-500/60 overflow-hidden flex flex-col max-h-[94vh]">
      {/* Top Wood & Damask Banner matching Screenshot 7 */}
      <div className="bg-gradient-to-b from-[#241630] via-[#3A1914] to-[#592313] px-3 pt-2.5 pb-2 border-b-2 border-amber-500/70 relative shrink-0">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded bg-[#4A2511] border border-amber-400/60 font-display font-extrabold text-[11px] text-amber-300">
            JILI
          </span>
          <h3 className="font-display font-extrabold text-xl tracking-wide bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#B45309] bg-clip-text text-transparent drop-shadow">
            {game.title}
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => runSpin(true)}
              disabled={spinning}
              className="px-2 py-1 rounded-lg bg-gradient-to-b from-red-500 to-red-700 border border-amber-300 text-[9px] font-display font-extrabold leading-tight text-amber-100 shadow hover:brightness-110"
            >
              BUY BONUS
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-7 h-7 rounded-lg bg-black/40 hover:bg-black/60 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* x1 x2 x3 x5 Multiplier Bar */}
        <div className="mt-2 mx-auto max-w-[260px] rounded-full bg-gradient-to-b from-[#E5B85B] to-[#9A6E1E] border border-amber-200 px-3 py-1 flex items-center justify-around shadow-inner">
          {CASCADE_MULTIPLIERS.map((m, idx) => {
            const active = idx === cascadeIdx;
            return (
              <span
                key={m}
                className={`font-display font-extrabold text-base transition-transform ${
                  active
                    ? 'text-red-600 scale-115 drop-shadow-[0_0_6px_rgba(254,240,138,0.9)]'
                    : 'text-[#2B1704]/80'
                }`}
              >
                ×{m}
              </span>
            );
          })}
        </div>
      </div>

      {/* 5x4 Card Grid on Deep Teal Felt matching Screenshot 7 */}
      <div className="p-2.5 bg-gradient-to-b from-[#0E3F4A] to-[#08262E] flex-1 overflow-y-auto">
        <div className="grid grid-cols-5 gap-1.5">
          {grid.map((row, rIdx) =>
            row.map((card, cIdx) => {
              const isHighlighted = winningRow === rIdx;
              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`aspect-[3/4] rounded-md bg-[#F4F4F5] border-2 flex flex-col items-center justify-center relative shadow-sm transition-transform ${
                    spinning ? 'animate-pulse' : ''
                  } ${
                    isHighlighted
                      ? 'border-amber-400 ring-2 ring-amber-300 scale-[1.03]'
                      : card.isGolden
                      ? 'border-amber-400/90 bg-gradient-to-b from-[#FFFBEB] to-[#FDE68A]'
                      : 'border-slate-300'
                  }`}
                >
                  {card.topLabel && (
                    <span
                      className={`absolute top-0.5 left-1 font-display font-extrabold text-[10px] leading-none ${
                        card.isRed ? 'text-red-600' : 'text-slate-900'
                      }`}
                    >
                      {card.topLabel}
                    </span>
                  )}
                  <span
                    className={`font-display font-extrabold leading-none ${
                      card.center === 'ACE'
                        ? 'text-[10px] px-1 py-2 rounded bg-slate-900 text-amber-300 border border-amber-400'
                        : 'text-2xl'
                    } ${card.isRed ? 'text-red-600' : 'text-slate-900'}`}
                  >
                    {card.center}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Mahogany JILI Controls matching Screenshot 7 */}
      <div className="bg-gradient-to-b from-[#451A0E] to-[#1D0B07] px-3 py-2.5 border-t-2 border-amber-500/60 space-y-2 shrink-0">
        <div className="flex items-center justify-between text-xs">
          <span className="font-display font-bold text-amber-300">
            WIN{' '}
            <strong className="text-white text-sm ml-1 tabular-nums">
              {lastWin.toFixed(3)}
            </strong>
          </span>
          <span className="text-amber-100 text-[11px] truncate max-w-[190px]">
            {statusMsg || (language === 'bn' ? 'স্পিন বাটনে চাপ দিন' : 'Tap JILI to Spin')}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={spinning}
            onClick={() => setBetIdx((i) => (i + 1) % BET_LEVELS.length)}
            className="px-3 py-2 rounded-xl bg-[#2D140E] border border-amber-400/60 text-xs font-display font-bold text-amber-200 tabular-nums"
          >
            Bet {bet}
          </button>

          <button
            type="button"
            onClick={() => runSpin(false)}
            disabled={spinning}
            className="w-16 h-16 rounded-full bg-gradient-to-b from-[#FDE047] via-[#F59E0B] to-[#B45309] border-4 border-[#FEF08A] shadow-xl flex items-center justify-center active:scale-95 transition-transform disabled:opacity-60"
          >
            <span className="font-display font-extrabold text-sm text-[#451A03]">
              {spinning ? '...' : 'JILI'}
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => runSpin(false)}
              disabled={spinning}
              className="w-10 h-10 rounded-full bg-[#2D140E] border border-amber-400/50 flex items-center justify-center text-amber-200"
              title="Auto Spin"
            >
              <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setTurbo((t) => !t)}
              className={`w-10 h-10 rounded-full border flex items-center justify-center ${
                turbo
                  ? 'bg-amber-400 text-[#2D140E] border-white'
                  : 'bg-[#2D140E] text-amber-200 border-amber-400/50'
              }`}
              title="Turbo"
            >
              <Zap className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-amber-200/90 pt-1 border-t border-white/10">
          <span>
            Balance{' '}
            <strong className="text-white font-display tabular-nums ml-1">
              {balance.toFixed(3)} BDT
            </strong>
          </span>
          <span className="text-[10px] text-emerald-400 font-semibold">LVO · ONLINE</span>
        </div>
      </div>
    </div>
  );
};
