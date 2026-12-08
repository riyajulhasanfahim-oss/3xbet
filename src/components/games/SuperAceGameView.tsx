import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crown,
  Flame,
  Gift,
  RotateCw,
  Settings,
  Sparkles,
  Trophy,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { SoundToggleButton, WinBurstBanner } from './ArcadeEffects';
import {
  CardBackArt,
  BuyBonusGemSvg,
  SuperAceCardArt,
  SuperAceLogoSvg,
  SuperAceSymbolId,
} from './SuperAceCardArt';

interface SuperAceGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

interface GridCell {
  uid: number;
  symbolId: SuperAceSymbolId;
  isGolden: boolean;
  isWinning?: boolean;
  justTransformed?: boolean;
}

type DrawerPanelId =
  | 'backpack'
  | 'mission'
  | 'winmore'
  | 'tournament'
  | 'highlights'
  | 'bell'
  | null;

const SKIP_INTRO_KEY = '3xbet_superace_skip_intro';

const BASE_MULTS = [1, 2, 3, 5];
const FREE_MULTS = [2, 4, 6, 10];
const BET_LEVELS = [1, 2, 3, 5, 10, 20, 50, 100];

const REGULAR_POOL: Array<{ id: SuperAceSymbolId; weight: number }> = [
  { id: 'ace', weight: 10 },
  { id: 'king', weight: 11 },
  { id: 'queen', weight: 12 },
  { id: 'jack', weight: 13 },
  { id: 'spade', weight: 15 },
  { id: 'heart', weight: 15 },
  { id: 'diamond', weight: 16 },
  { id: 'club', weight: 16 },
];

const PAYOUT_TABLE: Record<string, Record<number, number>> = {
  ace: { 3: 0.8, 4: 2.0, 5: 4.0 },
  king: { 3: 0.6, 4: 1.5, 5: 3.0 },
  queen: { 3: 0.5, 4: 1.2, 5: 2.5 },
  jack: { 3: 0.4, 4: 1.0, 5: 2.0 },
  spade: { 3: 0.25, 4: 0.6, 5: 1.2 },
  heart: { 3: 0.25, 4: 0.6, 5: 1.2 },
  diamond: { 3: 0.2, 4: 0.5, 5: 1.0 },
  club: { 3: 0.2, 4: 0.5, 5: 1.0 },
};

const ROYAL_IDS = new Set<SuperAceSymbolId>(['ace', 'king', 'queen', 'jack']);

const INTRO_SLIDES = [
  {
    titleEn: 'Getting more combos will lead to higher multiplier.',
    titleBn: 'বেশি কম্বো পেলে মাল্টিপ্লায়ার ×10 পর্যন্ত বাড়বে!',
    badge: '×2 → ×4 → ×6 → ×10',
  },
  {
    titleEn: 'Golden Cards on reels 2–4 flip into Wild Jokers after winning!',
    titleBn: 'মাঝের রিলের গোল্ডেন কার্ড জিতলে ওয়াইল্ড জোকারে বদলে যায়!',
    badge: 'GOLDEN → JOKER',
  },
  {
    titleEn: 'Big Joker duplicates Wilds across reels for massive 1024-Way wins!',
    titleBn: 'বিগ জোকার বোর্ডে অতিরিক্ত ওয়াইল্ড ছড়িয়ে বড় জয় এনে দেয়!',
    badge: '1024 WAYS',
  },
  {
    titleEn: '3 Scatter symbols unlock 10 Free Games with ×2 ×4 ×6 ×10!',
    titleBn: '৩টি স্ক্যাটারে ফ্রি গেম এবং দ্বিগুণ মাল্টিপ্লায়ার ×10!',
    badge: 'FREE GAME',
  },
];

let uidCounter = 1;
const nextUid = () => uidCounter++;

function pickWeightedSymbol(col: number, allowScatter: boolean): GridCell {
  if (allowScatter && Math.random() < (col >= 1 && col <= 3 ? 0.055 : 0.04)) {
    return { uid: nextUid(), symbolId: 'scatter', isGolden: false };
  }
  const totalWeight = REGULAR_POOL.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * totalWeight;
  let picked: SuperAceSymbolId = 'spade';
  for (const item of REGULAR_POOL) {
    r -= item.weight;
    if (r <= 0) {
      picked = item.id;
      break;
    }
  }
  const canGolden = col >= 1 && col <= 3 && ROYAL_IDS.has(picked);
  const isGolden = canGolden && Math.random() < 0.28;
  return { uid: nextUid(), symbolId: picked, isGolden };
}

function createShowcaseGrid(): GridCell[][] {
  const colSymbols: SuperAceSymbolId[] = ['ace', 'king', 'queen', 'jack', 'spade'];
  return Array.from({ length: 4 }, (_, r) =>
    colSymbols.map((sym, c) => ({
      uid: nextUid(),
      symbolId: sym,
      isGolden: r === 0 && c === 1,
    }))
  );
}

function createRandomGrid(forceScatters = false): GridCell[][] {
  const grid: GridCell[][] = Array.from({ length: 4 }, () => []);
  for (let c = 0; c < 5; c++) {
    let hasScatter = false;
    for (let r = 0; r < 4; r++) {
      const cell = pickWeightedSymbol(c, !hasScatter);
      if (cell.symbolId === 'scatter') hasScatter = true;
      grid[r][c] = cell;
    }
  }
  if (forceScatters) {
    grid[1][0] = { uid: nextUid(), symbolId: 'scatter', isGolden: false };
    grid[2][2] = { uid: nextUid(), symbolId: 'scatter', isGolden: false };
    grid[1][4] = { uid: nextUid(), symbolId: 'scatter', isGolden: false };
  }
  return grid;
}

