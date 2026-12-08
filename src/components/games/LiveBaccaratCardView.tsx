import React, { useState } from 'react';
import { Sparkles, Wallet, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';

interface LiveBaccaratCardViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit: () => void;
  onClose: () => void;
}

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = [
  { sym: '♠', red: false },
  { sym: '♥', red: true },
  { sym: '♦', red: true },
  { sym: '♣', red: false },
];

type DrawnCard = { rank: string; suit: string; red: boolean; score: number };

const drawCard = (): DrawnCard => {
  const idx = Math.floor(Math.random() * RANKS.length);
  const rank = RANKS[idx];
  const suitObj = SUITS[Math.floor(Math.random() * SUITS.length)];
  const score = idx + 1;
  return { rank, suit: suitObj.sym, red: suitObj.red, score };
};

export const LiveBaccaratCardView: React.FC<LiveBaccaratCardViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  const isDragonTiger = game.id === 'dragon-tiger';
  const isAndarBahar = game.id === 'andar-bahar';
  const leftLabel = isDragonTiger ? 'DRAGON' : isAndarBahar ? 'ANDAR' : 'PLAYER';
  const rightLabel = isDragonTiger ? 'TIGER' : isAndarBahar ? 'BAHAR' : 'BANKER';

  const [chip, setChip] = useState(50);
  const [bets, setBets] = useState<{ left: number; tie: number; right: number }>({
    left: 0,
    tie: 0,
    right: 0,
  });
  const [dealing, setDealing] = useState(false);
  const [cards, setCards] = useState<{ left: DrawnCard | null; right: DrawnCard | null }>({
    left: null,
    right: null,
  });
  const [winner, setWinner] = useState<'left' | 'tie' | 'right' | null>(null);
  const [beadRoad, setBeadRoad] = useState<Array<'L' | 'R' | 'T'>>(['L', 'R', 'L', 'L', 'R', 'T']);
  const [statusMsg, setStatusMsg] = useState('');

  const totalBet = bets.left + bets.tie + bets.right;

  const placeSpot = (spot: 'left' | 'tie' | 'right') => {
    if (dealing) return;
    if (balance < totalBet + chip) {
      setStatusMsg(language === 'bn' ? 'ব্যালেন্স কম! ডিপোজিট করুন' : 'Insufficient balance!');
      return;
    }
    setBets((prev) => ({ ...prev, [spot]: prev[spot] + chip }));
  };

  const handleDeal = () => {
    if (dealing) return;
    if (totalBet === 0) {
      setStatusMsg(language === 'bn' ? 'টেবিলে চিপ বসান!' : 'Place chips on the felt first!');
      return;
    }
    if (balance < totalBet) {
      setStatusMsg(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }

    onUpdateBalance(-totalBet);
    setDealing(true);
    setWinner(null);
    setStatusMsg('');

    window.setTimeout(() => {
      const cL = drawCard();
      const cR = drawCard();
      setCards({ left: cL, right: cR });
      setDealing(false);

      const res: 'left' | 'tie' | 'right' =
        cL.score > cR.score ? 'left' : cR.score > cL.score ? 'right' : 'tie';
      setWinner(res);
      setBeadRoad((prev) => [
        res === 'left' ? 'L' : res === 'right' ? 'R' : 'T',
        ...prev.slice(0, 11),
      ]);

      let payout = 0;
      if (res === 'left' && bets.left > 0) payout = bets.left * 2;
      if (res === 'right' && bets.right > 0) payout = Math.round(bets.right * 1.95);
      if (res === 'tie' && bets.tie > 0) payout = bets.tie * 9;

      if (payout > 0) {
        onUpdateBalance(payout);
        setStatusMsg(
          language === 'bn'
            ? `${res === 'left' ? leftLabel : res === 'right' ? rightLabel : 'TIE'} জয়ী! +৳${payout}`
            : `${res === 'left' ? leftLabel : res === 'right' ? rightLabel : 'TIE'} WINS! +৳${payout}`
        );
      } else {
        setStatusMsg(
          language === 'bn'
            ? `ফলাফল: ${res === 'left' ? leftLabel : res === 'right' ? rightLabel : 'TIE'}`
            : `Winner: ${res === 'left' ? leftLabel : res === 'right' ? rightLabel : 'TIE'}`
        );
      }
    }, 550);
  };

  const renderCardBox = (title: string, card: DrawnCard | null, isWin: boolean) => (
    <div
      className={`rounded-xl p-3 bg-[#092C23] border-2 flex flex-col items-center justify-center transition-all ${
        isWin
          ? 'border-amber-400 shadow-[0_0_20px_rgba(250,204,21,0.5)]'
          : 'border-emerald-500/30'
      }`}
    >
      <span className="text-[10px] font-display font-bold tracking-widest text-amber-200 mb-2">
        {title}
      </span>
      <div
        className={`w-16 h-24 rounded-lg bg-white border-2 border-amber-300 shadow-lg flex flex-col items-center justify-center ${
          dealing ? 'animate-pulse' : ''
        }`}
      >
        {card ? (
          <>
            <span
              className={`font-display font-extrabold text-xl leading-none ${
                card.red ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {card.rank}
            </span>
            <span
              className={`text-2xl leading-none mt-1 ${
                card.red ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {card.suit}
            </span>
          </>
        ) : (
          <div className="w-11 h-18 rounded bg-gradient-to-br from-[#7F1D1D] to-[#450A0A] border border-amber-400/70 flex items-center justify-center">
            <span className="font-display font-extrabold text-xs text-amber-300">J9</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-md rounded-2xl bg-[#071E19] text-white shadow-[0_0_32px_rgba(245,158,11,0.35)] border-2 border-amber-400/55 overflow-hidden flex flex-col max-h-[94vh]">
      {/* VIP Header */}
      <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#2D0C14] via-[#4A121D] to-[#2D0C14] border-b border-amber-400/40 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="font-display font-extrabold text-sm sm:text-base text-amber-200 truncate">
            {game.title} · VIP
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

      {/* Neon Casino Felt Table */}
      <div className="p-3.5 space-y-3 bg-[radial-gradient(circle_at_center,#104A3B_0%,#06211B_100%)] flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 gap-3">
          {renderCardBox(leftLabel, cards.left, winner === 'left')}
          {renderCardBox(rightLabel, cards.right, winner === 'right')}
        </div>

        {/* Betting Zones */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => placeSpot('left')}
            className="relative rounded-xl bg-sky-900/60 hover:bg-sky-800/70 border border-sky-400/50 py-3 px-2 text-center shadow"
          >
            <div className="font-display font-extrabold text-xs text-sky-200">{leftLabel}</div>
            <div className="text-[10px] text-sky-300/80">1 : 1</div>
            {bets.left > 0 && (
              <span className="mt-1 inline-block px-2 py-0.5 rounded-full bg-amber-400 text-black font-display font-bold text-[10px]">
                ৳{bets.left}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => placeSpot('tie')}
            className="relative rounded-xl bg-emerald-900/60 hover:bg-emerald-800/70 border border-emerald-400/50 py-3 px-2 text-center shadow"
          >
            <div className="font-display font-extrabold text-xs text-emerald-200">TIE</div>
            <div className="text-[10px] text-emerald-300/80">1 : 8</div>
            {bets.tie > 0 && (
              <span className="mt-1 inline-block px-2 py-0.5 rounded-full bg-amber-400 text-black font-display font-bold text-[10px]">
                ৳{bets.tie}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => placeSpot('right')}
            className="relative rounded-xl bg-rose-900/60 hover:bg-rose-800/70 border border-rose-400/50 py-3 px-2 text-center shadow"
          >
            <div className="font-display font-extrabold text-xs text-rose-200">{rightLabel}</div>
            <div className="text-[10px] text-rose-300/80">1 : 0.95</div>
            {bets.right > 0 && (
              <span className="mt-1 inline-block px-2 py-0.5 rounded-full bg-amber-400 text-black font-display font-bold text-[10px]">
                ৳{bets.right}
              </span>
            )}
          </button>
        </div>

        {/* Bead Road Scoreboard */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {beadRoad.map((b, i) => (
            <span
              key={i}
              className={`w-6 h-6 rounded-full font-display font-extrabold text-[10px] flex items-center justify-center shrink-0 ${
                b === 'L'
                  ? 'bg-sky-500 text-white'
                  : b === 'R'
                  ? 'bg-rose-500 text-white'
                  : 'bg-emerald-500 text-white'
              }`}
            >
              {b === 'L' ? leftLabel[0] : b === 'R' ? rightLabel[0] : 'T'}
            </span>
          ))}
        </div>

        {statusMsg && (
          <div className="rounded-lg bg-black/45 border border-amber-400/40 px-3 py-1.5 text-center text-xs font-bold text-amber-300">
            {statusMsg}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5">
            {[20, 50, 100, 500].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setChip(v)}
                className={`px-2 py-1.5 rounded-lg text-xs font-display font-bold tabular-nums ${
                  chip === v
                    ? 'bg-amber-400 text-[#071E19] shadow-[0_0_10px_rgba(250,204,21,0.55)]'
                    : 'bg-white/10 text-amber-100'
                }`}
              >
                ৳{v}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBets({ left: 0, tie: 0, right: 0 })}
              className="px-2.5 py-1.5 rounded-lg bg-white/10 text-xs text-slate-200"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleDeal}
              disabled={dealing}
              className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#071E19] font-display font-extrabold text-xs shadow-lg disabled:opacity-55"
            >
              {dealing ? '...' : 'DEAL'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
