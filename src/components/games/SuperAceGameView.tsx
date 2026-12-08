import React, { useState } from 'react';
import { RotateCw, X, Zap } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { SoundToggleButton, WinBurstBanner } from './ArcadeEffects';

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
  const [betIdx, setBetIdx] = useState(0);
  const [cascadeIdx, setCascadeIdx] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [turbo, setTurbo] = useState(false);
  const [lastWin, setLastWin] = useState(0);
  const [winningRow, setWinningRow] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [muted, setMuted] = useState(false);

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
    playArcadeSound('spin', muted);

    const delay = turbo ? 240 : 520;

    window.setTimeout(() => {
      const nextGrid = generateRandomGrid();

      if (customBuyBonus) {
        nextGrid[1][0] = CARD_POOL[0];
        nextGrid[1][1] = CARD_POOL[0];
        nextGrid[1][2] = CARD_POOL[0];
      }

      setGrid(nextGrid);
      setSpinning(false);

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

      const goldenCount = nextGrid.flat().filter((c) => c.id === 'ace').length;
      if (totalWin === 0 && goldenCount >= 4) {
        totalWin = bet * 3;
      }

      if (totalWin > 0) {
        setWinningRow(hitRow);
        setCascadeIdx(nextCascade);
        onUpdateBalance(totalWin);
        setLastWin(totalWin);
        playArcadeSound(totalWin >= bet * 8 ? 'bigwin' : 'win', muted);
        setStatusMsg(
          language === 'bn'
            ? `সুপার কম্বো (×${CASCADE_MULTIPLIERS[nextCascade]})!`
            : `SUPER COMBO (×${CASCADE_MULTIPLIERS[nextCascade]})!`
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
    <div className="w-full max-w-md rounded-2xl bg-[#101827] text-white shadow-[0_0_40px_rgba(245,158,11,0.45)] border-2 border-amber-400/75 overflow-hidden flex flex-col max-h-[94vh]">
      {/* Top Wood & Damask Banner */}
      <div className="bg-gradient-to-b from-[#241630] via-[#3A1914] to-[#592313] px-3 pt-2.5 pb-2 border-b-2 border-amber-400/80 relative shrink-0">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded bg-[#4A2511] border border-amber-400/70 font-display font-extrabold text-[11px] text-amber-300 shadow">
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
              className="px-2 py-1 rounded-lg bg-gradient-to-b from-red-500 to-red-700 border border-amber-300 text-[9px] font-display font-extrabold leading-tight text-amber-100 shadow-[0_0_12px_rgba(239,68,68,0.6)] hover:brightness-110"
            >
              BUY BONUS
            </button>
            <SoundToggleButton muted={muted} onToggle={() => setMuted((m) => !m)} />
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
        <div className="mt-2 mx-auto max-w-[260px] rounded-full bg-gradient-to-b from-[#FDE68A] via-[#E5B85B] to-[#9A6E1E] border border-amber-100 px-3 py-1 flex items-center justify-around shadow-[0_0_14px_rgba(245,158,11,0.45)]">
          {CASCADE_MULTIPLIERS.map((m, idx) => {
            const active = idx === cascadeIdx;
            return (
              <span
                key={m}
                className={`font-display font-extrabold text-base transition-transform ${
                  active
                    ? 'text-red-600 scale-120 drop-shadow-[0_0_8px_rgba(254,240,138,0.95)]'
                    : 'text-[#2B1704]/75'
                }`}
              >
                ×{m}
              </span>
            );
          })}
        </div>
      </div>

      {/* 5x4 Card Grid on Deep Emerald Teal Felt */}
      <div className="p-2.5 bg-[radial-gradient(circle_at_center,#145663_0%,#062026_100%)] flex-1 overflow-y-auto space-y-2">
        {lastWin > 0 && (
          <WinBurstBanner
            amount={lastWin}
            label={statusMsg || (language === 'bn' ? 'সুপার কম্বো জয়!' : 'SUPER COMBO WIN!')}
          />
        )}

        <div className="grid grid-cols-5 gap-1.5">
          {grid.map((row, rIdx) =>
            row.map((card, cIdx) => {
              const isHighlighted = winningRow === rIdx;
              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`aspect-[3/4] rounded-md border-2 flex flex-col items-center justify-center relative overflow-hidden shadow-md transition-all ${
                    spinning ? 'animate-pulse scale-95' : ''
                  } ${
                    isHighlighted
                      ? 'border-amber-300 ring-2 ring-yellow-300 scale-[1.04] shadow-[0_0_16px_rgba(253,224,71,0.9)] bg-gradient-to-b from-[#FFFBEB] to-[#FDE047]'
                      : card.isGolden
                      ? 'border-amber-400 bg-gradient-to-b from-[#FFFBEB] via-[#FEF3C7] to-[#FCD34D]'
                      : 'border-slate-300 bg-gradient-to-b from-white to-slate-100'
                  }`}
                >
                  {card.isGolden && (
                    <div
                      className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-jaya-shimmer pointer-events-none"
                      aria-hidden="true"
                    />
                  )}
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
                    className={`relative z-10 font-display font-extrabold leading-none ${
                      card.center === 'ACE'
                        ? 'text-[10px] px-1.5 py-2 rounded bg-gradient-to-b from-slate-800 to-black text-amber-300 border border-amber-400 shadow'
                        : 'text-2xl drop-shadow-xs'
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

      {/* Bottom Mahogany JILI Controls */}
      <div className="bg-gradient-to-b from-[#451A0E] to-[#1D0B07] px-3 py-2.5 border-t-2 border-amber-500/70 space-y-2 shrink-0">
        {lastWin === 0 && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-display font-bold text-amber-300">
              WIN{' '}
              <strong className="text-white text-sm ml-1 tabular-nums">
                {lastWin.toFixed(2)}
              </strong>
            </span>
            <span className="text-amber-100 text-[11px] truncate max-w-[190px]">
              {statusMsg || (language === 'bn' ? 'স্পিন বাটনে চাপ দিন' : 'Tap JILI to Spin')}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={spinning}
            onClick={() => {
              playArcadeSound('chip', muted);
              setBetIdx((i) => (i + 1) % BET_LEVELS.length);
            }}
            className="px-3 py-2 rounded-xl bg-[#2D140E] border border-amber-400/70 text-xs font-display font-bold text-amber-200 tabular-nums shadow"
          >
            Bet {bet}
          </button>

          <button
            type="button"
            onClick={() => runSpin(false)}
            disabled={spinning}
            className="w-16 h-16 rounded-full bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#B45309] border-4 border-[#FEF08A] shadow-[0_0_24px_rgba(245,158,11,0.65)] flex items-center justify-center active:scale-95 transition-transform disabled:opacity-60"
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
              className="w-10 h-10 rounded-full bg-[#2D140E] border border-amber-400/60 flex items-center justify-center text-amber-200 shadow"
              title="Auto Spin"
            >
              <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setTurbo((t) => !t)}
              className={`w-10 h-10 rounded-full border flex items-center justify-center shadow transition-all ${
                turbo
                  ? 'bg-amber-400 text-[#2D140E] border-white shadow-[0_0_12px_rgba(250,204,21,0.75)]'
                  : 'bg-[#2D140E] text-amber-200 border-amber-400/60'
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
              {balance.toFixed(2)} BDT
            </strong>
          </span>
          <span className="text-[10px] text-emerald-400 font-semibold">GOLDEN CASCADE</span>
        </div>
      </div>
    </div>
  );
};
