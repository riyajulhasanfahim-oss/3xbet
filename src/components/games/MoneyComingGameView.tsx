import React, { useState } from 'react';
import { RotateCw, X, Zap } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { MarqueeBulbRing, SoundToggleButton, WinBurstBanner } from './ArcadeEffects';

interface MoneyComingGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

const WHEEL_SEGMENTS = [
  { label: '50', value: 50, color: '#0E9F35', textColor: '#FFFFFF' },
  { label: '200', value: 200, color: '#FDE047', textColor: '#1E293B' },
  { label: '2,000', value: 2000, color: '#C81E1E', textColor: '#FFFFFF' },
  { label: '500', value: 500, color: '#FDE047', textColor: '#1E293B' },
  { label: '100', value: 100, color: '#0E9F35', textColor: '#FFFFFF' },
  { label: '300', value: 300, color: '#FDE047', textColor: '#1E293B' },
  { label: '150', value: 150, color: '#0E9F35', textColor: '#FFFFFF' },
  { label: '1,000', value: 1000, color: '#FDE047', textColor: '#1E293B' },
];

const LEFT_REEL_VALUES = ['0', '1', '5', '10', '00'];
const MID_REEL_VALUES = ['0', '1', '2', '5'];
const RIGHT_REEL_VALUES = ['0', '1', '5', '00'];
const BONUS_REEL_VALUES = ['2x WIN', '5x WIN', '10x WIN', 'WHEEL', 'RESPIN', '—'];

const BET_STEPS = [1, 5, 10, 50, 100];