function evaluateWays(
  grid: GridCell[][],
  bet: number,
  multiplier: number
): {
  winAmount: number;
  winningCoords: Set<string>;
} {
  const winningCoords = new Set<string>();
  let totalWin = 0;

  const isWild = (sym: SuperAceSymbolId) =>
    sym === 'joker_small' || sym === 'joker_big';

  for (const { id: sym } of REGULAR_POOL) {
    const countsPerCol: Array<Array<[number, number]>> = [];
    for (let c = 0; c < 5; c++) {
      const matches: Array<[number, number]> = [];
      for (let r = 0; r < 4; r++) {
        const cell = grid[r][c];
        if (cell.symbolId === sym || isWild(cell.symbolId)) {
          matches.push([r, c]);
        }
      }
      if (matches.length === 0) break;
      countsPerCol.push(matches);
    }

    if (countsPerCol.length >= 3) {
      const streak = countsPerCol.length;
      const ways = countsPerCol.reduce((prod, m) => prod * m.length, 1);
      const basePay = PAYOUT_TABLE[sym]?.[streak] ?? 0.25;
      totalWin += Math.round(bet * basePay * ways * multiplier * 100) / 100;
      countsPerCol.forEach((colMatches) => {
        colMatches.forEach(([r, c]) => winningCoords.add(`${r}-${c}`));
      });
    }
  }

  return { winAmount: totalWin, winningCoords };
}

