import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Briefcase,
  CheckSquare,
  ChevronLeft,
  Crown,
  Flame,
  Gift,
  Maximize2,
  Mic,
  Minimize2,
  Music,
  Settings,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Wallet,
  X,
} from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import {
  playSuperAceSfx,
  preloadSuperAceAudio,
  setSuperAceAudioState,
  speakSuperAceFemaleCallout,
  startSuperAceMusic,
  stopSuperAceMusic,
  stopSuperAceVoice,
} from '../../utils/superAceAudio';

interface SuperAceGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit?: () => void;
  onClose: () => void;
}

type SuperAceSymbolId =
  | 'ace'
  | 'king'
  | 'queen'
  | 'jack'
  | 'spade'
  | 'heart'
  | 'diamond'
  | 'club'
  | 'joker_small'
  | 'joker_big'
  | 'scatter';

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

const SUPER_ACE_IMAGE = '/assets/aistudio/Screenshot_20261212-095022_0c43604e.png';
const SUPER_ACE_INTRO_BEAMS_IMAGE = '/assets/aistudio/Screenshot_20261212-120506_8bcea960.png';

// Exact 720x1600 pixel coordinates of each real card tile in the uploaded screenshot
const CARD_SPRITE_POS: Record<
  'ace' | 'king' | 'king_golden' | 'queen' | 'jack' | 'spade',
  { x: number; y: number }
> = {
  ace: { x: 14, y: 677 },
  king_golden: { x: 155, y: 504 },
  king: { x: 155, y: 677 },
  queen: { x: 296, y: 677 },
  jack: { x: 436, y: 677 },
  spade: { x: 577, y: 677 },
};

const SPRITE_IMG_W = 720;
const SPRITE_IMG_H = 1600;
const CARD_TILE_W = 128;
const CARD_TILE_H = 147;

function getScreenshotCardStyle(
  key: 'ace' | 'king' | 'king_golden' | 'queen' | 'jack' | 'spade'
): React.CSSProperties {
  const { x, y } = CARD_SPRITE_POS[key];
  const bgSizeX = (SPRITE_IMG_W / CARD_TILE_W) * 100;
  const bgSizeY = (SPRITE_IMG_H / CARD_TILE_H) * 100;
  const bgPosX = (x / (SPRITE_IMG_W - CARD_TILE_W)) * 100;
  const bgPosY = (y / (SPRITE_IMG_H - CARD_TILE_H)) * 100;

  return {
    backgroundImage: `url("${SUPER_ACE_IMAGE}")`,
    backgroundSize: `${bgSizeX.toFixed(3)}% ${bgSizeY.toFixed(3)}%`,
    backgroundPosition: `${bgPosX.toFixed(3)}% ${bgPosY.toFixed(3)}%`,
    backgroundRepeat: 'no-repeat',
  };
}