export const MoneyComingGameView: React.FC<MoneyComingGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [betIndex, setBetIndex] = useState(2);
  const [reels, setReels] = useState<[string, string, string, string]>(['10', '1', '5', '2x WIN']);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [lastWin, setLastWin] = useState(0);
  const [turbo, setTurbo] = useState(false);
  const [bannerText, setBannerText] = useState('');
  const [muted, setMuted] = useState(false);

  const bet = BET_STEPS[betIndex];
  const unlocked2x5x = bet >= 1;
  const unlockedScatter = bet >= 5;

  const triggerWheelBonus = (baseMult: number) => {
    setWheelSpinning(true);
    playArcadeSound('spin', muted);
    const segIdx = Math.floor(Math.random() * WHEEL_SEGMENTS.length);
    const chosen = WHEEL_SEGMENTS[segIdx];
    const segAngle = 360 / WHEEL_SEGMENTS.length;
    const targetDeg = 360 * 4 + (360 - (segIdx * segAngle + segAngle / 2));

    setWheelRotation((prev) => prev + targetDeg);

    window.setTimeout(() => {
      const winAmt = Math.round((chosen.value / 10) * Math.max(1, baseMult));
      onUpdateBalance(winAmt);
      setLastWin(winAmt);
      setWheelSpinning(false);
      playArcadeSound('bigwin', muted);
      setBannerText(
        language === 'bn'
          ? `হুইল বোনাস! ${chosen.label} হিট করেছে!`
          : `WHEEL BONUS! Landed on ${chosen.label}`
      );
    }, 1600);
  };

  const handleSpin = (isFreeRespin = false) => {
    if (isSpinning || wheelSpinning) return;
    if (!isFreeRespin && balance < bet) {
      setBannerText(
        language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient demo balance!'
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

    window.setTimeout(() => {
      const r1 = LEFT_REEL_VALUES[Math.floor(Math.random() * LEFT_REEL_VALUES.length)];
      const r2 = MID_REEL_VALUES[Math.floor(Math.random() * MID_REEL_VALUES.length)];
      const r3 = RIGHT_REEL_VALUES[Math.floor(Math.random() * RIGHT_REEL_VALUES.length)];
      const r4 = BONUS_REEL_VALUES[Math.floor(Math.random() * BONUS_REEL_VALUES.length)];

      setReels([r1, r2, r3, r4]);
      setIsSpinning(false);

      const combinedDigits = Number(`${r1}${r2}${r3}`.replace(/^0+/, '') || '0');
      const baseWin = Math.min(2500, Math.round((combinedDigits / 10) * (bet / 5)));

      if (r4 === 'WHEEL' && unlockedScatter) {
        triggerWheelBonus(bet / 5);
        return;
      }

      if (r4 === 'RESPIN' && unlocked2x5x) {
        setBannerText(
          language === 'bn' ? 'ফ্রি রিস্পিন চলছে!' : 'FREE RESPIN TRIGGERED!'
        );
        window.setTimeout(() => handleSpin(true), 550);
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
        setBannerText(
          language === 'bn'
            ? `অভিনন্দন! জিতেছেন`
            : `NICE WIN!`
        );
      } else {
        setBannerText(
          language === 'bn' ? 'আবার স্পিন করুন!' : 'Spin again for bonus!'
        );
      }
    }, spinDuration);
  };

  return (
    <div
      className="w-full max-w-md rounded-2xl text-white shadow-[0_0_40px_rgba(245,158,11,0.45)] border-2 border-amber-400/80 overflow-hidden flex flex-col max-h-[94vh]"
      style={{
        backgroundColor: '#4A160D',
        backgroundImage:
          'radial-gradient(rgba(255,190,100,0.14) 1px, transparent 1px)',
        backgroundSize: '10px 10px',
      }}
    >
      {/* Top JILI Header */}
      <div className="px-3.5 py-2 bg-[#2B0B06]/95 border-b border-amber-500/45 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-gradient-to-b from-amber-300 to-amber-600 text-[#2B0B06] font-display font-extrabold text-xs tracking-wider shadow">
            JILI
          </span>
          <span className="font-display font-bold text-sm text-amber-200 truncate">
            {game.title}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <SoundToggleButton muted={muted} onToggle={() => setMuted((m) => !m)} />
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

      {/* Main Cabinet Body */}
      <div className="p-3 sm:p-4 space-y-2.5 overflow-y-auto flex-1 flex flex-col items-center relative">
        {/* Golden Prize Wheel with twinkling marquee bulbs */}
        <div className="relative flex flex-col items-center">
          <div className="z-20 -mb-3 w-7 h-7 rotate-45 bg-gradient-to-b from-[#34D399] to-[#059669] border-2 border-[#FEF08A] shadow-[0_0_12px_rgba(253,224,71,0.85)] flex items-center justify-center">
            <span className="-rotate-45 font-display font-extrabold text-xs text-white">$</span>
          </div>

          <div className="relative p-2.5 rounded-full bg-gradient-to-b from-[#FEF08A] via-[#D97706] to-[#92400E] shadow-[0_0_32px_rgba(245,158,11,0.55)]">
            <MarqueeBulbRing count={16} colorA="#FEF08A" colorB="#4ADE80" />
            <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-full overflow-hidden border-4 border-[#065F46]">
              <svg
                viewBox="0 0 200 200"
                className="w-full h-full transition-transform duration-[1500ms] ease-out"
                style={{ transform: `rotate(${wheelRotation}deg)` }}
              >
                {WHEEL_SEGMENTS.map((seg, i) => {
                  const angle = 360 / WHEEL_SEGMENTS.length;
                  const startRad = ((i * angle - 90) * Math.PI) / 180;
                  const endRad = (((i + 1) * angle - 90) * Math.PI) / 180;
                  const x1 = 100 + 100 * Math.cos(startRad);
                  const y1 = 100 + 100 * Math.sin(startRad);
                  const x2 = 100 + 100 * Math.cos(endRad);
                  const y2 = 100 + 100 * Math.sin(endRad);
                  const midAngle = i * angle + angle / 2;

                  return (
                    <g key={seg.label}>
                      <path
                        d={`M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                        fill={seg.color}
                        stroke="#B45309"
                        strokeWidth="1.5"
                      />
                      <text
                        x="100"
                        y="30"
                        fill={seg.textColor}
                        fontFamily="Outfit, sans-serif"
                        fontWeight="800"
                        fontSize="14"
                        textAnchor="middle"
                        transform={`rotate(${midAngle} 100 100)`}
                      >
                        {seg.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#B45309] border-2 border-amber-100 shadow-[0_0_16px_rgba(253,224,71,0.9)] flex items-center justify-center">
                  <span className="font-display font-extrabold text-2xl text-[#78350F]">$</span>
                </div>
              </div>
            </div>
          </div>

          {/* Money Coming Shimmering Logo Strip */}
          <div className="-mt-3 z-20 relative overflow-hidden px-4 py-0.5 rounded-full bg-gradient-to-b from-[#DC2626] to-[#7F1D1D] border-2 border-[#FEF08A] shadow-[0_4px_14px_rgba(0,0,0,0.65)]">
            <div
              className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-jaya-shimmer pointer-events-none"
              aria-hidden="true"
            />
            <span className="relative z-10 font-display font-extrabold italic text-lg sm:text-xl text-[#FEF08A] tracking-wide drop-shadow">
              {game.title}
            </span>
          </div>
        </div>

        {/* Unlock Tiers */}
        <div className="w-full space-y-1 text-center text-[11px] font-bold">
          <div
            className={`py-1 px-3 rounded-lg border flex items-center justify-center gap-2 ${
              unlockedScatter
                ? 'bg-[#78350F]/85 border-amber-400 text-amber-100 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'bg-black/40 border-white/10 text-slate-400'
            }`}
          >
            <span>Bet 5 unlock</span>
            <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px]">
              WHEEL SCATTER
            </span>
          </div>
          <div className="py-1 px-3 rounded-lg border bg-[#78350F]/85 border-amber-400 text-amber-100 flex items-center justify-center gap-1.5">
            <span>Bet 1 unlock</span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px]">2x</span>
            <span className="px-1.5 py-0.5 rounded bg-purple-600 text-white text-[10px]">5x</span>
            <span className="px-1.5 py-0.5 rounded bg-sky-600 text-white text-[10px]">RESPIN</span>
          </div>
        </div>

        {lastWin > 0 && (
          <div className="w-full">
            <WinBurstBanner
              amount={lastWin}
              label={bannerText || (language === 'bn' ? 'অভিনন্দন!' : 'NICE WIN!')}
            />
          </div>
        )}

        {/* 4-Reel Machine with Glass Highlights */}
        <div className="w-full p-2 rounded-xl bg-gradient-to-b from-[#FDE047] via-[#D97706] to-[#78350F] shadow-[0_0_24px_rgba(245,158,11,0.4)] border border-amber-200">
          <div className="grid grid-cols-4 gap-1.5">
            {reels.slice(0, 3).map((val, idx) => (
              <div
                key={idx}
                className={`relative overflow-hidden h-20 rounded-lg bg-gradient-to-b from-[#064E3B] via-[#10B981] to-[#064E3B] border-2 border-amber-300/80 flex items-center justify-center shadow-inner ${
                  isSpinning ? 'animate-pulse scale-95' : ''
                }`}
              >
                <div
                  className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent pointer-events-none"
                  aria-hidden="true"
                />
                <span className="relative z-10 font-display font-extrabold text-3xl text-[#FEF08A] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] tabular-nums">
                  {val}
                </span>
              </div>
            ))}

            {/* 4th Gold Bonus Reel */}
            <div
              className={`relative overflow-hidden h-20 rounded-lg bg-gradient-to-b from-[#FEF08A] via-[#FDE047] to-[#D97706] border-2 border-amber-100 flex items-center justify-center text-center px-1 shadow-inner ${
                isSpinning ? 'animate-pulse scale-95' : ''
              }`}
            >
              <div
                className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent animate-jaya-shimmer pointer-events-none"
                aria-hidden="true"
              />
              <span className="relative z-10 font-display font-extrabold text-xs sm:text-sm text-[#7C2D12] leading-tight">
                {reels[3]}
              </span>
            </div>
          </div>
        </div>

        {/* Status */}
        {lastWin === 0 && (
          <div className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-black/40 border border-amber-500/20 text-xs">
            <span className="font-display font-bold text-amber-300">
              WIN <span className="text-white text-sm ml-1 tabular-nums">{lastWin.toFixed(2)}</span>
            </span>
            <span className="text-amber-100 truncate max-w-[190px]">
              {bannerText || (language === 'bn' ? 'স্পিন বাটনে চাপ দিন' : 'Tap JILI to Spin')}
            </span>
          </div>
        )}

        {/* Bottom Control Row */}
        <div className="w-full flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={isSpinning}
            onClick={() => {
              playArcadeSound('chip', muted);
              setBetIndex((i) => (i + 1) % BET_STEPS.length);
            }}
            className="px-3 py-2 rounded-xl bg-[#78350F] border border-amber-400/70 text-xs font-display font-bold text-amber-100 hover:bg-[#92400E] tabular-nums shadow"
          >
            Bet {bet}
          </button>

          <button
            type="button"
            onClick={() => handleSpin(false)}
            disabled={isSpinning || wheelSpinning}
            className="relative overflow-hidden w-16 h-16 rounded-full bg-gradient-to-b from-[#4ADE80] via-[#16A34A] to-[#15803D] border-4 border-[#FEF08A] shadow-[0_0_22px_rgba(74,222,128,0.6)] flex items-center justify-center active:scale-95 transition-transform disabled:opacity-60"
          >
            <span className="font-display font-extrabold text-sm text-[#FEF08A] drop-shadow">
              {isSpinning ? '...' : 'JILI'}
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => triggerWheelBonus(bet / 5)}
              disabled={isSpinning || wheelSpinning}
              title={language === 'bn' ? 'বোনাস হুইল টেস্ট' : 'Spin Bonus Wheel'}
              className="w-10 h-10 rounded-full bg-[#78350F] border border-amber-400/60 flex items-center justify-center text-amber-200 hover:bg-[#92400E] disabled:opacity-50 shadow"
            >
              <RotateCw className={`w-4 h-4 ${wheelSpinning ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setTurbo((t) => !t)}
              title="Turbo"
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all shadow ${
                turbo
                  ? 'bg-amber-400 border-white text-[#2B0B06] shadow-[0_0_12px_rgba(250,204,21,0.75)]'
                  : 'bg-[#78350F] border-amber-400/60 text-amber-200'
              }`}
            >
              <Zap className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Balance Readout */}
        <div className="w-full flex items-center justify-between text-xs text-amber-200/90 pt-1 border-t border-white/10">
          <span>
            Balance{' '}
            <strong className="text-white font-display tabular-nums ml-1">
              {balance.toFixed(2)} BDT
            </strong>
          </span>
          <span className="text-[10px] text-emerald-400 font-semibold">VIP TURBO</span>
        </div>
      </div>
    </div>
  );
};