export const SuperAceGameView: React.FC<SuperAceGameViewProps> = ({
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SKIP_INTRO_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [introSlide, setIntroSlide] = useState(0);

  const [grid, setGrid] = useState<GridCell[][]>(createShowcaseGrid);
  const [betIdx, setBetIdx] = useState(1); // default Bet 2 matching Screenshot 2 & 3
  const [showBetMenu, setShowBetMenu] = useState(false);

  const [comboIdx, setComboIdx] = useState(0);
  const [freeSpinsLeft, setFreeSpinsLeft] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [cascading, setCascading] = useState(false);
  const [turbo, setTurbo] = useState(false);
  const [autoplay, setAutoplay] = useState(false);

  const [roundWin, setRoundWin] = useState(0);
  const [statusTip, setStatusTip] = useState('Up to 10x puzzle multiplier reward');
  const [muted, setMuted] = useState(false);

  // Side drawer & sub-modals
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<DrawerPanelId>(null);
  const [showBuyBonus, setShowBuyBonus] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Player stats & missions
  const [spinCount, setSpinCount] = useState(0);
  const [comboHits, setComboHits] = useState(0);
  const [missionClaimed, setMissionClaimed] = useState(false);
  const [highlights, setHighlights] = useState<Array<{ id: number; amount: number; mult: number }>>(
    []
  );

  const unmountedRef = useRef(false);
  const balanceRef = useRef(balance);
  const autoplayRef = useRef(autoplay);
  const freeSpinsRef = useRef(freeSpinsLeft);
  const turboRef = useRef(turbo);
  const mutedRef = useRef(muted);
  balanceRef.current = balance;
  autoplayRef.current = autoplay;
  freeSpinsRef.current = freeSpinsLeft;
  turboRef.current = turbo;
  mutedRef.current = muted;

  useEffect(() => {
    return () => {
      unmountedRef.current = true;
    };
  }, []);

  const bet = BET_LEVELS[betIdx];
  const buyBonusCost = bet * 25;
  const activeMults = freeSpinsLeft > 0 ? FREE_MULTS : BASE_MULTS;
  const playerLevel = Math.floor(spinCount / 5);

  const waitMs = (ms: number) =>
    new Promise<void>((resolve) => window.setTimeout(resolve, ms));

  const handleContinueIntro = () => {
    playArcadeSound('chip', muted);
    if (dontShowAgain) {
      try {
        localStorage.setItem(SKIP_INTRO_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }
    setShowIntro(false);
  };

  const runSpinCycle = async (isBuyBonus = false) => {
    if (spinning || cascading) return;

    const isFree = !isBuyBonus && freeSpinsRef.current > 0;
    const cost = isBuyBonus ? buyBonusCost : isFree ? 0 : bet;

    if (!isFree && balanceRef.current < cost) {
      setAutoplay(false);
      setStatusTip(language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient balance!');
      return;
    }

    setShowBetMenu(false);
    setShowBuyBonus(false);
    if (cost > 0) onUpdateBalance(-cost);
    if (isFree) setFreeSpinsLeft((s) => Math.max(0, s - 1));

    setSpinning(true);
    setRoundWin(0);
    setComboIdx(0);
    setSpinCount((n) => n + 1);
    playArcadeSound('spin', mutedRef.current);

    await waitMs(turboRef.current ? 190 : 380);
    if (unmountedRef.current) return;

    let currentGrid = createRandomGrid(isBuyBonus);
    setGrid(currentGrid);
    setSpinning(false);
    setCascading(true);

    const multPool = isFree || isBuyBonus ? FREE_MULTS : BASE_MULTS;
    let step = 0;
    let accumulatedWin = 0;

    // Cascading win loop
    while (!unmountedRef.current) {
      const currentMult = multPool[Math.min(step, 3)];
      const { winAmount, winningCoords } = evaluateWays(currentGrid, bet, currentMult);

      if (winningCoords.size === 0) break;

      // Mark winning cards visibly
      const markedGrid = currentGrid.map((row, r) =>
        row.map((cell, c) =>
          winningCoords.has(`${r}-${c}`) ? { ...cell, isWinning: true } : cell
        )
      );
      setGrid(markedGrid);
      setComboIdx(Math.min(step, 3));

      accumulatedWin = Math.round((accumulatedWin + winAmount) * 100) / 100;
      setRoundWin(accumulatedWin);
      onUpdateBalance(winAmount);
      setComboHits((h) => h + 1);
      playArcadeSound(winAmount >= bet * 6 ? 'bigwin' : 'win', mutedRef.current);
      setStatusTip(
        language === 'bn'
          ? `কম্বো ×${currentMult} জয়! +৳${winAmount.toFixed(2)}`
          : `Combo ×${currentMult} Win! +৳${winAmount.toFixed(2)}`
      );

      await waitMs(turboRef.current ? 260 : 520);
      if (unmountedRef.current) return;

      // Golden Card -> Wild Joker transformation + collapse & refill
      const nextGrid: GridCell[][] = Array.from({ length: 4 }, () => []);
      let spawnedBigJoker = false;

      for (let c = 0; c < 5; c++) {
        const survivingCol: GridCell[] = [];
        for (let r = 3; r >= 0; r--) {
          const cell = markedGrid[r][c];
          if (winningCoords.has(`${r}-${c}`)) {
            if (cell.isGolden) {
              const isBig = Math.random() < 0.25;
              if (isBig) spawnedBigJoker = true;
              survivingCol.push({
                uid: nextUid(),
                symbolId: isBig ? 'joker_big' : 'joker_small',
                isGolden: false,
                justTransformed: true,
              });
            }
          } else {
            survivingCol.push({ ...cell, isWinning: false, justTransformed: false });
          }
        }
        while (survivingCol.length < 4) {
          survivingCol.push(pickWeightedSymbol(c, false));
        }
        // survivingCol[0] is bottom row (row 3)
        for (let r = 0; r < 4; r++) {
          nextGrid[3 - r][c] = survivingCol[r];
        }
      }

      // Big Joker duplicates 1–2 small jokers on middle reels
      if (spawnedBigJoker) {
        const rRand = Math.floor(Math.random() * 4);
        const cRand = 1 + Math.floor(Math.random() * 3);
        if (nextGrid[rRand][cRand].symbolId !== 'scatter') {
          nextGrid[rRand][cRand] = {
            uid: nextUid(),
            symbolId: 'joker_small',
            isGolden: false,
            justTransformed: true,
          };
        }
      }

      currentGrid = nextGrid;
      setGrid(currentGrid);
      step++;
      await waitMs(turboRef.current ? 220 : 380);
    }

    if (unmountedRef.current) return;

    if (accumulatedWin > 0) {
      const finalMult = multPool[Math.min(Math.max(step - 1, 0), 3)];
      setHighlights((prev) => [
        { id: Date.now(), amount: accumulatedWin, mult: finalMult },
        ...prev.slice(0, 9),
      ]);
    }

    // Check Scatters (3+ Scatters trigger 10 Free Games)
    const scatterCount = currentGrid.flat().filter((c) => c.symbolId === 'scatter').length;
    if (scatterCount >= 3 || isBuyBonus) {
      const bonusSpins = isBuyBonus || freeSpinsRef.current === 0 ? 10 : 5;
      setFreeSpinsLeft((s) => s + bonusSpins);
      playArcadeSound('bigwin', mutedRef.current);
      setStatusTip(
        language === 'bn'
          ? `ফ্রি গেম চালু! ${bonusSpins} ফ্রি স্পিন (×2 থেকে ×10)!`
          : `FREE GAME! +${bonusSpins} Free Spins (×2 to ×10)!`
      );
    } else if (accumulatedWin === 0) {
      setStatusTip('Up to 10x puzzle multiplier reward');
    }

    setCascading(false);

    if (autoplayRef.current && !unmountedRef.current) {
      await waitMs(turboRef.current ? 220 : 480);
      if (autoplayRef.current && !unmountedRef.current) {
        void runSpinCycle(false);
      }
    }
  };

  // Trigger autoplay automatically when turned on while idle
  useEffect(() => {
    if (autoplay && !spinning && !cascading && !showIntro) {
      const t = window.setTimeout(() => {
        if (autoplayRef.current) {
          void runSpinCycle(false);
        }
      }, 220);
      return () => window.clearTimeout(t);
    }
  }, [autoplay]);

  // ---------------------------------------------------------------------------
  // INTRO SPLASH SCREEN (Matches Screenshot 1)
  // ---------------------------------------------------------------------------
  if (showIntro) {
    const activeSlide = INTRO_SLIDES[introSlide];
    return (
      <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(163,230,53,0.45)] border-2 border-lime-300/70 relative flex flex-col max-h-[94vh] bg-[radial-gradient(circle_at_50%_45%,#D9F99D_0%,#84CC16_38%,#3F6212_85%,#1A2E05_100%)] text-white">
        {/* Sunburst Radial Beams */}
        <div
          className="absolute inset-0 pointer-events-none opacity-35"
          style={{
            background:
              'repeating-conic-gradient(from 0deg at 50% 45%, rgba(254,240,138,0.28) 0deg 10deg, transparent 10deg 22deg)',
          }}
          aria-hidden="true"
        />

        {/* Floating Golden Coins */}
        <span
          className="absolute top-3 left-3 w-11 h-11 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 border-2 border-yellow-100 shadow-lg flex items-center justify-center font-display font-black text-amber-900 text-xl -rotate-12 pointer-events-none"
          aria-hidden="true"
        >
          $
        </span>
        <span
          className="absolute top-10 right-2 w-12 h-12 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 border-2 border-yellow-100 shadow-lg flex items-center justify-center font-display font-black text-amber-900 text-2xl rotate-12 pointer-events-none"
          aria-hidden="true"
        >
          $
        </span>
        <span
          className="absolute bottom-24 right-4 w-11 h-11 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 border-2 border-yellow-100 shadow-lg flex items-center justify-center font-display font-black text-amber-900 text-xl -rotate-12 pointer-events-none"
          aria-hidden="true"
        >
          $
        </span>

        {/* Top Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-lg bg-black/40 hover:bg-black/60 flex items-center justify-center text-white"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Intro Body */}
        <div className="relative z-10 px-4 pt-5 pb-4 flex flex-col items-center justify-between flex-1 overflow-y-auto">
          <div className="text-center space-y-1.5">
            <SuperAceLogoSvg className="h-10 mx-auto" />
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-white/95 drop-shadow">
              <span>Volatility:</span>
              <span className="tracking-tight text-sm" aria-label="Volatility 2 out of 5">
                🌶️🌶️<span className="opacity-35 grayscale">🌶️🌶️🌶️</span>
              </span>
            </div>
          </div>

          {/* Feature Carousel */}
          <div className="w-full my-3 flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={() => {
                playArcadeSound('chip', muted);
                setIntroSlide((s) => (s - 1 + INTRO_SLIDES.length) % INTRO_SLIDES.length);
              }}
              aria-label="Previous slide"
              className="w-8 h-12 flex items-center justify-center text-yellow-200 hover:text-white shrink-0"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="flex-1 flex flex-col items-center">
              <div className="relative w-full max-w-[238px] rounded-lg border-2 border-teal-900 bg-[#0A313A] p-1.5 shadow-[0_10px_24px_rgba(0,0,0,0.45)]">
                <div className="grid grid-cols-5 gap-1">
                  {createShowcaseGrid()
                    .slice(0, 3)
                    .map((row, r) =>
                      row.map((cell, c) => (
                        <div
                          key={`${r}-${c}`}
                          className={`aspect-[3/4] rounded bg-white border ${
                            r === 0 && c === 1
                              ? 'border-amber-400 bg-amber-100'
                              : 'border-slate-300'
                          } overflow-hidden`}
                        >
                          {r === 1 && c === 1 ? (
                            <CardBackArt />
                          ) : r === 2 && c === 4 ? (
                            <CardBackArt />
                          ) : (
                            <SuperAceCardArt symbolId={cell.symbolId} isGolden={r === 0 && c === 1} />
                          )}
                        </div>
                      ))
                    )}
                </div>

                {/* Combo Multiplier Callouts matching Screenshot 1 */}
                {introSlide === 0 ? (
                  <div className="pointer-events-none">
                    <span className="absolute bottom-2 left-2 font-display font-black text-xl text-yellow-300 drop-shadow-[0_2px_2px_#B91C1C]">
                      ×2
                    </span>
                    <span className="absolute bottom-2 left-14 font-display font-black text-xl text-yellow-300 drop-shadow-[0_2px_2px_#B91C1C]">
                      ×4
                    </span>
                    <span className="absolute top-12 right-12 font-display font-black text-2xl text-yellow-300 drop-shadow-[0_2px_2px_#B91C1C]">
                      ×6
                    </span>
                    <span className="absolute top-2 right-2 font-display font-black text-3xl text-yellow-300 drop-shadow-[0_3px_3px_#B91C1C]">
                      ×10
                    </span>
                  </div>
                ) : (
                  <div className="mt-1.5 text-center">
                    <span className="inline-block px-2.5 py-0.5 rounded bg-gradient-to-r from-amber-400 to-orange-500 text-[#1F0F03] font-display font-black text-xs shadow">
                      {activeSlide.badge}
                    </span>
                  </div>
                )}
              </div>

              <p className="mt-2.5 text-center text-xs sm:text-sm font-semibold text-white drop-shadow max-w-[260px] leading-snug">
                {language === 'bn' ? activeSlide.titleBn : activeSlide.titleEn}
              </p>

              {/* Pagination Dots */}
              <div className="flex items-center gap-1.5 mt-2">
                {INTRO_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setIntroSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      introSlide === idx ? 'bg-lime-200 scale-110' : 'bg-white/35'
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playArcadeSound('chip', muted);
                setIntroSlide((s) => (s + 1) % INTRO_SLIDES.length);
              }}
              aria-label="Next slide"
              className="w-8 h-12 flex items-center justify-center text-yellow-200 hover:text-white shrink-0"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Continue Button & Checkbox */}
          <div className="w-full flex flex-col items-center gap-2 mt-1">
            <button
              type="button"
              onClick={handleContinueIntro}
              className="w-44 py-2 rounded-lg bg-gradient-to-b from-[#65C438] via-[#3A9D23] to-[#1D6A0E] border-2 border-[#C8F79A] text-white font-display font-bold text-lg shadow-[0_6px_18px_rgba(0,0,0,0.45)] hover:brightness-110 active:scale-95 transition-all"
            >
              {language === 'bn' ? 'চালিয়ে যান' : 'Continue'}
            </button>

            <label className="flex items-center gap-2 text-xs font-medium text-white/95 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="w-4 h-4 accent-lime-400 rounded"
              />
              <span>
                {language === 'bn' ? 'পরবর্তীতে আর দেখাবেন না' : "Don't show next time"}
              </span>
            </label>
          </div>

          {/* Bottom Certification Strip matching Screenshot 1 */}
          <div className="mt-3 pt-2 border-t border-white/15 w-full text-center space-y-1">
            <div className="flex items-center justify-center gap-3 text-[11px] font-display font-bold text-white/90">
              <span className="text-amber-300 font-black tracking-wider">3XBET × JILI</span>
              <span>MGA</span>
              <span className="italic">ga</span>
              <span className="text-[9px] leading-tight text-left">
                Gaming Labs
                <br />
                Certified RNG
              </span>
            </div>
            <p className="text-[9px] text-white/75 tracking-wide">
              3XBET.COM 2026 © JILI® ALL RIGHTS RESERVED
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // MAIN PLAYABLE SUPER ACE SCREEN (Exact match to Screenshots 2 & 3)
  // ---------------------------------------------------------------------------
  return (
    <div
      className="w-full max-w-md rounded-2xl text-white shadow-[0_0_45px_rgba(245,158,11,0.45)] border-2 border-amber-500/70 overflow-hidden flex flex-col max-h-[94vh] relative"
      style={{
        backgroundColor: '#131126',
        backgroundImage:
          'radial-gradient(circle at 25% 20%, rgba(79,70,229,0.12) 0%, transparent 45%), radial-gradient(circle at 75% 80%, rgba(139,92,246,0.10) 0%, transparent 45%)',
      }}
    >
      {/* Left Semi-Transparent JILI Sidebar Drawer (Overlays column 1 like Screenshot 2) */}
      {drawerOpen && (
        <>
          <div
            className="absolute inset-y-0 left-0 z-40 w-[78px] bg-black/78 backdrop-blur-xs border-r border-white/15 flex flex-col items-center py-2 px-1 justify-between animate-jaya-win-pop"
          >
            <div className="w-full flex flex-col items-center gap-1.5">
              <span className="font-display font-black text-base tracking-wide bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#D97706] bg-clip-text text-transparent drop-shadow">
                JILI
              </span>

              {(
                [
                  { id: 'backpack', label: 'Backpack', icon: Briefcase, color: 'text-amber-300' },
                  { id: 'mission', label: 'Mission', icon: CheckSquare, color: 'text-lime-300' },
                  { id: 'winmore', label: 'WIN MORE', icon: Gift, color: 'text-rose-400' },
                  { id: 'tournament', label: 'Tournament', icon: Trophy, color: 'text-yellow-300' },
                  { id: 'highlights', label: 'HIGHLIGHTS', icon: Sparkles, color: 'text-amber-200' },
                  { id: 'bell', label: 'JILI Bell', icon: Bell, color: 'text-amber-400' },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playArcadeSound('chip', muted);
                      setActivePanel(item.id);
                      setDrawerOpen(false);
                    }}
                    className="w-full py-1 rounded-lg hover:bg-white/10 flex flex-col items-center gap-0.5 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-full bg-black/70 border border-amber-400/35 flex items-center justify-center shadow-inner">
                      <Icon className={`w-4 h-4 ${item.color}`} />
                    </div>
                    <span className="text-[9px] font-bold text-amber-100 leading-tight text-center tracking-tight">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Attached Wood Bookmark Tab on Right Edge of Open Drawer */}
          <button
            type="button"
            onClick={() => {
              playArcadeSound('chip', muted);
              setDrawerOpen(false);
            }}
            aria-label="Close JILI drawer"
            className="absolute left-[78px] top-[98px] z-40 w-6 h-12 rounded-r-lg bg-gradient-to-b from-[#5A3E1B] to-[#3B250C] border border-amber-400/75 flex items-center justify-center text-amber-200 shadow-lg hover:brightness-110"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Top Dark Damask Wallpaper Zone */}
      <div className="px-3 pt-2 pb-1.5 flex items-start justify-between relative shrink-0 min-h-[60px]">
        {/* Top-left subtle utility controls + Free Game badge */}
        <div className="flex items-center gap-1.5 z-20">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-7 h-7 rounded-lg bg-black/40 hover:bg-black/65 border border-white/15 flex items-center justify-center text-white/90"
          >
            <X className="w-4 h-4" />
          </button>
          <SoundToggleButton muted={muted} onToggle={() => setMuted((m) => !m)} />
          {freeSpinsLeft > 0 && (
            <span className="px-2 py-0.5 rounded bg-emerald-600 border border-emerald-300 text-[10px] font-display font-bold text-white animate-pulse">
              FREE {freeSpinsLeft}
            </span>
          )}
        </div>

        {/* Top-right Faceted Ruby Octagon BUY BONUS Gem */}
        <button
          type="button"
          onClick={() => {
            playArcadeSound('chip', muted);
            setShowBuyBonus(true);
          }}
          disabled={spinning || cascading}
          aria-label="Buy Bonus"
          className="relative z-20 -mt-0.5 hover:scale-105 active:scale-95 transition-transform disabled:opacity-55 drop-shadow-[0_0_12px_rgba(239,68,68,0.65)]"
        >
          <BuyBonusGemSvg className="w-13 h-11" />
        </button>
      </div>

      {/* Horizontal Mahogany Wood Beam + Maroon Velvet SuperAce Arch */}
      <div className="relative shrink-0">
        {/* Wood Plank Trim */}
        <div
          className="h-5 w-full bg-gradient-to-b from-[#6B2F18] via-[#4C1D0B] to-[#321005] border-y border-[#8C4626]/60 shadow-inner"
          aria-hidden="true"
        />

        {/* Curved Red-Mahogany Arch holding SuperAce + Multiplier Bar */}
        <div className="bg-[radial-gradient(circle_at_top,#6B1C0E_0%,#3D0F07_65%,#240804_100%)] pt-1 pb-2 px-3 relative border-b border-amber-500/40">
          {/* Closed Left Bookmark Tab */}
          {!drawerOpen && (
            <button
              type="button"
              onClick={() => {
                playArcadeSound('chip', muted);
                setDrawerOpen(true);
              }}
              aria-label="Open JILI menu"
              className="absolute left-0 -top-2 z-30 bg-gradient-to-b from-[#5A3E1B] to-[#3B250C] border border-amber-400/75 rounded-r-lg px-1.5 py-2 flex flex-col items-center gap-0.5 text-amber-300 hover:brightness-110 shadow-md"
            >
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[8px] font-display font-black leading-none">JILI</span>
            </button>
          )}

          <SuperAceLogoSvg className="h-7 sm:h-8 mx-auto" />

          {/* Glowing Gold Multiplier Bar: x1 x2 x3 x5 (Free Game: x2 x4 x6 x10) */}
          <div
            className={`mt-1 mx-auto max-w-[264px] rounded-full border px-4 py-0.5 flex items-center justify-around shadow-[0_4px_14px_rgba(0,0,0,0.5)] ${
              freeSpinsLeft > 0
                ? 'bg-gradient-to-b from-[#FDE047] via-[#F59E0B] to-[#B45309] border-yellow-200'
                : 'bg-gradient-to-b from-[#FDE68A] via-[#D6A849] to-[#8C5E14] border-amber-100/70'
            }`}
          >
            {activeMults.map((m, idx) => {
              const isActive = idx === comboIdx;
              return (
                <span
                  key={m}
                  className={`font-display font-black text-lg leading-none transition-transform tabular-nums ${
                    isActive
                      ? 'text-[#FFFBEB] scale-120 drop-shadow-[0_0_6px_#DC2626]'
                      : 'text-[#241304]/85'
                  }`}
                >
                  ×{m}
                </span>
              );
            })}
          </div>
        </div>

        {/* 5 Recessed Metallic Card Shoe Dispensers */}
        <div className="relative bg-[#152028] px-2 pt-0.5 pb-1 border-b border-teal-900/90">
          <div className="grid grid-cols-5 gap-1">
            {Array.from({ length: 5 }).map((_, colIdx) => (
              <div
                key={colIdx}
                className={`h-5 rounded-t border border-slate-500/70 relative overflow-hidden flex items-end justify-center ${
                  colIdx === 4
                    ? 'bg-gradient-to-b from-[#991B1B] via-[#7F1D1D] to-[#450A0A]'
                    : 'bg-gradient-to-b from-[#CBD5E1] via-[#94A3B8] to-[#64748B]'
                }`}
              >
                {/* Stacked card edge lines */}
                <div className="w-5 h-2.5 rounded-t-sm bg-black/55 border-x border-t border-white/25" />
              </div>
            ))}
          </div>
          {/* Floating Tip Toast matching Screenshot 3 */}
          <div className="mt-0.5 text-center text-[10px] font-semibold text-amber-100/95 truncate drop-shadow">
            {statusTip}
          </div>
        </div>
      </div>

      {/* 5x4 Playing Cards on Deep Teal Casino Felt */}
      <div className="relative px-2 py-1.5 bg-[radial-gradient(circle_at_center,#125360_0%,#08323B_100%)] flex-1 overflow-y-auto flex flex-col justify-center">
        {roundWin > 0 && !spinning && !cascading && (
          <div className="mb-1.5">
            <WinBurstBanner
              amount={roundWin}
              label={
                language === 'bn'
                  ? `মোট জয় (×${activeMults[comboIdx]})`
                  : `TOTAL WIN (×${activeMults[comboIdx]})`
              }
            />
          </div>
        )}

        <div className="grid grid-cols-5 gap-1">
          {grid.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              const isGolden = cell.isGolden;
              const isWin = Boolean(cell.isWinning);
              const isWild = cell.symbolId === 'joker_small' || cell.symbolId === 'joker_big';

              return (
                <div
                  key={`${rIdx}-${cIdx}-${cell.uid}`}
                  className={`aspect-[3/4] rounded-[4px] border relative overflow-hidden shadow-sm transition-transform duration-150 ${
                    spinning ? 'animate-pulse scale-95' : ''
                  } ${
                    isWin
                      ? 'border-yellow-300 ring-2 ring-amber-300 scale-[1.03] shadow-[0_0_16px_rgba(253,224,71,0.95)] bg-gradient-to-b from-[#FFFBEB] to-[#FDE047]'
                      : isGolden
                      ? 'border-2 border-[#F59E0B] bg-gradient-to-b from-[#FEF9C3] via-[#FDE68A] to-[#F59E0B] shadow-[0_0_10px_rgba(245,158,11,0.55)]'
                      : isWild
                      ? 'border-2 border-amber-300 shadow-[0_0_14px_rgba(245,158,11,0.75)]'
                      : 'border-[#0B2229] bg-gradient-to-b from-[#FFFFFF] via-[#F1F5F9] to-[#CBD5E1]'
                  }`}
                >
                  {/* Gold corner notches on Golden Card matching Screenshot 2 & 3 */}
                  {isGolden && !isWin && (
                    <>
                      <span
                        className="absolute top-0 right-0 w-2 h-2 bg-amber-300 rotate-45 translate-x-1 -translate-y-1 pointer-events-none"
                        aria-hidden="true"
                      />
                      <span
                        className="absolute bottom-0 left-0 w-2 h-2 bg-amber-400 rotate-45 -translate-x-1 translate-y-1 pointer-events-none"
                        aria-hidden="true"
                      />
                    </>
                  )}
                  {(isGolden || isWin || cell.justTransformed) && (
                    <div
                      className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-jaya-shimmer pointer-events-none"
                      aria-hidden="true"
                    />
                  )}
                  <SuperAceCardArt symbolId={cell.symbolId} isGolden={isGolden} />
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Curved Gold Rim + Bottom Mahogany Deck + Dark Damask Control Area (Matches Screenshot 2 & 3) */}
      <div className="relative shrink-0 bg-[#121024]">
        {/* WIN readout bar sitting right above the curved mahogany arch */}
        <div className="bg-[#083038] pt-1 pb-2 flex items-center justify-center gap-4 text-xs">
          <span className="font-display font-extrabold text-[#FACC15] tracking-wider">WIN</span>
          <span className="font-display font-extrabold text-sm text-white tabular-nums">
            {roundWin.toFixed(3)}
          </span>
        </div>

        {/* Curved Mahogany Wood Lip */}
        <div className="-mt-2 rounded-t-[50%_18px] border-t-2 border-[#D4AF37] bg-gradient-to-b from-[#5A2411] via-[#3E160A] to-[#171226] px-3 pt-2 pb-2.5 space-y-1.5 relative">
          {/* Bet Selector Popover */}
          {showBetMenu && (
            <div className="absolute bottom-24 left-3 z-30 w-56 rounded-xl bg-[#1F0F08]/95 border border-amber-400/70 p-2.5 shadow-2xl">
              <div className="flex items-center justify-between text-xs font-bold text-amber-200 mb-2">
                <span>{language === 'bn' ? 'বেট সিলেক্ট করুন' : 'Select Bet'}</span>
                <button type="button" onClick={() => setShowBetMenu(false)} className="text-white/70">
                  ×
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {BET_LEVELS.map((val, i) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      playArcadeSound('chip', muted);
                      setBetIdx(i);
                      setShowBetMenu(false);
                    }}
                    className={`py-1.5 rounded-lg text-xs font-display font-bold tabular-nums ${
                      betIdx === i
                        ? 'bg-amber-400 text-[#2B1204]'
                        : 'bg-white/10 text-amber-100 hover:bg-white/20'
                    }`}
                  >
                    ৳{val}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 5-Button Control Row matching exact Screenshot 2 & 3 spacing */}
          <div className="flex items-center justify-between gap-2">
            {/* Far Left: Settings Gear */}
            <button
              type="button"
              onClick={() => {
                playArcadeSound('chip', muted);
                setShowSettings(true);
              }}
              aria-label="Game Settings & Rules"
              className="w-10 h-10 rounded-full bg-[#3A2838]/75 border border-white/15 text-slate-300 hover:text-white flex items-center justify-center shadow"
            >
              <Settings className="w-5 h-5" />
            </button>

            {/* Left-Center: Bet Coin Button */}
            <button
              type="button"
              disabled={spinning || cascading}
              onClick={() => {
                playArcadeSound('chip', muted);
                setShowBetMenu((v) => !v);
              }}
              className="flex flex-col items-center gap-0.5 text-slate-200 hover:text-amber-300 disabled:opacity-55"
            >
              <div className="w-9 h-9 rounded-full bg-[#4A3248] border border-white/20 flex items-center justify-center shadow">
                <Coins className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="text-[10px] font-display font-bold tabular-nums">
                Bet <strong className="text-xs text-white">{bet}</strong>
              </span>
            </button>

            {/* Center: Large 3D Golden JILI Spin Button */}
            <button
              type="button"
              onClick={() => void runSpinCycle(false)}
              disabled={spinning || cascading}
              className="relative w-[70px] h-[70px] -mt-2 rounded-full bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#B45309] border-[3px] border-[#FDE68A] shadow-[0_0_24px_rgba(250,204,21,0.75)] flex items-center justify-center active:scale-95 transition-transform disabled:opacity-65"
            >
              <RotateCw
                className={`w-12 h-12 text-white/75 absolute ${
                  spinning || cascading ? 'animate-spin' : ''
                }`}
              />
              <span className="relative z-10 font-display font-black text-xs text-[#F59E0B] drop-shadow-[0_1px_1px_#451A03]">
                {freeSpinsLeft > 0 ? `FREE ${freeSpinsLeft}` : spinning || cascading ? '...' : 'JILI'}
              </span>
            </button>

            {/* Right-Center: Autoplay Button */}
            <button
              type="button"
              onClick={() => {
                playArcadeSound('chip', muted);
                setAutoplay((a) => !a);
              }}
              className="flex flex-col items-center gap-0.5"
            >
              <div
                className={`w-9 h-9 rounded-full border flex items-center justify-center shadow transition-all ${
                  autoplay
                    ? 'bg-emerald-500 border-emerald-200 text-[#052E16] shadow-[0_0_14px_rgba(16,185,129,0.75)]'
                    : 'bg-[#4A3248] border-amber-300/40 text-amber-300'
                }`}
              >
                <RotateCw className={`w-4 h-4 ${autoplay ? 'animate-spin' : ''}`} />
              </div>
              <span className="text-[8px] text-slate-400 whitespace-nowrap">
                {autoplay ? 'Auto ON' : 'Tap to autoplay'}
              </span>
            </button>

            {/* Far Right: Turbo Lightning Button */}
            <button
              type="button"
              onClick={() => {
                playArcadeSound('chip', muted);
                setTurbo((t) => !t);
              }}
              className="flex flex-col items-center gap-0.5"
            >
              <div
                className={`w-9 h-9 rounded-full border flex items-center justify-center shadow transition-all ${
                  turbo
                    ? 'bg-amber-400 border-white text-[#2D140E] shadow-[0_0_14px_rgba(250,204,21,0.8)]'
                    : 'bg-[#4A3248] border-amber-300/40 text-amber-300'
                }`}
              >
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <span
                className={`w-6 h-1.5 rounded-full ${
                  turbo ? 'bg-amber-400' : 'bg-[#785328]'
                }`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Very Bottom Status Row: LV0 + Balance + Wi-Fi */}
          <div className="flex items-center justify-between text-xs pt-0.5">
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-[1px] rounded bg-slate-600/80 border border-slate-400/60 font-display font-bold text-[10px] text-slate-200 tracking-wider">
                LV{playerLevel}
              </span>
              <span className="text-amber-400 font-semibold">
                Balance{' '}
                <strong className="text-white font-display font-bold tabular-nums ml-1.5">
                  {balance.toFixed(3)}
                </strong>
              </span>
            </div>
            <Wifi className="w-4 h-4 text-lime-400" aria-label="Connected" />
          </div>
        </div>
      </div>

      {/* BUY BONUS MODAL */}
      {showBuyBonus && (
        <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-2xl bg-[#24110A] border-2 border-amber-400 p-4 text-center space-y-3 shadow-2xl">
            <div className="w-11 h-11 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 mx-auto flex items-center justify-center text-[#3B1707]">
              <Crown className="w-6 h-6" />
            </div>
            <h4 className="font-display font-black text-lg text-amber-300">
              {language === 'bn' ? 'ফ্রি গেম বোনাস কিনুন' : 'BUY FREE GAME'}
            </h4>
            <p className="text-xs text-amber-100/90 leading-relaxed">
              {language === 'bn'
                ? 'সরাসরি ১০টি ফ্রি স্পিন চালু করুন যেখানে ×2, ×4, ×6 এবং ×10 মাল্টিপ্লায়ার পাবেন!'
                : 'Unlock 10 instant Free Spins with guaranteed Scatters and ×2, ×4, ×6, ×10 cascade multipliers!'}
            </p>
            <div className="py-1.5 rounded-lg bg-black/40 border border-amber-400/30 font-display font-extrabold text-amber-300 tabular-nums">
              Cost: ৳{buyBonusCost} (25× Bet)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowBuyBonus(false)}
                className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
              >
                {language === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => void runSpinCycle(true)}
                className="py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white text-xs font-bold shadow"
              >
                {language === 'bn' ? 'কিনুন ও খেলুন' : 'Buy & Spin'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS / PAYTABLE MODAL */}
      {showSettings && (
        <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-2xl bg-[#1C1226] border border-amber-400/60 p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-display font-bold text-sm text-amber-300">
                SuperAce Paytable & Info
              </span>
              <button type="button" onClick={() => setShowSettings(false)} className="text-white/80">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5 text-slate-200 leading-relaxed">
              <p>
                <strong>• 1024 Ways:</strong> Match symbols on consecutive reels from left to right.
              </p>
              <p>
                <strong>• Golden Card:</strong> Appears on reels 2–4 and flips into a Joker Wild on win!
              </p>
              <p>
                <strong>• Multipliers:</strong> Base Game ×1→×2→×3→×5 · Free Game ×2→×4→×6→×10.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem(SKIP_INTRO_KEY);
                } catch {
                  // ignore
                }
                setShowSettings(false);
                setShowIntro(true);
              }}
              className="w-full py-2 rounded-lg bg-amber-400/20 border border-amber-400/50 text-amber-200 font-bold hover:bg-amber-400/30"
            >
              {language === 'bn' ? 'ইন্ট্রো স্ক্রিন আবার দেখুন' : 'View Intro Screen Again'}
            </button>
          </div>
        </div>
      )}

      {/* SIDE DRAWER FEATURE MODAL (Backpack / Mission / Tournament / Highlights / Bell) */}
      {activePanel && (
        <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-2xl bg-[#1A1328] border border-amber-400/60 p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-display font-bold text-sm text-amber-300 uppercase">
                {activePanel}
              </span>
              <button type="button" onClick={() => setActivePanel(null)} className="text-white/80">
                <X className="w-4 h-4" />
              </button>
            </div>

            {activePanel === 'mission' && (
              <div className="space-y-2.5">
                <div className="rounded-lg bg-white/5 border border-white/10 p-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-amber-200">Spin 5 Rounds</div>
                    <div className="text-[11px] text-slate-300 tabular-nums">
                      Progress: {Math.min(5, spinCount)} / 5
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={spinCount < 5 || missionClaimed}
                    onClick={() => {
                      playArcadeSound('bigwin', muted);
                      onUpdateBalance(50);
                      setMissionClaimed(true);
                    }}
                    className="px-2.5 py-1 rounded bg-emerald-500 text-white font-bold disabled:opacity-40"
                  >
                    {missionClaimed ? 'Claimed' : 'Claim ৳50'}
                  </button>
                </div>
                <div className="rounded-lg bg-white/5 border border-white/10 p-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-amber-200">Hit Cascade Combos</div>
                    <div className="text-[11px] text-slate-300 tabular-nums">
                      Combos Hit: {comboHits}
                    </div>
                  </div>
                  <Flame className="w-4 h-4 text-orange-400" />
                </div>
              </div>
            )}

            {activePanel === 'backpack' && (
              <div className="space-y-2 text-center py-1">
                <p className="text-slate-200">
                  {language === 'bn'
                    ? 'আপনার ব্যাকপ্যাকে ১টি স্বাগত ফ্রি স্পিন কার্ড রয়েছে!'
                    : 'You have 1 Welcome Free Spins Pass in your Backpack!'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    playArcadeSound('bigwin', muted);
                    setFreeSpinsLeft((s) => s + 3);
                    setActivePanel(null);
                  }}
                  className="w-full py-2 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 text-[#2B1204] font-bold"
                >
                  {language === 'bn' ? '+৩ ফ্রি স্পিন সক্রিয় করুন' : 'Activate +3 Free Spins'}
                </button>
              </div>
            )}

            {activePanel === 'highlights' && (
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {highlights.length === 0 ? (
                  <p className="text-slate-400 text-center py-3">
                    No big cascade wins logged yet in this session.
                  </p>
                ) : (
                  highlights.map((h) => (
                    <div
                      key={h.id}
                      className="rounded-lg bg-white/5 px-2.5 py-1.5 flex justify-between"
                    >
                      <span className="text-amber-300 font-bold">Combo ×{h.mult}</span>
                      <span className="font-display font-bold text-emerald-400 tabular-nums">
                        +৳{h.amount.toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {(activePanel === 'winmore' ||
              activePanel === 'tournament' ||
              activePanel === 'bell') && (
              <div className="space-y-2 text-slate-200 leading-relaxed">
                <p>
                  {activePanel === 'winmore' &&
                    'Chain cascades to escalate the multiplier from ×1 up to ×5 (or ×10 in Free Game)!'}
                  {activePanel === 'tournament' &&
                    `Your Session Rank Score: ${(comboHits * 120 + spinCount * 15).toLocaleString()} pts`}
                  {activePanel === 'bell' &&
                    '3XBET × JILI SuperAce Event: Daily 12% deposit bonus & 10x puzzle multiplier rewards active.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