const PhotoSlicedCard: React.FC<{
  symbolId: SuperAceSymbolId;
  isGolden?: boolean;
}> = ({ symbolId, isGolden }) => {
  if (symbolId === 'ace' || symbolId === 'king' || symbolId === 'queen' || symbolId === 'jack' || symbolId === 'spade') {
    const spriteKey = symbolId === 'king' && isGolden ? 'king_golden' : symbolId;
    return (
      <div className="relative w-full h-full" style={getScreenshotCardStyle(spriteKey)}>
        {isGolden && symbolId !== 'king' && (
          <div
            className="absolute inset-0 pointer-events-none border-2 border-[#FDE047] bg-amber-400/35 mix-blend-multiply"
            aria-hidden="true"
          />
        )}
      </div>
    );
  }

  if (symbolId === 'heart' || symbolId === 'diamond' || symbolId === 'club') {
    const suitChar = symbolId === 'heart' ? '♥' : symbolId === 'diamond' ? '♦' : '♣';
    const suitColor =
      symbolId === 'club' ? 'text-[#0F172A]' : symbolId === 'heart' ? 'text-[#DC2626]' : 'text-[#E11D48]';
    return (
      <div className="w-full h-full bg-gradient-to-b from-[#F8FAFC] via-[#E8EDF4] to-[#CBD5E1] flex items-center justify-center">
        <span className={`text-3xl sm:text-4xl leading-none select-none ${suitColor}`}>
          {suitChar}
        </span>
      </div>
    );
  }

  if (symbolId === 'joker_small' || symbolId === 'joker_big') {
    const isBig = symbolId === 'joker_big';
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center p-1 relative overflow-hidden ${
          isBig
            ? 'bg-gradient-to-b from-[#9333EA] via-[#7E22CE] to-[#4C1D95]'
            : 'bg-gradient-to-b from-[#EF4444] via-[#B91C1C] to-[#7F1D1D]'
        }`}
      >
        <div
          className="w-[74%] h-[62%] drop-shadow"
          style={{
            backgroundImage: `url("${SUPER_ACE_IMAGE}")`,
            backgroundSize: `${(720 / 60) * 100}% ${(1600 / 72) * 100}%`,
            backgroundPosition: `${(560 / (720 - 60)) * 100}% ${(423 / (1600 - 72)) * 100}%`,
            backgroundRepeat: 'no-repeat',
          }}
        />
        <span className="mt-0.5 px-1.5 py-[1px] rounded bg-gradient-to-b from-yellow-200 to-amber-500 text-[#2B0E02] font-display font-black text-[8px] sm:text-[9px] tracking-tight shadow">
          {isBig ? 'BIG WILD' : 'WILD'}
        </span>
      </div>
    );
  }

  // Scatter card matching the exact golden $ coin + red-outlined SCATTER ribbon
  return (
    <div className="w-full h-full bg-[#0A323B]/90 flex flex-col items-center justify-center relative overflow-hidden p-0.5">
      <svg viewBox="0 0 80 86" className="w-[94%] h-[94%] drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]">
        <defs>
          <radialGradient id="scCoinGrad" cx="45%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="42%" stopColor="#FACC15" />
            <stop offset="85%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#92400E" />
          </radialGradient>
        </defs>
        <circle cx="40" cy="36" r="28" fill="url(#scCoinGrad)" stroke="#FEF08A" strokeWidth="3" />
        <circle cx="40" cy="36" r="22" fill="#F59E0B" stroke="#B45309" strokeWidth="1.8" />
        <text
          x="40"
          y="46"
          textAnchor="middle"
          fill="#FFFBEB"
          stroke="#B45309"
          strokeWidth="2.2"
          paintOrder="stroke"
          fontFamily="Outfit, sans-serif"
          fontWeight="900"
          fontSize="30"
        >
          $
        </text>
        <text
          x="40"
          y="76"
          textAnchor="middle"
          fill="#FDE047"
          stroke="#991B1B"
          strokeWidth="5"
          paintOrder="stroke"
          fontFamily="Outfit, sans-serif"
          fontWeight="900"
          fontSize="15.5"
          letterSpacing="0.4"
        >
          SCATTER
        </text>
      </svg>
    </div>
  );
};

const BASE_MULTS = [1, 2, 3, 5];
const FREE_MULTS = [2, 4, 6, 10];
const BET_LEVELS = [1, 2, 5, 10, 20, 50, 100, 500, 1000];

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

function formatBalance3(val: number): string {
  return val.toLocaleString('en-US', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });
}

export const SuperAceGameView: React.FC<SuperAceGameViewProps> = ({
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  const [hasSpun, setHasSpun] = useState(false);
  const [introActive, setIntroActive] = useState(true);
  const [introDealtCount, setIntroDealtCount] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [grid, setGrid] = useState<GridCell[][]>(createShowcaseGrid);
  const [spinningCols, setSpinningCols] = useState<boolean[]>([
    false,
    false,
    false,
    false,
    false,
  ]);

  const [betIdx, setBetIdx] = useState<number>(() => {
    if (balance === 0 || balance >= 1000) return BET_LEVELS.length - 1;
    if (balance >= 50) return 4;
    if (balance >= 10) return 2;
    return 0;
  });
  const [showBetMenu, setShowBetMenu] = useState(false);

  const [comboIdx, setComboIdx] = useState(0);
  const [freeSpinsLeft, setFreeSpinsLeft] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [cascading, setCascading] = useState(false);
  const [turbo, setTurbo] = useState(false);
  const [autoplay, setAutoplay] = useState(false);

  const [roundWin, setRoundWin] = useState(0);
  const [activeComboBanner, setActiveComboBanner] = useState<{
    comboStep: number;
    amount: number;
    tierLabel?: string;
  } | null>(null);
  const [animatedWin, setAnimatedWin] = useState(0);
  const [liveTip, setLiveTip] = useState<string | null>(null);

  const [musicOn, setMusicOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);
  const [audioStarted, setAudioStarted] = useState(false);

  const [topMenuOpen, setTopMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<DrawerPanelId>(null);
  const [showBuyBonus, setShowBuyBonus] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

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
  const animatedWinRef = useRef(0);
  const winVoiceCounterRef = useRef(0);
  const introTimersRef = useRef<number[]>([]);
  balanceRef.current = balance;
  autoplayRef.current = autoplay;
  freeSpinsRef.current = freeSpinsLeft;
  turboRef.current = turbo;

  const clearIntroTimers = useCallback(() => {
    introTimersRef.current.forEach((id) => window.clearTimeout(id));
    introTimersRef.current = [];
  }, []);

  const toggleBrowserFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // ignore unsupported fullscreen requests
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const ensureMusicStarted = useCallback(() => {
    if (!audioStarted) {
      setAudioStarted(true);
    }
    setSuperAceAudioState(!musicOn, !sfxOn, !voiceOn);
    if (musicOn) {
      startSuperAceMusic();
    }
  }, [audioStarted, musicOn, sfxOn, voiceOn]);

  useEffect(() => {
    setSuperAceAudioState(!musicOn, !sfxOn, !voiceOn);
    if (audioStarted) {
      if (musicOn) startSuperAceMusic();
      else stopSuperAceMusic(false);
    }
  }, [musicOn, sfxOn, voiceOn, audioStarted]);

  // Smooth cash-register coin roll-up for the giant golden center number
  useEffect(() => {
    const target = activeComboBanner?.amount ?? 0;
    if (target <= 0) {
      animatedWinRef.current = 0;
      setAnimatedWin(0);
      return;
    }
    const startVal = animatedWinRef.current;
    if (target <= startVal) {
      animatedWinRef.current = target;
      setAnimatedWin(target);
      return;
    }

    const duration = 420;
    const startTime = performance.now();
    let tickStep = 0;
    let rafId = 0;

    const stepFrame = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (target - startVal) * eased;
      animatedWinRef.current = current;
      setAnimatedWin(Math.round(current * 100) / 100);

      if (progress < 1) {
        if (Math.floor(progress * 6) > tickStep) {
          tickStep = Math.floor(progress * 6);
          playSuperAceSfx('coinTick', tickStep);
        }
        rafId = window.requestAnimationFrame(stepFrame);
      } else {
        animatedWinRef.current = target;
        setAnimatedWin(target);
      }
    };

    rafId = window.requestAnimationFrame(stepFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeComboBanner?.amount]);

  useEffect(() => {
    unmountedRef.current = false;
    setAudioStarted(true);
    setSuperAceAudioState(false, false, false);
    preloadSuperAceAudio();
    startSuperAceMusic();

    // Authentic Super Ace entrance sequence:
    // 0-340ms: Empty felt + Super Ace watermark + emerald/gold stage beams + entrance flourish
    // 340-1180ms: Rapid 20-card column-by-column dealing from top card shoes with crisp audio
    setIntroActive(true);
    setIntroDealtCount(0);
    clearIntroTimers();

    const startFxTimer = window.setTimeout(() => {
      if (!unmountedRef.current) {
        playSuperAceSfx('introEntrance');
      }
    }, 55);
    introTimersRef.current.push(startFxTimer);

    const dealStartDelay = 340;
    const cardStepMs = 42;
    for (let i = 1; i <= 20; i++) {
      const t = window.setTimeout(() => {
        if (unmountedRef.current) return;
        setIntroDealtCount(i);
        const col = Math.floor((i - 1) / 4);
        const row = (i - 1) % 4;
        if (row === 0 || row === 2) {
          playSuperAceSfx('introDealCard', col);
        }
      }, dealStartDelay + i * cardStepMs);
      introTimersRef.current.push(t);
    }

    const finishSoundTimer = window.setTimeout(() => {
      if (!unmountedRef.current) {
        playSuperAceSfx('introFinish');
      }
    }, dealStartDelay + 20 * cardStepMs + 40);
    introTimersRef.current.push(finishSoundTimer);

    const finishIntroTimer = window.setTimeout(() => {
      if (!unmountedRef.current) {
        setIntroActive(false);
      }
    }, dealStartDelay + 20 * cardStepMs + 340);
    introTimersRef.current.push(finishIntroTimer);

    return () => {
      unmountedRef.current = true;
      clearIntroTimers();
      stopSuperAceMusic(true);
      stopSuperAceVoice();
    };
  }, [clearIntroTimers]);

  const bet = BET_LEVELS[betIdx];
  const buyBonusCost = bet * 25;
  const activeMults = freeSpinsLeft > 0 ? FREE_MULTS : BASE_MULTS;
  const playerLevel = Math.floor(spinCount / 5);

  const waitMs = (ms: number) =>
    new Promise<void>((resolve) => window.setTimeout(resolve, ms));

  const runSpinCycle = async (isBuyBonus = false) => {
    if (spinning || cascading) return;
    ensureMusicStarted();

    const isFree = !isBuyBonus && freeSpinsRef.current > 0;
    const cost = isBuyBonus ? buyBonusCost : isFree ? 0 : bet;

    if (!isFree && balanceRef.current < cost) {
      setAutoplay(false);
      setLiveTip(
        language === 'bn'
          ? 'পর্যাপ্ত ব্যালেন্স নেই! Bet কমিয়ে অথবা ডিপোজিট করে খেলুন'
          : 'Insufficient balance! Lower Bet or Deposit'
      );
      return;
    }

    if (introActive) {
      clearIntroTimers();
      setIntroDealtCount(20);
      setIntroActive(false);
    }
    setHasSpun(true);
    setShowBetMenu(false);
    setShowBuyBonus(false);
    setTopMenuOpen(false);
    setLiveTip(null);
    if (cost > 0) onUpdateBalance(-cost);
    if (isFree) setFreeSpinsLeft((s) => Math.max(0, s - 1));

    setSpinning(true);
    setSpinningCols([true, true, true, true, true]);
    setRoundWin(0);
    setActiveComboBanner(null);
    setComboIdx(0);
    setSpinCount((n) => n + 1);
    playSuperAceSfx('spin');

    let currentGrid = createRandomGrid(isBuyBonus);
    await waitMs(turboRef.current ? 95 : 175);
    if (unmountedRef.current) return;

    setGrid(currentGrid);

    // Staggered 5-reel column stop animation & synced landing sound
    const colDelay = turboRef.current ? 42 : 68;
    for (let c = 0; c < 5; c++) {
      await waitMs(colDelay);
      if (unmountedRef.current) return;
      const colHasScatter = currentGrid.some((row) => row[c].symbolId === 'scatter');
      setSpinningCols((prev) => prev.map((val, idx) => (idx <= c ? false : val)));
      playSuperAceSfx(colHasScatter ? 'scatterLand' : 'reelStop', c);
    }

    setSpinning(false);
    setCascading(true);

    const multPool = isFree || isBuyBonus ? FREE_MULTS : BASE_MULTS;
    let step = 0;
    let accumulatedWin = 0;

    while (!unmountedRef.current) {
      const currentMult = multPool[Math.min(step, 3)];
      const { winAmount, winningCoords } = evaluateWays(currentGrid, bet, currentMult);

      if (winningCoords.size === 0) break;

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

      const isBigHit = accumulatedWin >= bet * 5 || winAmount >= bet * 4;
      const tierLabel =
        accumulatedWin >= bet * 15
          ? 'SUPER WIN!'
          : accumulatedWin >= bet * 8
          ? 'MEGA WIN!'
          : accumulatedWin >= bet * 4
          ? 'BIG WIN!'
          : undefined;

      setActiveComboBanner({
        comboStep: step + 1,
        amount: accumulatedWin,
        tierLabel,
      });

      playSuperAceSfx('lightningStrike');
      playSuperAceSfx(isBigHit ? 'bigWin' : 'cascadeWin', step);

      // Expressive female casino callout — speak only once every 5 wins
      winVoiceCounterRef.current += 1;
      if (winVoiceCounterRef.current % 5 === 0) {
        const spokenWin = Number.isInteger(accumulatedWin)
          ? String(accumulatedWin)
          : accumulatedWin.toFixed(0);
        if (tierLabel) {
          const hypeWord =
            tierLabel === 'SUPER WIN!'
              ? 'Jackpot!'
              : tierLabel === 'MEGA WIN!'
              ? 'Incredible!'
              : 'Congratulations!';
          speakSuperAceFemaleCallout(`${tierLabel.replace('!', '')}! ${spokenWin}! ${hypeWord}`);
        } else if (step === 0) {
          speakSuperAceFemaleCallout(`Yes! Combo 1! ${spokenWin}!`);
        } else if (step === 1) {
          speakSuperAceFemaleCallout(`Awesome! Combo 2! ${spokenWin}!`);
        } else if (step === 2) {
          speakSuperAceFemaleCallout(`Fantastic! Combo 3! ${spokenWin}!`);
        } else {
          speakSuperAceFemaleCallout(`Unbelievable! Combo ${step + 1}! ${spokenWin}!`);
        }
      }

      setLiveTip(
        language === 'bn'
          ? `কম্বো ${step + 1} (×${currentMult}) জয়! +৳${winAmount.toFixed(2)}`
          : `Combo ${step + 1} (×${currentMult}) Win! +${winAmount.toFixed(2)}`
      );

      await waitMs(turboRef.current ? 420 : isBigHit ? 1050 : 780);
      if (unmountedRef.current) return;

      const nextGrid: GridCell[][] = Array.from({ length: 4 }, () => []);
      let spawnedJoker = false;
      let spawnedBigJoker = false;

      for (let c = 0; c < 5; c++) {
        const survivingCol: GridCell[] = [];
        for (let r = 3; r >= 0; r--) {
          const cell = markedGrid[r][c];
          if (winningCoords.has(`${r}-${c}`)) {
            if (cell.isGolden) {
              spawnedJoker = true;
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
        for (let r = 0; r < 4; r++) {
          nextGrid[3 - r][c] = survivingCol[r];
        }
      }

      if (spawnedJoker) {
        playSuperAceSfx('goldenFlip');
      }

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
      playSuperAceSfx('cardDrop');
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
      if (accumulatedWin >= bet * 4) {
        playSuperAceSfx('coinShower');
        const bigLabel =
          accumulatedWin >= bet * 15
            ? 'SUPER WIN!'
            : accumulatedWin >= bet * 8
            ? 'MEGA WIN!'
            : 'BIG WIN!';
        setActiveComboBanner({
          comboStep: Math.max(1, step),
          amount: accumulatedWin,
          tierLabel: bigLabel,
        });
      }
    }

    const scatterCount = currentGrid.flat().filter((c) => c.symbolId === 'scatter').length;
    if (scatterCount >= 3 || isBuyBonus) {
      const bonusSpins = isBuyBonus || freeSpinsRef.current === 0 ? 10 : 5;
      setFreeSpinsLeft((s) => s + bonusSpins);
      playSuperAceSfx('freeSpinTrigger');
      winVoiceCounterRef.current = 0;
      speakSuperAceFemaleCallout(`Free game! ${bonusSpins} free spins!`);
      setLiveTip(
        language === 'bn'
          ? `ফ্রি গেম চালু! +${bonusSpins} স্পিন (×2 থেকে ×10)!`
          : `FREE GAME! +${bonusSpins} Free Spins (×2 to ×10)!`
      );
    } else if (accumulatedWin === 0) {
      setLiveTip(null);
      setActiveComboBanner(null);
    }

    setCascading(false);

    if (autoplayRef.current && !unmountedRef.current) {
      await waitMs(turboRef.current ? 260 : 620);
      if (autoplayRef.current && !unmountedRef.current) {
        void runSpinCycle(false);
      }
    }
  };

  useEffect(() => {
    if (autoplay && !spinning && !cascading) {
      const t = window.setTimeout(() => {
        if (autoplayRef.current) {
          void runSpinCycle(false);
        }
      }, 220);
      return () => window.clearTimeout(t);
    }
  }, [autoplay]);

  const isCelebrating = Boolean(activeComboBanner && activeComboBanner.amount > 0);
  const isMajorCelebration = Boolean(
    activeComboBanner && (activeComboBanner.tierLabel || activeComboBanner.comboStep >= 2)
  );

  return (
    <div
      onPointerDown={ensureMusicStarted}
      className={`w-full h-[100dvh] sm:h-[100dvh] sm:w-auto sm:aspect-[45/88] mx-auto relative overflow-hidden bg-[#121024] select-none transition-all duration-300 ${
        isCelebrating
          ? 'shadow-[0_0_65px_rgba(250,204,21,0.75)]'
          : freeSpinsLeft > 0
          ? 'shadow-[0_0_55px_rgba(16,185,129,0.55)]'
          : 'shadow-[0_0_50px_rgba(0,0,0,0.9)]'
      }`}
    >
      {/* Direct Uploaded Screenshot Image Canvas (cropped cleanly to y=56..1464) */}
      <img
        src={SUPER_ACE_IMAGE}
        alt="JILI Super Ace"
        draggable={false}
        className="absolute left-0 w-full max-w-none pointer-events-none select-none"
        style={{
          height: '113.63636%',
          top: '-3.97727%',
        }}
      />

      {/* Entrance Empty Felt + Super Ace Watermark + Emerald/Golden Stage Beams Overlay */}
      {introActive && (
        <img
          src={SUPER_ACE_INTRO_BEAMS_IMAGE}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute left-0 w-full max-w-none z-[15] pointer-events-none select-none"
          style={{
            height: '113.63636%',
            top: '-3.97727%',
            clipPath: 'inset(31.0% 0% 25.75% 0%)',
          }}
        />
      )}

      {/* Luminous White-Gold Reveal Flash Veil during Entrance (matches Screenshot 120439) */}
      {introActive && (
        <div
          className="absolute inset-0 z-[25] pointer-events-none bg-gradient-to-b from-white/55 via-amber-100/45 to-white/30 animate-sa-intro-veil"
          aria-hidden="true"
        />
      )}

      {/* Dynamic Cabinet Rim Lighting Overlay during Wins / Free Games */}
      {(isCelebrating || freeSpinsLeft > 0) && (
        <div
          className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-300 ${
            isCelebrating
              ? 'shadow-[inset_0_0_42px_rgba(250,204,21,0.65)]'
              : 'shadow-[inset_0_0_32px_rgba(16,185,129,0.55)]'
          }`}
          aria-hidden="true"
        />
      )}

      {/* Discreet Top-Left Lobby Exit + Sound + Fullscreen Toggle */}
      <div className="absolute top-[1.2%] left-[2.2%] z-30 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            clearIntroTimers();
            stopSuperAceMusic();
            stopSuperAceVoice();
            onClose();
          }}
          aria-label="Back to Lobby"
          title={language === 'bn' ? 'লবিতে ফিরুন' : 'Back to Lobby'}
          className="w-7 h-7 rounded-lg bg-black/45 hover:bg-black/75 border border-white/15 flex items-center justify-center text-white/85 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            const nextAudio = !musicOn;
            setMusicOn(nextAudio);
            setSfxOn(nextAudio);
            setVoiceOn(nextAudio);
          }}
          aria-label={musicOn ? 'Mute Sound' : 'Unmute Sound'}
          className="w-7 h-7 rounded-lg bg-black/45 hover:bg-black/75 border border-white/15 flex items-center justify-center text-amber-200 transition-colors"
        >
          {musicOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={toggleBrowserFullscreen}
          aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          title={language === 'bn' ? 'ফুল স্ক্রিন' : 'Full Screen'}
          className="w-7 h-7 rounded-lg bg-black/45 hover:bg-black/75 border border-white/15 flex items-center justify-center text-amber-100 hover:text-white transition-colors"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
        {freeSpinsLeft > 0 && (
          <span className="px-2 py-0.5 rounded bg-emerald-600 border border-emerald-300 text-[10px] font-display font-bold text-white animate-pulse shadow">
            FREE {freeSpinsLeft}
          </span>
        )}
      </div>

      {/* Top-Center ▼ Pull-Down Tab Hitbox */}
      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setTopMenuOpen((o) => !o);
        }}
        aria-label="Quick Menu"
        className="absolute top-0 left-[43%] w-[14%] h-[3.6%] z-30 cursor-pointer"
      />

      {/* Quick Pull-Down Drawer when ▼ tab is clicked */}
      {topMenuOpen && (
        <div className="absolute top-[4%] left-1/2 -translate-x-1/2 z-40 w-[276px] rounded-xl bg-[#191632]/95 border border-amber-400/55 p-2.5 shadow-2xl flex flex-col gap-1.5 text-xs">
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setMusicOn((v) => !v)}
              className={`py-1.5 px-1.5 rounded-lg flex items-center justify-center gap-1 font-bold text-[11px] ${
                musicOn ? 'bg-emerald-600/85 text-white' : 'bg-white/10 text-slate-300'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>BGM</span>
            </button>
            <button
              type="button"
              onClick={() => setSfxOn((v) => !v)}
              className={`py-1.5 px-1.5 rounded-lg flex items-center justify-center gap-1 font-bold text-[11px] ${
                sfxOn ? 'bg-amber-500/85 text-[#1F0F03]' : 'bg-white/10 text-slate-300'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>SFX</span>
            </button>
            <button
              type="button"
              onClick={() => setVoiceOn((v) => !v)}
              className={`py-1.5 px-1.5 rounded-lg flex items-center justify-center gap-1 font-bold text-[11px] ${
                voiceOn ? 'bg-pink-500/85 text-white' : 'bg-white/10 text-slate-300'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Voice</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {onOpenDeposit && (
              <button
                type="button"
                onClick={() => {
                  setTopMenuOpen(false);
                  onOpenDeposit();
                }}
                className="py-1.5 px-2 rounded-lg bg-[#ED6E0A] text-white font-bold flex items-center justify-center gap-1"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>{language === 'bn' ? 'আমানত' : 'Deposit'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopSuperAceMusic();
                stopSuperAceVoice();
                onClose();
              }}
              className={`py-1.5 px-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center gap-1 ${
                onOpenDeposit ? '' : 'col-span-2'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'লবি' : 'Exit Game'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Top-Right BUY BONUS Ruby Hitbox */}
      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setShowBuyBonus(true);
        }}
        disabled={spinning || cascading}
        aria-label="Buy Bonus"
        className="absolute top-[1.2%] right-[1.2%] w-[18%] h-[7.8%] z-30 cursor-pointer disabled:opacity-60"
      />

      {/* Left JILI Vertical Tab Hitbox */}
      {!drawerOpen && (
        <button
          type="button"
          onClick={() => {
            playSuperAceSfx('button');
            setDrawerOpen(true);
          }}
          aria-label="Open JILI Menu"
          className="absolute top-[10.2%] left-0 w-[8%] h-[9.5%] z-30 cursor-pointer"
        />
      )}

      {/* Dynamic Multiplier Overlay when cascade shifts above x1 or Free Game starts */}
      {(comboIdx > 0 || freeSpinsLeft > 0) && (
        <div
          className={`absolute top-[21.8%] left-[19%] w-[62%] h-[4.4%] z-20 rounded-full px-4 flex items-center justify-between shadow-lg ${
            freeSpinsLeft > 0
              ? 'bg-gradient-to-b from-[#FDE047] via-[#F59E0B] to-[#B45309]'
              : 'bg-gradient-to-b from-[#F5CF6B] via-[#D49F34] to-[#9E6E16]'
          }`}
        >
          {activeMults.map((m, idx) => {
            const isActive = idx === comboIdx;
            return (
              <span
                key={m}
                className={`font-display font-black text-base sm:text-lg leading-none tabular-nums transition-transform ${
                  isActive ? 'scale-125 text-[#FFF9C4]' : 'text-[#1E0F03]'
                }`}
                style={
                  isActive
                    ? { textShadow: '0 0 6px #DC2626, 0 0 10px #EA580C' }
                    : undefined
                }
              >
                ×{m}
              </span>
            );
          })}
        </div>
      )}

      {/* Live Tip Banner Override when Spinning/Winning/Insufficient Balance */}
      {liveTip && (
        <div className="absolute top-[29.7%] inset-x-0 z-20 bg-[#1B1F27]/95 py-[2px] px-3 pr-14">
          <p className="text-center text-[11px] font-semibold text-amber-200 truncate">
            {liveTip}
          </p>
        </div>
      )}

      {/* Playable 5x4 Photo-Sliced Card Grid + Entrance Beams + Lighting + Coin Rain + COMBO Win Display */}
      {(hasSpun || introActive) && (
        <div
          className="absolute z-20 overflow-visible"
          style={{
            top: '31.818%',
            left: '1.944%',
            width: '95.972%',
            height: '47.372%',
            background: introActive
              ? 'transparent'
              : 'linear-gradient(180deg, #134C58 0%, #0E424D 50%, #09303A 100%)',
          }}
        >
          {/* Animated Vertical Emerald & Golden Stage Light Beams on Unfilled Columns During Entrance */}
          {introActive && (
            <div
              className="absolute inset-0 z-0 grid grid-cols-5 pointer-events-none"
              style={{ columnGap: '2.02%' }}
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4].map((colIdx) => {
                const colComplete = introDealtCount >= (colIdx + 1) * 4;
                const isEmerald = colIdx === 0 || colIdx === 1 || colIdx === 2;
                return (
                  <div
                    key={colIdx}
                    className={`w-full h-full rounded-sm transition-opacity duration-300 ${
                      colComplete ? 'opacity-0' : 'opacity-100 animate-sa-beam-pulse'
                    }`}
                    style={{
                      animationDelay: `${colIdx * 0.1}s`,
                      background: isEmerald
                        ? 'linear-gradient(180deg, rgba(134,239,172,0.58) 0%, rgba(250,204,21,0.34) 48%, rgba(16,185,129,0.12) 85%, transparent 100%)'
                        : 'linear-gradient(180deg, rgba(254,240,138,0.68) 0%, rgba(250,204,21,0.42) 45%, rgba(245,158,11,0.12) 85%, transparent 100%)',
                      filter: 'blur(4px)',
                    }}
                  />
                );
              })}
            </div>
          )}

          {(() => {
            const anyWinningCell = grid.some((row) => row.some((c) => c.isWinning));
            const shownWinValue = animatedWin > 0 ? animatedWin : activeComboBanner?.amount ?? 0;
            const formattedGiantWin = Number.isInteger(shownWinValue)
              ? String(shownWinValue)
              : shownWinValue.toFixed(0);

            return (
              <>
                <div
                  className="relative z-10 grid grid-cols-5 grid-rows-4 w-full h-full"
                  style={{
                    columnGap: '2.02%',
                    rowGap: '3.9%',
                  }}
                >
                  {grid.map((row, rIdx) =>
                    row.map((cell, cIdx) => {
                      const isGolden = cell.isGolden;
                      const isWin = Boolean(cell.isWinning);
                      const isWild =
                        cell.symbolId === 'joker_small' || cell.symbolId === 'joker_big';
                      const colSpinning = spinningCols[cIdx];
                      const introDealOrder = cIdx * 4 + rIdx;
                      const isDealtInIntro = !introActive || introDealOrder < introDealtCount;

                      if (!isDealtInIntro) {
                        return <div key={`intro-empty-${rIdx}-${cIdx}`} className="w-full h-full" />;
                      }

                      return (
                        <div
                          key={`${rIdx}-${cIdx}-${cell.uid}`}
                          className={`w-full h-full rounded-[3px] relative overflow-hidden shadow-sm transition-all duration-150 ${
                            introActive
                              ? 'animate-sa-intro-deal shadow-[0_0_18px_rgba(254,240,138,0.65)]'
                              : colSpinning
                              ? 'translate-y-1 opacity-75 scale-95 blur-[0.5px]'
                              : cell.justTransformed
                              ? 'animate-sa-card-flip'
                              : 'animate-sa-card-drop'
                          } ${
                            isWin
                              ? 'z-10 ring-2 ring-yellow-200 brightness-115 scale-[1.04] shadow-[0_0_24px_rgba(255,255,255,0.95),0_0_32px_rgba(250,204,21,0.9)]'
                              : anyWinningCell
                              ? 'brightness-[0.32] saturate-[0.75]'
                              : isWild
                              ? 'ring-2 ring-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.9)]'
                              : ''
                          }`}
                        >
                          {(isGolden || isWin || cell.justTransformed || introActive) && (
                            <div
                              className="absolute inset-0 z-10 w-1/3 bg-gradient-to-r from-transparent via-white/65 to-transparent animate-jaya-shimmer pointer-events-none"
                              aria-hidden="true"
                            />
                          )}
                          <PhotoSlicedCard symbolId={cell.symbolId} isGolden={isGolden} />

                          {/* Electric Golden Lightning Arc + Star Sparkle Burst on Winning Cards */}
                          {isWin && (
                            <>
                              <svg
                                viewBox="0 0 60 72"
                                className="absolute inset-0 w-full h-full z-20 pointer-events-none animate-sa-lightning"
                                aria-hidden="true"
                              >
                                <polyline
                                  points="44,4 22,34 36,36 14,68"
                                  fill="none"
                                  stroke="#FEF08A"
                                  strokeWidth="2.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <polyline
                                  points="44,4 22,34 36,36 14,68"
                                  fill="none"
                                  stroke="#FFFFFF"
                                  strokeWidth="1.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <span
                                className="absolute top-1 right-1 z-20 text-yellow-200 text-xs leading-none animate-sa-sparkle pointer-events-none drop-shadow-[0_0_6px_#fff]"
                                aria-hidden="true"
                              >
                                ✦
                              </span>
                              <span
                                className="absolute bottom-1 left-1 z-20 text-amber-200 text-xs leading-none animate-sa-sparkle pointer-events-none drop-shadow-[0_0_6px_#fff]"
                                style={{ animationDelay: '0.28s' }}
                                aria-hidden="true"
                              >
                                ✦
                              </span>
                            </>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Falling Gold Coin Fountain on Big/Combo Wins */}
                {isMajorCelebration && (
                  <div
                    className="absolute -inset-x-2 -top-10 bottom-0 z-20 overflow-hidden pointer-events-none"
                    aria-hidden="true"
                  >
                    {[
                      { left: '8%', delay: '0s', dur: '1.3s' },
                      { left: '19%', delay: '0.22s', dur: '1.45s' },
                      { left: '31%', delay: '0.08s', dur: '1.25s' },
                      { left: '44%', delay: '0.35s', dur: '1.5s' },
                      { left: '58%', delay: '0.12s', dur: '1.32s' },
                      { left: '70%', delay: '0.4s', dur: '1.42s' },
                      { left: '83%', delay: '0.18s', dur: '1.28s' },
                      { left: '92%', delay: '0.5s', dur: '1.38s' },
                      { left: '14%', delay: '0.68s', dur: '1.4s' },
                      { left: '37%', delay: '0.78s', dur: '1.35s' },
                      { left: '64%', delay: '0.6s', dur: '1.48s' },
                      { left: '77%', delay: '0.85s', dur: '1.3s' },
                    ].map((coin, i) => (
                      <span
                        key={i}
                        className="absolute top-0 w-6 h-6 rounded-full bg-gradient-to-br from-[#FFFBEB] via-[#FACC15] to-[#B45309] border border-yellow-100 shadow-[0_0_10px_rgba(250,204,21,0.9)] flex items-center justify-center font-display font-black text-[11px] text-[#78350F] animate-sa-coin-rain"
                        style={{
                          left: coin.left,
                          animationDelay: coin.delay,
                          animationDuration: coin.dur,
                        }}
                      >
                        $
                      </span>
                    ))}
                  </div>
                )}

                {/* Exact Top-Center "COMBO 1" Banner */}
                {activeComboBanner && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 pointer-events-none whitespace-nowrap">
                    <span
                      className="font-serif italic font-black text-xl sm:text-2xl tracking-wider text-white"
                      style={{
                        textShadow: '0 2px 6px rgba(0,0,0,0.95), 0 0 12px rgba(250,204,21,0.6)',
                      }}
                    >
                      COMBO
                    </span>
                    <span
                      className="font-display font-black text-2xl sm:text-3xl text-[#FACC15]"
                      style={{
                        textShadow:
                          '0 0 14px #EA580C, 0 0 26px #F59E0B, 0 2px 3px #451A03',
                      }}
                    >
                      {activeComboBanner.comboStep}
                    </span>
                  </div>
                )}

                {/* Center Rotating Sunburst Spotlight + Giant Golden Win Number ("480") */}
                {activeComboBanner && activeComboBanner.amount > 0 && (
                  <div className="absolute inset-0 z-30 flex flex-col items-center justify-center pointer-events-none animate-jaya-win-pop">
                    {/* Rotating Golden Radial Sunburst Behind Win Number */}
                    <div
                      className="absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full opacity-65 animate-sa-sunburst pointer-events-none"
                      style={{
                        background:
                          'repeating-conic-gradient(from 0deg, rgba(253,224,71,0.34) 0deg 10deg, transparent 10deg 24deg)',
                        maskImage: 'radial-gradient(circle, black 25%, transparent 72%)',
                        WebkitMaskImage: 'radial-gradient(circle, black 25%, transparent 72%)',
                      }}
                      aria-hidden="true"
                    />
                    <div
                      className="absolute w-44 h-44 rounded-full bg-amber-400/25 blur-2xl pointer-events-none"
                      aria-hidden="true"
                    />

                    {activeComboBanner.tierLabel && (
                      <span className="relative z-10 mb-0.5 px-3.5 py-0.5 rounded-full bg-gradient-to-r from-red-700 via-amber-500 to-red-700 border-2 border-yellow-200 font-display font-black text-xs sm:text-sm tracking-widest text-yellow-50 shadow-[0_0_22px_rgba(250,204,21,0.95)]">
                        {activeComboBanner.tierLabel}
                      </span>
                    )}

                    <svg
                      viewBox="0 0 320 110"
                      className="relative z-10 w-[84%] max-w-[300px] drop-shadow-[0_6px_18px_rgba(0,0,0,0.95)]"
                      aria-label={`Win ${formattedGiantWin}`}
                    >
                      <defs>
                        <linearGradient id="saWinNumGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#FFFDE7" />
                          <stop offset="45%" stopColor="#FACC15" />
                          <stop offset="100%" stopColor="#EA580C" />
                        </linearGradient>
                      </defs>
                      <text
                        x="160"
                        y="86"
                        textAnchor="middle"
                        fill="url(#saWinNumGrad)"
                        stroke="#7C2D12"
                        strokeWidth="9.5"
                        paintOrder="stroke"
                        strokeLinejoin="round"
                        fontFamily="Outfit, sans-serif"
                        fontWeight="900"
                        fontSize={formattedGiantWin.length > 5 ? '72' : '90'}
                      >
                        {formattedGiantWin}
                      </text>
                    </svg>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* Live WIN value patch */}
      {roundWin > 0 && (
        <div className="absolute top-[83.1%] left-[44.5%] w-[24%] h-[2.5%] z-20 bg-[#08343E] flex items-center justify-center pointer-events-none">
          <span className="font-display font-extrabold text-xs sm:text-sm text-white tabular-nums drop-shadow">
            {formatBalance3(roundWin)}
          </span>
        </div>
      )}

      {/* Live Bet amount patch */}
      {bet !== 1000 && (
        <div className="absolute top-[94.9%] left-[27.8%] w-[11%] h-[2.2%] z-20 bg-[#1B1325] flex items-center justify-start px-0.5 pointer-events-none">
          <span className="font-display font-extrabold text-[11px] sm:text-xs text-white tabular-nums">
            {bet.toLocaleString('en-US')}
          </span>
        </div>
      )}

      {/* Live Balance amount patch */}
      {balance > 0 && (
        <div className="absolute top-[97.2%] left-[44.5%] w-[26%] h-[2.5%] z-20 bg-[#121024] flex items-center justify-start px-1 pointer-events-none">
          <span className="font-display font-extrabold text-xs sm:text-[13px] text-white tabular-nums">
            {formatBalance3(balance)}
          </span>
        </div>
      )}

      {/* Live LV badge patch if player leveled up */}
      {playerLevel > 0 && (
        <div className="absolute top-[97.1%] left-[19.4%] w-[9.2%] h-[2.5%] z-20 rounded bg-slate-600 border border-slate-400 flex items-center justify-center pointer-events-none">
          <span className="font-display font-extrabold text-[10px] text-white">
            LV{playerLevel}
          </span>
        </div>
      )}

      {/* Bottom 5 Interactive Control Hitboxes */}
      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setShowSettings(true);
        }}
        aria-label="Settings & Paytable"
        className="absolute top-[87.8%] left-[2.8%] w-[12.5%] h-[6.5%] z-30 rounded-full cursor-pointer"
      />

      <button
        type="button"
        disabled={spinning || cascading}
        onClick={() => {
          playSuperAceSfx('button');
          setShowBetMenu((v) => !v);
        }}
        aria-label="Select Bet"
        className="absolute top-[87.5%] left-[23.5%] w-[16%] h-[9.2%] z-30 cursor-pointer disabled:opacity-60"
      />

      <button
        type="button"
        onClick={() => void runSpinCycle(false)}
        disabled={spinning || cascading}
        aria-label="Spin"
        className={`absolute top-[85.8%] left-[38.8%] w-[22.4%] h-[11.6%] z-30 rounded-full cursor-pointer transition-transform active:scale-95 ${
          spinning || cascading
            ? 'ring-4 ring-yellow-300/85 animate-pulse bg-yellow-400/15'
            : ''
        }`}
      />

      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setAutoplay((a) => !a);
        }}
        aria-label="Toggle Autoplay"
        className={`absolute top-[87.8%] left-[63.2%] w-[11.5%] h-[6.4%] z-30 rounded-full cursor-pointer transition-all ${
          autoplay ? 'ring-2 ring-emerald-400 bg-emerald-400/25 shadow-[0_0_12px_#10B981]' : ''
        }`}
      />

      <button
        type="button"
        onClick={() => {
          playSuperAceSfx('button');
          setTurbo((t) => !t);
        }}
        aria-label="Toggle Turbo Spin"
        className={`absolute top-[87.5%] left-[75.2%] w-[11.5%] h-[8.6%] z-30 rounded-full cursor-pointer transition-all ${
          turbo ? 'ring-2 ring-amber-300 bg-amber-400/25 shadow-[0_0_12px_#F59E0B]' : ''
        }`}
      />

      {onOpenDeposit && (
        <button
          type="button"
          onClick={onOpenDeposit}
          aria-label="Deposit Balance"
          className="absolute top-[96.6%] left-[29%] w-[36%] h-[3.4%] z-30 cursor-pointer"
        />
      )}

      {/* Bet Selector Popover */}
      {showBetMenu && (
        <div className="absolute bottom-[13%] left-[4%] z-40 w-60 rounded-xl bg-[#1F0F08]/95 border border-amber-400/70 p-2.5 shadow-2xl">
          <div className="flex items-center justify-between text-xs font-bold text-amber-200 mb-2">
            <span>{language === 'bn' ? 'বেট সিলেক্ট করুন' : 'Select Bet'}</span>
            <button
              type="button"
              onClick={() => setShowBetMenu(false)}
              className="text-white/70 hover:text-white px-1"
            >
              ×
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {BET_LEVELS.map((val, i) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  playSuperAceSfx('button');
                  setBetIdx(i);
                  setShowBetMenu(false);
                }}
                className={`py-1.5 rounded-lg text-xs font-display font-bold tabular-nums ${
                  betIdx === i
                    ? 'bg-amber-400 text-[#2B1204]'
                    : 'bg-white/10 text-amber-100 hover:bg-white/20'
                }`}
              >
                {val.toLocaleString('en-US')}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Left JILI Sidebar Drawer */}
      {drawerOpen && (
        <>
          <div className="absolute inset-y-0 left-0 z-40 w-[80px] bg-black/82 backdrop-blur-xs border-r border-amber-400/25 flex flex-col items-center py-3 px-1 justify-between">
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
                      playSuperAceSfx('button');
                      setActivePanel(item.id);
                      setDrawerOpen(false);
                    }}
                    className="w-full py-1 rounded-lg hover:bg-white/10 flex flex-col items-center gap-0.5 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-full bg-black/75 border border-amber-400/35 flex items-center justify-center shadow-inner">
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

          <button
            type="button"
            onClick={() => {
              playSuperAceSfx('button');
              setDrawerOpen(false);
            }}
            aria-label="Close JILI drawer"
            className="absolute left-[80px] top-[12%] z-40 w-6 h-12 rounded-r-lg bg-gradient-to-b from-[#5A3E1B] to-[#3B250C] border border-amber-400/75 flex items-center justify-center text-amber-200 shadow-lg hover:brightness-110"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </>
      )}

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
              Cost: ৳{buyBonusCost.toLocaleString()} (25× Bet)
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
              <span className="font-display font-bold text-sm text-amber-300 flex items-center gap-1.5">
                <Settings className="w-4 h-4" />
                <span>SuperAce Settings</span>
              </span>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="text-white/80"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setMusicOn((m) => !m)}
                className={`py-2 px-1.5 rounded-lg font-bold flex items-center justify-center gap-1 border text-[11px] ${
                  musicOn
                    ? 'bg-emerald-600/80 border-emerald-400 text-white'
                    : 'bg-white/10 border-white/15 text-slate-300'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                <span>BGM</span>
              </button>
              <button
                type="button"
                onClick={() => setSfxOn((s) => !s)}
                className={`py-2 px-1.5 rounded-lg font-bold flex items-center justify-center gap-1 border text-[11px] ${
                  sfxOn
                    ? 'bg-amber-500/85 border-amber-300 text-[#231002]'
                    : 'bg-white/10 border-white/15 text-slate-300'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>SFX</span>
              </button>
              <button
                type="button"
                onClick={() => setVoiceOn((v) => !v)}
                className={`py-2 px-1.5 rounded-lg font-bold flex items-center justify-center gap-1 border text-[11px] ${
                  voiceOn
                    ? 'bg-pink-600/85 border-pink-300 text-white'
                    : 'bg-white/10 border-white/15 text-slate-300'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Voice</span>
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

            {hasSpun && (
              <button
                type="button"
                onClick={() => {
                  setHasSpun(false);
                  setRoundWin(0);
                  setActiveComboBanner(null);
                  setComboIdx(0);
                  setShowSettings(false);
                }}
                className="w-full py-2 rounded-lg bg-amber-400/20 border border-amber-400/50 text-amber-200 font-bold hover:bg-amber-400/30"
              >
                {language === 'bn' ? 'মূল বোর্ডে ফিরুন' : 'Reset to Showcase Board'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* SIDE DRAWER FEATURE MODAL */}
      {activePanel && (
        <div className="absolute inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xs rounded-2xl bg-[#1A1328] border border-amber-400/60 p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-display font-bold text-sm text-amber-300 uppercase">
                {activePanel}
              </span>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                className="text-white/80"
              >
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
                      playSuperAceSfx('bigWin');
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
                    playSuperAceSfx('freeSpinTrigger');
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
                    '3xBet × JILI SuperAce Event: Daily 12% deposit bonus & 10x puzzle multiplier rewards active.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
