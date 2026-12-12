import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Coins, RotateCw, Settings, Volume2, VolumeX, Wifi, Zap } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { WinBurstBanner } from './ArcadeEffects';
import {
  MONEY_COMING_SKIP_BOOT_KEY,
  MoneyComingBootStage,
  MoneyComingEventModal,
  MoneyComingLoadingScreens,
  MoneyComingLogoSvg,
  MoneyComingPlayOverlay,
} from './MoneyComingBootSequence';
import { SuperAceTopPullDrawer } from './SuperAceTopPullDrawer';

interface MoneyComingGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit?: () => void;
  onOpenPromotions?: () => void;
  onSelectGame?: (game: GameItem) => void;
  onClose: () => void;
}

// Exact 8 Lucky Wheel segments matching Screenshot 150338 clockwise from top
const WHEEL_SEGMENTS = [
  { label: '200', value: 200, color: '#D4B64A', textColor: '#1B1A12' },
  { label: '2,000', value: 2000, color: '#991B1B', textColor: '#FEF08A' },
  { label: '500', value: 500, color: '#D4B64A', textColor: '#1B1A12' },
  { label: '100', value: 100, color: '#147A2A', textColor: '#E2F8E7' },
  { label: '300', value: 300, color: '#D4B64A', textColor: '#1B1A12' },
  { label: '150', value: 150, color: '#147A2A', textColor: '#E2F8E7' },
  { label: '1,000', value: 1000, color: '#D4B64A', textColor: '#1B1A12' },
  { label: '50', value: 50, color: '#147A2A', textColor: '#E2F8E7' },
];

const LEFT_REEL_VALUES = ['0', '1', '5', '10', '00'];
const MID_REEL_VALUES = ['0', '1', '2', '5'];
const RIGHT_REEL_VALUES = ['0', '1', '5', '00'];
const BONUS_REEL_VALUES = ['2x WIN', '5x WIN', '10x WIN', 'SCATTER', 'ALL RESPIN', '—'];

const BET_STEPS = [1, 5, 10, 50, 100];

export const MoneyComingGameView: React.FC<MoneyComingGameViewProps> = ({
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onOpenPromotions,
  onSelectGame,
  onClose,
}) => {
  const [bootStage, setBootStage] = useState<MoneyComingBootStage>('jili_splash');
  const [topMenuOpen, setTopMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [betMenuOpen, setBetMenuOpen] = useState(false);

  const [betIndex, setBetIndex] = useState(2); // Default Bet 10 (matching Screenshot 150352)
  const [reels, setReels] = useState<[string, string, string, string]>(['1', '1', '1', 'SCATTER']);
  const [isSpinning, setIsSpinning] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [lastWin, setLastWin] = useState(0);
  const [turbo, setTurbo] = useState(false);
  const [bannerText, setBannerText] = useState('');
  const [muted, setMuted] = useState(false);
  const [eventJoined, setEventJoined] = useState(false);

  const autoTimerRef = useRef<number | null>(null);
  const spinTimerRef = useRef<number | null>(null);
  const wheelTimerRef = useRef<number | null>(null);

  const bet = BET_STEPS[betIndex];
  const unlocked2x5x = bet >= 1;
  const unlockedScatter = bet >= 5;

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
      if (spinTimerRef.current) window.clearTimeout(spinTimerRef.current);
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    };
  }, []);

  const handleToggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
        setIsFullscreen(true);
      } else {
        document.exitFullscreen?.();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const handleBootStageDone = useCallback((next: 'loading' | 'play_overlay') => {
    if (next === 'loading') {
      try {
        if (window.localStorage.getItem(MONEY_COMING_SKIP_BOOT_KEY) === '1') {
          setBootStage('play_overlay');
          return;
        }
      } catch {
        // ignore storage errors
      }
    }
    setBootStage(next);
  }, []);

  const triggerWheelBonus = useCallback(
    (baseMult: number) => {
      setWheelSpinning(true);
      playArcadeSound('spin', muted);
      const segIdx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
      const chosen = WHEEL_SEGMENTS[segIdx];
      const segAngle = 360 / WHEEL_SEGMENTS.length;
      const targetDeg = 360 * 4 + (360 - segIdx * segAngle);

      setWheelRotation((prev) => prev + targetDeg);

      wheelTimerRef.current = window.setTimeout(() => {
        const winAmt = Math.round((chosen.value / 10) * Math.max(1, baseMult));
        onUpdateBalance(winAmt);
        setLastWin(winAmt);
        setWheelSpinning(false);
        playArcadeSound('bigwin', muted);
        setBannerText(
          language === 'bn'
            ? `লাকি হুইল বোনাস! ${chosen.label} জিতেছেন!`
            : `LUCKY WHEEL! Won ${chosen.label}`
        );
      }, 1550);
    },
    [language, muted, onUpdateBalance]
  );

  const handleSpin = useCallback(
    (isFreeRespin = false) => {
      if (bootStage !== 'playing' || isSpinning || wheelSpinning) return;
      setBetMenuOpen(false);
      setSettingsOpen(false);

      if (!isFreeRespin && balance < bet) {
        setAutoplay(false);
        setBannerText(
          language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient BDT balance!'
        );
        return;
      }

      if (!isFreeRespin) {
        onUpdateBalance(-bet);
        setLastWin(0);
      }
      setBannerText('');
      setIsSpinning(true);
      playArcadeSound('spin', muted);

      const spinDuration = turbo ? 260 : 620;

      spinTimerRef.current = window.setTimeout(() => {
        const r1 = LEFT_REEL_VALUES[Math.floor(Math.random() * LEFT_REEL_VALUES.length)];
        const r2 = MID_REEL_VALUES[Math.floor(Math.random() * MID_REEL_VALUES.length)];
        const r3 = RIGHT_REEL_VALUES[Math.floor(Math.random() * RIGHT_REEL_VALUES.length)];
        const r4 = BONUS_REEL_VALUES[Math.floor(Math.random() * BONUS_REEL_VALUES.length)];

        setReels([r1, r2, r3, r4]);
        setIsSpinning(false);

        const combinedDigits = Number(`${r1}${r2}${r3}`.replace(/^0+/, '') || '0');
        const baseWin = Math.min(2500, Math.round((combinedDigits / 10) * Math.max(1, bet / 5)));

        if (r4 === 'SCATTER' && unlockedScatter) {
          triggerWheelBonus(Math.max(1, bet / 5));
          return;
        }

        if (r4 === 'ALL RESPIN' && unlocked2x5x) {
          setBannerText(
            language === 'bn' ? 'ALL RESPIN! ফ্রি রিস্পিন চলছে...' : 'ALL RESPIN! Free re-spin...'
          );
          spinTimerRef.current = window.setTimeout(() => handleSpin(true), 520);
          return;
        }

        let mult = 1;
        if (unlocked2x5x) {
          if (r4 === '2x WIN') mult = 2;
          if (r4 === '5x WIN') mult = 5;
          if (r4 === '10x WIN') mult = 10;
        }

        const finalWin = baseWin * mult;
        if (finalWin > 0) {
          onUpdateBalance(finalWin);
          setLastWin(finalWin);
          playArcadeSound(finalWin >= bet * 6 ? 'bigwin' : 'win', muted);
          setBannerText(language === 'bn' ? 'অভিনন্দন! জিতেছেন' : 'BIG WIN!');
        } else {
          setBannerText(language === 'bn' ? 'আবার স্পিন করুন!' : 'Spin again for bonus!');
        }
      }, spinDuration);
    },
    [
      balance,
      bet,
      bootStage,
      isSpinning,
      language,
      muted,
      onUpdateBalance,
      triggerWheelBonus,
      turbo,
      unlocked2x5x,
      unlockedScatter,
      wheelSpinning,
    ]
  );

  // Autoplay loop
  useEffect(() => {
    if (!autoplay || bootStage !== 'playing' || isSpinning || wheelSpinning) return;
    autoTimerRef.current = window.setTimeout(() => {
      handleSpin(false);
    }, turbo ? 480 : 950);
    return () => {
      if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
    };
  }, [autoplay, bootStage, handleSpin, isSpinning, turbo, wheelSpinning]);

  // STAGES 1 & 2: JILI Black Splash (15:03:15) -> Crimson Mosaic Loading Screen (15:03:27)
  if (bootStage === 'jili_splash' || bootStage === 'loading') {
    return (
      <MoneyComingLoadingScreens
        stage={bootStage}
        language={language}
        balance={balance}
        isFullscreen={isFullscreen}
        topMenuOpen={topMenuOpen}
        muted={muted}
        onTopMenuOpenChange={setTopMenuOpen}
        onToggleFullscreen={handleToggleFullscreen}
        onStageDone={handleBootStageDone}
        onBack={onClose}
        onOpenDeposit={onOpenDeposit}
        onOpenPromotions={onOpenPromotions}
        onSelectGame={onSelectGame}
      />
    );
  }

  // STAGES 3, 4 & LIVE GAMEPLAY: Full-Screen Authentic JILI Money Coming Cabinet
  return (
    <div
      className="w-full h-[100dvh] sm:w-auto sm:aspect-[45/88] mx-auto relative overflow-hidden select-none text-white flex flex-col justify-between"
      style={{
        backgroundColor: '#230503',
        backgroundImage: `
          radial-gradient(circle at 50% 34%, rgba(168, 42, 16, 0.42) 0%, rgba(44, 8, 5, 0.92) 68%, rgba(12, 3, 2, 1) 100%),
          repeating-linear-gradient(90deg, rgba(251, 146, 60, 0.08) 0px, rgba(251, 146, 60, 0.08) 6px, rgba(0, 0, 0, 0.25) 6px, rgba(0, 0, 0, 0.25) 9px),
          repeating-linear-gradient(0deg, rgba(251, 146, 60, 0.08) 0px, rgba(251, 146, 60, 0.08) 6px, rgba(0, 0, 0, 0.25) 6px, rgba(0, 0, 0, 0.25) 9px)
        `,
      }}
    >
      {/* Top JILI Pull-Down Navigation Bar */}
      <SuperAceTopPullDrawer
        language={language}
        balance={balance}
        currentGameId="money-coming"
        isFullscreen={isFullscreen}
        isOpen={topMenuOpen}
        onOpenChange={setTopMenuOpen}
        onToggleFullscreen={handleToggleFullscreen}
        onBack={onClose}
        onHome={onClose}
        onOpenDeposit={onOpenDeposit}
        onOpenPromotions={onOpenPromotions}
        onSelectGame={onSelectGame}
      />

      {/* Left Edge JILI & Settings Tabs (visible behind Event modal just like Screenshot 150352) */}
      <div className="absolute left-0 top-[7%] z-20 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => {
            playArcadeSound('chip', muted);
            setBootStage('event_modal');
          }}
          aria-label="Open JILI Event"
          className="relative w-7 h-14 rounded-r-lg bg-gradient-to-b from-[#3B3019] via-[#261F10] to-[#171209] border border-l-0 border-[#9E8040]/80 shadow-lg flex items-center justify-center hover:brightness-125 active:scale-95 transition-all cursor-pointer"
        >
          {!eventJoined && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-600 ring-1 ring-red-200" />
          )}
          <span
            className="font-serif font-black text-[11px] tracking-widest text-[#E5C16C]"
            style={{ writingMode: 'vertical-rl' }}
          >
            JILI
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            playArcadeSound('chip', muted);
            setSettingsOpen((s) => !s);
          }}
          aria-label="Game Settings"
          className="w-7 h-10 rounded-r-lg bg-gradient-to-b from-[#3B3019] via-[#261F10] to-[#171209] border border-l-0 border-[#9E8040]/80 shadow-lg flex items-center justify-center text-[#E5C16C] hover:brightness-125 active:scale-95 transition-all cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Settings Popover */}
      {settingsOpen && bootStage === 'playing' && (
        <div className="absolute left-9 top-[15%] z-30 w-44 rounded-xl bg-[#1A140B]/95 border border-[#A68942]/80 p-2.5 shadow-2xl space-y-2 text-xs">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="w-full px-2.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-between"
          >
            <span className="flex items-center gap-1.5 font-semibold text-amber-100">
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              <span>{language === 'bn' ? 'সাউন্ড' : 'Sound'}</span>
            </span>
            <span className={muted ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
              {muted ? 'OFF' : 'ON'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSettingsOpen(false);
              setBootStage('event_modal');
            }}
            className="w-full px-2.5 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 font-bold text-left"
          >
            SLOT_Tournament
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full px-2.5 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 font-bold text-left"
          >
            {language === 'bn' ? 'হোম পেইজে ফিরুন' : 'Back to Home'}
          </button>
        </div>
      )}

      {/* UPPER CABINET: Gold-Arched Quilted Emerald Lucky Wheel (exact match to Screenshot 150338) */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-2.5 pt-4 pb-1">
        <div className="relative w-full max-w-[365px] flex flex-col items-center">
          {/* Ornate Golden Arch Frame housing Quilted Green Felt + 8-Segment Wheel */}
          <div className="relative w-[88%] pt-3 pb-3 px-3 rounded-t-[160px] rounded-b-lg bg-gradient-to-b from-[#0A4F1E] via-[#063814] to-[#04230D] border-[4px] border-[#C99A3B] shadow-[0_0_28px_rgba(0,0,0,0.85),inset_0_0_24px_rgba(0,0,0,0.75)] flex flex-col items-center">
            {/* Top Emerald Diamond Pointer with $ */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 w-8 h-8 rotate-45 bg-gradient-to-b from-[#16A34A] to-[#064E3B] border-2 border-[#EAB308] shadow-[0_2px_10px_rgba(0,0,0,0.8)] flex items-center justify-center">
              <span className="-rotate-45 font-display font-black text-sm text-[#FEF08A]">$</span>
            </div>

            {/* Golden Ring & Rotating Wheel */}
            <div className="relative w-[220px] h-[220px] sm:w-[238px] sm:h-[238px] rounded-full p-2 bg-gradient-to-b from-[#FDE047] via-[#B45309] to-[#78350F] shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
              <div className="relative w-full h-full rounded-full overflow-hidden border-[3px] border-[#5B370C]">
                <svg
                  viewBox="0 0 200 200"
                  className="w-full h-full transition-transform duration-[1500ms] ease-out"
                  style={{ transform: `rotate(${wheelRotation}deg)` }}
                >
                  {WHEEL_SEGMENTS.map((seg, i) => {
                    const angle = 360 / WHEEL_SEGMENTS.length;
                    const startDeg = i * angle - angle / 2 - 90;
                    const endDeg = startDeg + angle;
                    const startRad = (startDeg * Math.PI) / 180;
                    const endRad = (endDeg * Math.PI) / 180;
                    const x1 = 100 + 100 * Math.cos(startRad);
                    const y1 = 100 + 100 * Math.sin(startRad);
                    const x2 = 100 + 100 * Math.cos(endRad);
                    const y2 = 100 + 100 * Math.sin(endRad);
                    const midAngle = i * angle;

                    return (
                      <g key={seg.label}>
                        <path
                          d={`M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                          fill={seg.color}
                          stroke="#926318"
                          strokeWidth="1.5"
                        />
                        <text
                          x="100"
                          y="31"
                          fill={seg.textColor}
                          fontFamily="Outfit, sans-serif"
                          fontWeight="900"
                          fontSize="16"
                          textAnchor="middle"
                          transform={`rotate(${midAngle} 100 100)`}
                        >
                          {seg.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Central Embossed Gold $ Coin Hub */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-b from-[#FEF08A] via-[#CA8A04] to-[#78350F] border-[3px] border-[#FEF9C3] shadow-[0_0_18px_rgba(0,0,0,0.8)] flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full border-2 border-[#78350F]/80 bg-gradient-to-b from-[#EAB308] to-[#92400E] flex items-center justify-center">
                      <span className="font-display font-black text-3xl text-[#FEF9C3] drop-shadow-[0_2px_2px_rgba(69,26,3,0.9)]">
                        $
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Money Coming Logo Strip overlapping bottom of wheel */}
          <div className="-mt-6 z-20 pointer-events-none">
            <MoneyComingLogoSvg className="w-[205px] sm:w-[220px]" />
          </div>

          {/* Gold Ornamental Bet Unlock Plaques (exact match to Screenshot 150338) */}
          <div className="w-full -mt-1.5 rounded-t-xl bg-gradient-to-b from-[#5E4521] via-[#3A2913] to-[#261A0C] border-2 border-[#C89E48] px-2.5 py-1.5 space-y-1 shadow-lg">
            <div
              className={`rounded-md px-2.5 py-0.5 border flex items-center justify-center gap-2 text-xs font-bold transition-colors ${
                unlockedScatter
                  ? 'bg-[#6F5326]/90 border-[#FDE047]/80 text-[#FEF9C3]'
                  : 'bg-black/45 border-[#8F7035]/50 text-amber-200/70'
              }`}
            >
              <span>Bet</span>
              <span className="font-display font-black text-sm text-[#FDE047]">5</span>
              <span>unlock</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-700 border border-[#FDE047] text-[10px] font-black text-[#FEF08A]">
                SCATTER
              </span>
            </div>
            <div className="rounded-md px-2.5 py-0.5 border bg-[#6F5326]/90 border-[#EAB308]/80 text-[#FEF9C3] flex items-center justify-center gap-1.5 text-xs font-bold">
              <span>Bet</span>
              <span className="font-display font-black text-sm text-[#FDE047]">1</span>
              <span>unlock</span>
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 border border-[#FEF08A] text-[10px] font-black text-white">
                2x
              </span>
              <span className="px-1.5 py-0.5 rounded-full bg-purple-700 border border-[#FEF08A] text-[10px] font-black text-white">
                5x
              </span>
              <span className="px-1.5 py-0.5 rounded-full bg-sky-600 border border-[#FEF08A] text-[10px] font-black text-white">
                RESPIN
              </span>
            </div>
          </div>

          {/* 3 Curved Cylindrical Emerald Reels + 4th Golden Bonus Reel */}
          <div className="w-full p-1.5 rounded-b-xl bg-gradient-to-b from-[#D9AA4A] via-[#92651C] to-[#5B3A0B] border-2 border-t-0 border-[#E5BF6A] shadow-[0_10px_28px_rgba(0,0,0,0.85)]">
            <div className="grid grid-cols-4 gap-1 bg-[#140A04] p-1 rounded-lg">
              {reels.slice(0, 3).map((val, idx) => (
                <div
                  key={idx}
                  className={`relative overflow-hidden h-[96px] sm:h-[108px] rounded-[5px] bg-gradient-to-b from-[#042814] via-[#138A3E] to-[#031F0F] border border-[#22C55E]/40 flex items-center justify-center shadow-[inset_0_12px_14px_rgba(0,0,0,0.65),inset_0_-12px_14px_rgba(0,0,0,0.7)] transition-transform ${
                    isSpinning ? 'animate-pulse scale-[0.97]' : ''
                  }`}
                >
                  <div
                    className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#FACC15]/25 pointer-events-none"
                    aria-hidden="true"
                  />
                  <span
                    className="relative z-10 font-display font-black text-[42px] sm:text-[48px] leading-none text-[#FDE047] tabular-nums"
                    style={{
                      textShadow:
                        '0 3px 0 #78350F, 0 5px 10px rgba(0,0,0,0.9)',
                    }}
                  >
                    {val}
                  </span>
                </div>
              ))}

              {/* 4th Golden Special Reel */}
              <div
                className={`relative overflow-hidden h-[96px] sm:h-[108px] rounded-[5px] bg-gradient-to-b from-[#6B4A14] via-[#E5C15C] to-[#593B0E] border border-[#FEF08A]/80 flex flex-col items-center justify-center px-1 text-center shadow-[inset_0_12px_14px_rgba(0,0,0,0.5),inset_0_-12px_14px_rgba(0,0,0,0.6)] transition-transform ${
                  isSpinning ? 'animate-pulse scale-[0.97]' : ''
                }`}
              >
                {reels[3] === 'SCATTER' ? (
                  <div className="w-14 h-14 rounded-full bg-gradient-to-b from-[#16A34A] to-[#052E16] border-2 border-[#FEF08A] flex items-center justify-center shadow-lg">
                    <span className="font-display font-black text-[9px] text-[#FEF08A] tracking-tight">
                      SCATTER
                    </span>
                  </div>
                ) : reels[3] === 'ALL RESPIN' ? (
                  <div className="w-14 h-14 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#1E3A8A] border-2 border-[#FEF08A] flex flex-col items-center justify-center leading-none shadow-lg">
                    <span className="font-display font-black text-[9px] text-[#FEF08A]">ALL</span>
                    <span className="font-display font-extrabold text-[8.5px] text-white">
                      RESPIN
                    </span>
                  </div>
                ) : (
                  <span className="px-1.5 py-1 rounded-full bg-[#3A1604]/85 border border-[#FEF08A] font-display font-black text-xs text-[#FEF08A] leading-tight shadow">
                    {reels[3]}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Live Win Toast Banner */}
          <div className="w-full min-h-[34px] mt-1.5 flex items-center justify-center">
            {lastWin > 0 ? (
              <WinBurstBanner
                amount={lastWin}
                label={bannerText || (language === 'bn' ? 'অভিনন্দন!' : 'NICE WIN!')}
              />
            ) : (
              <div className="flex items-center gap-4 text-xs font-display font-bold">
                <span className="text-[#E5C16C] tracking-wider">
                  WIN{' '}
                  <span className="text-white text-sm ml-1 tabular-nums">
                    {lastWin.toFixed(2)}
                  </span>
                </span>
                {bannerText && (
                  <span className="text-amber-200/90 text-[11px] font-medium truncate max-w-[165px]">
                    {bannerText}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM JILI CONTROL CONSOLE (matching Screenshot 150352) */}
      <div className="relative z-10 px-4 pb-2.5 pt-1 bg-gradient-to-t from-black/95 via-black/70 to-transparent shrink-0">
        {/* Quick Bet Popover */}
        {betMenuOpen && bootStage === 'playing' && (
          <div className="absolute left-4 bottom-24 z-30 rounded-xl bg-[#19130A]/95 border border-[#B48E42] p-2 shadow-2xl flex items-center gap-1.5">
            {BET_STEPS.map((val, idx) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  playArcadeSound('chip', muted);
                  setBetIndex(idx);
                  setBetMenuOpen(false);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-bold tabular-nums transition-colors cursor-pointer ${
                  idx === betIndex
                    ? 'bg-gradient-to-b from-[#FDE047] to-[#D97706] text-[#1C0A02]'
                    : 'bg-white/10 text-amber-100 hover:bg-white/20'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        )}

        <div className="max-w-[350px] mx-auto flex items-center justify-between gap-2">
          {/* Bet Selector Coin Button */}
          <button
            type="button"
            disabled={isSpinning || bootStage !== 'playing'}
            onClick={() => {
              playArcadeSound('chip', muted);
              setBetMenuOpen((o) => !o);
            }}
            className="flex flex-col items-center gap-0.5 active:scale-95 transition-transform disabled:opacity-60 cursor-pointer"
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-b from-[#3E3219] to-[#1B150A] border-2 border-[#A6863E] shadow-lg flex items-center justify-center text-[#FACC15]">
              <Coins className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-display font-bold text-[#E5C16C] tabular-nums">
              Bet {bet}
            </span>
          </button>

          {/* Giant 3D Glossy Green JILI Spin Button */}
          <button
            type="button"
            onClick={() => handleSpin(false)}
            disabled={isSpinning || wheelSpinning || bootStage !== 'playing'}
            className="relative w-[78px] h-[78px] rounded-full bg-gradient-to-b from-[#4ADE80] via-[#15803D] to-[#052E16] border-[4px] border-[#D4A645] shadow-[0_0_26px_rgba(34,197,94,0.5),inset_0_3px_5px_rgba(255,255,255,0.45)] flex items-center justify-center active:scale-95 transition-transform disabled:opacity-70 cursor-pointer"
          >
            <div className="w-[62px] h-[62px] rounded-full border-2 border-[#FEF08A]/75 flex items-center justify-center">
              <span
                className="font-serif font-black text-lg tracking-wider text-[#FACC15]"
                style={{ textShadow: '0 2px 3px rgba(0,0,0,0.85)' }}
              >
                {isSpinning ? '...' : 'JILI'}
              </span>
            </div>
          </button>

          {/* Autoplay & Turbo Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={bootStage !== 'playing'}
              onClick={() => {
                playArcadeSound('chip', muted);
                setAutoplay((a) => !a);
              }}
              aria-label="Toggle Autoplay"
              className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                autoplay
                  ? 'bg-emerald-600 border-[#FEF08A] text-white shadow-[0_0_12px_rgba(52,211,153,0.7)]'
                  : 'bg-gradient-to-b from-[#3E3219] to-[#1B150A] border-[#A6863E] text-[#E5C16C]'
              }`}
            >
              <RotateCw className={`w-4 h-4 ${autoplay ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              disabled={bootStage !== 'playing'}
              onClick={() => {
                playArcadeSound('chip', muted);
                setTurbo((t) => !t);
              }}
              aria-label="Toggle Turbo"
              className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                turbo
                  ? 'bg-amber-400 border-white text-[#230503] shadow-[0_0_14px_rgba(250,204,21,0.8)]'
                  : 'bg-gradient-to-b from-[#3E3219] to-[#1B150A] border-[#A6863E] text-[#E5C16C]'
              }`}
            >
              <Zap className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Authentic JILI Bottom Footer Strip (LV 0 | Balance | v_12_41 | Wi-Fi) */}
        <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[11px] text-amber-200/85">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono text-slate-400">v_12_41</span>
            <span className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-[9px] font-display font-bold text-slate-300">
              LV 0
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-display">
            <span className="text-[#D4AF37] font-bold">Balance</span>
            <span className="text-white font-extrabold tabular-nums text-xs">
              {balance.toFixed(2)}
            </span>
          </div>

          <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
        </div>
      </div>

      {/* STAGE 3 OVERLAY: Dimmed Money Coming + Glowing Gold PLAY Button (15:03:38) */}
      {bootStage === 'play_overlay' && (
        <MoneyComingPlayOverlay
          onPlay={() => {
            playArcadeSound('chip', muted);
            setBootStage('event_modal');
          }}
        />
      )}

      {/* STAGE 4 OVERLAY: JILI Event SLOT_Tournament Popup Modal (15:03:52) */}
      {bootStage === 'event_modal' && (
        <MoneyComingEventModal
          language={language}
          muted={muted}
          onAccept={() => {
            setEventJoined(true);
            setBootStage('playing');
          }}
          onClose={() => {
            setBootStage('playing');
          }}
        />
      )}
    </div>
  );
};
