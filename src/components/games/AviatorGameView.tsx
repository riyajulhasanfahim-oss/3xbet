import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCw, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';
import { playArcadeSound } from '../../utils/gameEffects';
import { SoundToggleButton } from './ArcadeEffects';

interface AviatorGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onClose: () => void;
}

type BetPanelState = {
  stake: number;
  queued: boolean;
  activeInRound: boolean;
  cashedOutAt: number | null;
  autoCashOut: boolean;
  autoTarget: number;
  autoplay: boolean;
};

type SparkParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
};

const INITIAL_HISTORY = [48.73, 1.08, 6.58, 1.54, 1.12, 2.74, 2.27, 9.92, 2.41];
const STAR_FIELD = Array.from({ length: 28 }, (_, i) => ({
  x: ((i * 67 + 19) % 100) / 100,
  y: ((i * 43 + 11) % 100) / 100,
  size: (i % 3) * 0.65 + 0.8,
  phase: i * 0.7,
}));

export const AviatorGameView: React.FC<AviatorGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onClose,
}) => {
  const [history, setHistory] = useState<number[]>(INITIAL_HISTORY);
  const [phase, setPhase] = useState<'waiting' | 'flying' | 'crashed'>('waiting');
  const [countdown, setCountdown] = useState<number>(3);
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [lastToast, setLastToast] = useState<string>('');
  const [totalWinBdt, setTotalWinBdt] = useState<number>(46671.42);
  const [totalBetsCount, setTotalBetsCount] = useState<number>(1571);
  const [muted, setMuted] = useState(false);

  const [panel1, setPanel1] = useState<BetPanelState>({
    stake: 10,
    queued: false,
    activeInRound: false,
    cashedOutAt: null,
    autoCashOut: false,
    autoTarget: 2.0,
    autoplay: false,
  });

  const [panel2, setPanel2] = useState<BetPanelState>({
    stake: 10,
    queued: false,
    activeInRound: false,
    cashedOutAt: null,
    autoCashOut: false,
    autoTarget: 2.0,
    autoplay: false,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const crashPointRef = useRef<number>(2.5);
  const sparksRef = useRef<SparkParticle[]>([]);
  const panel1Ref = useRef(panel1);
  const panel2Ref = useRef(panel2);
  const balanceRef = useRef(balance);
  const phaseRef = useRef(phase);
  const mutedRef = useRef(muted);

  panel1Ref.current = panel1;
  panel2Ref.current = panel2;
  balanceRef.current = balance;
  phaseRef.current = phase;
  mutedRef.current = muted;

  const drawCanvas = (
    mult: number,
    currentPhase: 'waiting' | 'flying' | 'crashed',
    elapsedSec: number
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const timeSec = performance.now() / 1000;
    ctx.clearRect(0, 0, w, h);

    // Rich cosmic cockpit gradient shifted dynamically as multiplier climbs
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.48, 10, w * 0.5, h * 0.48, w * 0.78);
    bgGrad.addColorStop(0, mult >= 5 ? '#4C1D95' : mult >= 2 ? '#3B1254' : '#29103B');
    bgGrad.addColorStop(0.55, '#120C1E');
    bgGrad.addColorStop(1, '#06070C');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle cockpit altitude grid lines
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (let y = 36; y < h; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();

    // Twinkling starfield
    STAR_FIELD.forEach((s) => {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * 2.4 + s.phase));
      ctx.fillStyle = `rgba(253, 224, 71, ${alpha * 0.85})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle rotating sunburst rays from bottom-left origin
    ctx.save();
    for (let i = 0; i < 18; i++) {
      if (i % 2 === 0) continue;
      const offset = (timeSec * 0.04) % (Math.PI / 18);
      const aStart = (i * Math.PI) / 36 + offset;
      const aEnd = ((i + 1) * Math.PI) / 36 + offset;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(Math.cos(aStart) * w * 1.4, h - Math.sin(aStart) * w * 1.4);
      ctx.lineTo(Math.cos(aEnd) * w * 1.4, h - Math.sin(aEnd) * w * 1.4);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fill();
    }
    ctx.restore();

    const progress = Math.min(1, elapsedSec / 7.5);
    const padX = 14;
    const padBottom = 14;
    const endX = padX + (w - padX * 2 - 64) * (0.12 + progress * 0.88);
    const endY = h - padBottom - (h - padBottom - 44) * Math.pow(progress, 0.85);

    if (currentPhase === 'flying') {
      // Spawn trailing plasma sparks
      if (Math.random() < 0.75) {
        sparksRef.current.push({
          x: endX - 10,
          y: endY + 2,
          vx: -1.4 - Math.random() * 1.8,
          vy: 0.4 + Math.random() * 1.4,
          life: 1,
          color: Math.random() > 0.4 ? '#FDE047' : '#F87171',
          size: 1.5 + Math.random() * 2,
        });
      }

      // Translucent crimson-amber glow under curve
      const grad = ctx.createLinearGradient(0, endY, 0, h);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.56)');
      grad.addColorStop(0.65, 'rgba(185, 28, 28, 0.22)');
      grad.addColorStop(1, 'rgba(127, 29, 29, 0.06)');

      ctx.beginPath();
      ctx.moveTo(padX, h - padBottom);
      ctx.quadraticCurveTo(
        padX + (endX - padX) * 0.55,
        h - padBottom - (h - padBottom - endY) * 0.16,
        endX,
        endY
      );
      ctx.lineTo(endX, h - padBottom);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Outer glowing red curve stroke + bright white-hot inner line
      ctx.save();
      ctx.shadowColor = '#EF4444';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(padX, h - padBottom);
      ctx.quadraticCurveTo(
        padX + (endX - padX) * 0.55,
        h - padBottom - (h - padBottom - endY) * 0.16,
        endX,
        endY
      );
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.strokeStyle = '#FECACA';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // Red neon plane with glowing engine aura
      ctx.save();
      ctx.translate(endX + 6, endY - 6);
      ctx.rotate(-0.18 + Math.sin(timeSec * 8) * 0.025);
      ctx.shadowColor = '#F87171';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.2;

      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-18, -2);
      ctx.lineTo(-26, -13);
      ctx.lineTo(-13, -4);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-4, 1);
      ctx.lineTo(8, 12);
      ctx.lineTo(14, 2);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-2, -5);
      ctx.lineTo(10, -11);
      ctx.lineTo(15, -4);
      ctx.closePath();
      ctx.fill();

      // Spinning propeller glow
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const propLen = 7 + Math.sin(timeSec * 36) * 4;
      ctx.moveTo(23, -propLen);
      ctx.lineTo(23, propLen);
      ctx.stroke();
      ctx.restore();
    }

    // Update & render sparks (plasma trail + crash burst)
    sparksRef.current = sparksRef.current
      .map((sp) => ({
        ...sp,
        x: sp.x + sp.vx,
        y: sp.y + sp.vy,
        life: sp.life - 0.04,
      }))
      .filter((sp) => sp.life > 0);

    sparksRef.current.forEach((sp) => {
      ctx.save();
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.color;
      ctx.shadowColor = sp.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  };

  // Continuous round loop: Waiting (3s) -> Flying -> Crashed (2.2s) -> Waiting
  useEffect(() => {
    let rafId = 0;
    let timerId = 0;
    let isMounted = true;

    const startWaiting = () => {
      if (!isMounted) return;
      setPhase('waiting');
      setMultiplier(1.0);
      setCountdown(3);
      drawCanvas(1.0, 'waiting', 0);

      // Auto-queue autoplay bets if active
      setPanel1((p) => ({
        ...p,
        activeInRound: false,
        cashedOutAt: null,
        queued: p.autoplay ? true : p.queued,
      }));
      setPanel2((p) => ({
        ...p,
        activeInRound: false,
        cashedOutAt: null,
        queued: p.autoplay ? true : p.queued,
      }));

      let left = 3;
      const tickCount = () => {
        if (!isMounted) return;
        left -= 1;
        if (left > 0) {
          setCountdown(left);
          timerId = window.setTimeout(tickCount, 900);
        } else {
          startFlight();
        }
      };
      timerId = window.setTimeout(tickCount, 900);
    };

    const startFlight = () => {
      if (!isMounted) return;

      // Deduct queued bets
      const p1 = panel1Ref.current;
      const p2 = panel2Ref.current;
      let deducted = 0;

      if (p1.queued && balanceRef.current >= p1.stake) {
        deducted += p1.stake;
        setPanel1((prev) => ({ ...prev, queued: false, activeInRound: true, cashedOutAt: null }));
      } else if (p1.queued) {
        setPanel1((prev) => ({ ...prev, queued: false, activeInRound: false }));
      }

      if (p2.queued && balanceRef.current - deducted >= p2.stake) {
        deducted += p2.stake;
        setPanel2((prev) => ({ ...prev, queued: false, activeInRound: true, cashedOutAt: null }));
      } else if (p2.queued) {
        setPanel2((prev) => ({ ...prev, queued: false, activeInRound: false }));
      }

      if (deducted > 0) {
        onUpdateBalance(-deducted);
        setTotalBetsCount((c) => c + 1);
      }

      // Generate weighted realistic crash point (1.10x to 14.5x)
      const r = Math.random();
      const target =
        r < 0.25
          ? 1.12 + Math.random() * 0.45
          : r < 0.72
          ? 1.55 + Math.random() * 2.1
          : r < 0.92
          ? 3.6 + Math.random() * 4.5
          : 8.0 + Math.random() * 6.5;
      crashPointRef.current = Number(target.toFixed(2));

      setPhase('flying');
      const startTs = performance.now();

      const animate = (now: number) => {
        if (!isMounted) return;
        const elapsed = (now - startTs) / 1000;
        const nextMult = Number((1 + elapsed * 0.42 + elapsed * elapsed * 0.09).toFixed(2));

        // Auto Cash Out checks
        const cur1 = panel1Ref.current;
        if (cur1.activeInRound && cur1.autoCashOut && nextMult >= cur1.autoTarget) {
          const payout = Number((cur1.stake * cur1.autoTarget).toFixed(2));
          onUpdateBalance(Math.round(payout));
          setTotalWinBdt((w) => Number((w + payout).toFixed(2)));
          setPanel1((prev) => ({
            ...prev,
            activeInRound: false,
            cashedOutAt: cur1.autoTarget,
          }));
          playArcadeSound('cashout', mutedRef.current);
          setLastToast(`+${Math.round(payout)} BDT (${cur1.autoTarget.toFixed(2)}x)`);
        }

        const cur2 = panel2Ref.current;
        if (cur2.activeInRound && cur2.autoCashOut && nextMult >= cur2.autoTarget) {
          const payout = Number((cur2.stake * cur2.autoTarget).toFixed(2));
          onUpdateBalance(Math.round(payout));
          setTotalWinBdt((w) => Number((w + payout).toFixed(2)));
          setPanel2((prev) => ({
            ...prev,
            activeInRound: false,
            cashedOutAt: cur2.autoTarget,
          }));
          playArcadeSound('cashout', mutedRef.current);
          setLastToast(`+${Math.round(payout)} BDT (${cur2.autoTarget.toFixed(2)}x)`);
        }

        if (nextMult >= crashPointRef.current) {
          const finalCrash = crashPointRef.current;
          // Emit dramatic crash spark explosion
          const c = canvasRef.current;
          const progress = Math.min(1, elapsed / 7.5);
          const cx = c ? 14 + (c.width - 92) * (0.12 + progress * 0.88) : 260;
          const cy = c ? c.height - 14 - (c.height - 58) * Math.pow(progress, 0.85) : 90;
          for (let k = 0; k < 22; k++) {
            const ang = (k / 22) * Math.PI * 2;
            const spd = 1.6 + Math.random() * 2.8;
            sparksRef.current.push({
              x: cx,
              y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 1,
              color: k % 2 === 0 ? '#EF4444' : '#FDE047',
              size: 2 + Math.random() * 2,
            });
          }
          setMultiplier(finalCrash);
          setPhase('crashed');
          drawCanvas(finalCrash, 'crashed', elapsed);
          setHistory((prev) => [finalCrash, ...prev.slice(0, 8)]);
          setPanel1((prev) => ({ ...prev, activeInRound: false }));
          setPanel2((prev) => ({ ...prev, activeInRound: false }));
          timerId = window.setTimeout(startWaiting, 2100);
          return;
        }

        setMultiplier(nextMult);
        drawCanvas(nextMult, 'flying', elapsed);
        rafId = requestAnimationFrame(animate);
      };

      rafId = requestAnimationFrame(animate);
    };

    startWaiting();

    return () => {
      isMounted = false;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, []);

  const handlePanelAction = (
    panelIdx: 1 | 2,
    state: BetPanelState,
    setState: React.Dispatch<React.SetStateAction<BetPanelState>>
  ) => {
    // Active in flying round -> CASH OUT!
    if (phase === 'flying' && state.activeInRound) {
      const win = Number((state.stake * multiplier).toFixed(2));
      onUpdateBalance(Math.round(win));
      setTotalWinBdt((w) => Number((w + win).toFixed(2)));
      playArcadeSound('cashout', muted);
      setState((prev) => ({
        ...prev,
        activeInRound: false,
        cashedOutAt: multiplier,
      }));
      setLastToast(
        language === 'bn'
          ? `প্যানেল ${panelIdx}: ${multiplier.toFixed(2)}x-এ +৳${Math.round(win)} জয়!`
          : `Panel ${panelIdx}: Cashed out +৳${Math.round(win)} at ${multiplier.toFixed(2)}x!`
      );
      return;
    }

    // Cancel queued bet
    if (state.queued) {
      setState((prev) => ({ ...prev, queued: false }));
      return;
    }

    // Queue bet for current waiting or next round
    if (balance < state.stake) {
      setLastToast(
        language === 'bn' ? 'পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient demo balance!'
      );
      return;
    }
    playArcadeSound('chip', muted);
    setState((prev) => ({ ...prev, queued: true }));
  };

  const renderBetPanel = (
    idx: 1 | 2,
    state: BetPanelState,
    setState: React.Dispatch<React.SetStateAction<BetPanelState>>
  ) => {
    const isCashoutReady = phase === 'flying' && state.activeInRound;
    const isQueued = state.queued;

    return (
      <div className="rounded-xl bg-[#151821] border border-white/10 p-2.5 space-y-2">
        <div className="grid grid-cols-12 gap-2 items-stretch">
          {/* Left Stake Stepper + Presets */}
          <div className="col-span-6 space-y-1.5">
            <div className="flex items-center justify-between bg-[#0B0E14] border border-white/10 rounded-full px-2 py-1">
              <button
                type="button"
                disabled={state.activeInRound}
                onClick={() =>
                  setState((p) => ({ ...p, stake: Math.max(10, p.stake - 10) }))
                }
                aria-label="Decrease bet"
                className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-40"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-display font-bold text-sm text-white tabular-nums">
                {state.stake.toFixed(2)}
              </span>
              <button
                type="button"
                disabled={state.activeInRound}
                onClick={() =>
                  setState((p) => ({ ...p, stake: Math.min(10000, p.stake + 10) }))
                }
                aria-label="Increase bet"
                className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1">
              {[
                { label: '50', val: 50 },
                { label: '200', val: 200 },
                { label: '1K', val: 1000 },
                { label: '10K', val: 10000 },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  disabled={state.activeInRound}
                  onClick={() => setState((p) => ({ ...p, stake: chip.val }))}
                  className={`py-0.5 rounded-full text-[10px] font-display font-semibold tabular-nums transition-colors ${
                    state.stake === chip.val
                      ? 'bg-white/25 text-white'
                      : 'bg-[#0B0E14] text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Big Action Button */}
          <div className="col-span-6">
            <button
              type="button"
              onClick={() => handlePanelAction(idx, state, setState)}
              className={`relative overflow-hidden w-full h-full min-h-[60px] rounded-xl font-display font-bold flex flex-col items-center justify-center active:scale-[0.98] transition-all ${
                isCashoutReady
                  ? 'bg-gradient-to-b from-[#F59E0B] to-[#C2410C] text-white shadow-[0_0_20px_rgba(245,158,11,0.65)] border border-amber-300'
                  : isQueued
                  ? 'bg-gradient-to-b from-[#E11D48] to-[#9F1239] text-white shadow-md border border-rose-400/50'
                  : 'bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white shadow-[0_0_16px_rgba(34,197,94,0.45)] border border-emerald-400/60'
              }`}
            >
              {isCashoutReady && (
                <div
                  className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-jaya-shimmer pointer-events-none"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 text-xs uppercase tracking-wider leading-tight">
                {isCashoutReady
                  ? 'CASH OUT'
                  : isQueued
                  ? 'CANCEL'
                  : 'BET'}
              </span>
              <span className="relative z-10 text-sm sm:text-base tabular-nums leading-tight mt-0.5">
                {isCashoutReady
                  ? `${(state.stake * multiplier).toFixed(2)} BDT`
                  : isQueued
                  ? phase === 'flying'
                    ? 'Next Round'
                    : 'Waiting...'
                  : `${state.stake.toFixed(2)} BDT`}
              </span>
            </button>
          </div>
        </div>

        {/* Autoplay & Auto Cash Out Controls */}
        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setState((p) => ({ ...p, autoplay: !p.autoplay }))}
            className={`py-1 px-2.5 rounded-full text-[11px] font-medium flex items-center justify-center gap-1.5 border transition-colors ${
              state.autoplay
                ? 'bg-[#28A745]/20 border-[#28A745] text-emerald-300'
                : 'bg-[#0B0E14] border-white/10 text-slate-300 hover:bg-white/5'
            }`}
          >
            <RotateCw className="w-3 h-3" />
            <span>Autoplay</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, autoCashOut: !p.autoCashOut }))}
              className={`flex-1 py-1 px-2 rounded-full text-[11px] font-medium border transition-colors truncate ${
                state.autoCashOut
                  ? 'bg-[#E58E11]/20 border-[#E58E11] text-amber-300'
                  : 'bg-[#0B0E14] border-white/10 text-slate-300 hover:bg-white/5'
              }`}
            >
              Auto Cash Out
            </button>
            {state.autoCashOut && (
              <input
                type="number"
                step="0.1"
                min="1.1"
                max="100"
                value={state.autoTarget}
                onChange={(e) =>
                  setState((p) => ({
                    ...p,
                    autoTarget: Math.max(1.1, Number(e.target.value) || 2.0),
                  }))
                }
                className="w-12 py-1 px-1.5 rounded-full bg-[#0B0E14] border border-amber-500/50 text-[11px] text-center text-white font-display font-bold tabular-nums"
              />
            )}
          </div>
        </div>
      </div>
    );
  };

  const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="w-full max-w-md rounded-2xl bg-[#090D16] text-white shadow-[0_0_40px_rgba(239,68,68,0.35)] border border-rose-500/35 overflow-hidden flex flex-col max-h-[94vh]">
      {/* Top Aviator Header */}
      <div className="px-3.5 py-2.5 bg-[#121621] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <span className="font-display font-extrabold italic text-xl text-[#EF4444] tracking-tight drop-shadow-[0_0_10px_rgba(239,68,68,0.65)]">
          {game.title === 'Aviator' ? 'Aviator' : game.title}
        </span>
        <span className="text-xs text-slate-300 font-display tabular-nums">{nowTime}</span>
        <div className="flex items-center gap-2">
          <span className="font-display font-bold text-xs sm:text-sm tabular-nums">
            <span className="text-emerald-400">{balance.toLocaleString()}</span>{' '}
            <span className="text-slate-300">BDT</span>
          </span>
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

      {/* Multiplier History Row */}
      <div className="px-3 py-1.5 bg-[#0C101A] border-b border-white/5 flex items-center gap-2.5 overflow-x-auto no-scrollbar shrink-0">
        {history.map((val, i) => (
          <span
            key={i}
            className={`font-display font-bold text-xs tabular-nums shrink-0 px-1.5 py-0.5 rounded bg-white/5 ${
              val >= 10
                ? 'text-fuchsia-300 border border-fuchsia-500/40'
                : val >= 2
                ? 'text-violet-300 border border-violet-500/30'
                : 'text-sky-300'
            }`}
          >
            {val.toFixed(2)}x
          </span>
        ))}
      </div>

      {/* Flight Arena Canvas */}
      <div className="relative h-[220px] sm:h-[240px] w-full shrink-0 overflow-hidden bg-[#090D16]">
        <canvas
          ref={canvasRef}
          width={420}
          height={240}
          className="w-full h-full block"
        />

        {/* Centered Multiplier / Countdown Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none px-4 text-center">
          {phase === 'waiting' && (
            <>
              <span className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
                {language === 'bn' ? 'পরবর্তী ফ্লাইট শুরু হচ্ছে...' : 'WAITING FOR NEXT ROUND'}
              </span>
              <span className="font-display font-extrabold text-5xl text-white tabular-nums mt-1 drop-shadow-[0_0_16px_rgba(250,204,21,0.5)]">
                {countdown}
              </span>
            </>
          )}
          {phase === 'flying' && (
            <span
              className={`font-display font-extrabold text-5xl sm:text-6xl tabular-nums transition-colors ${
                multiplier >= 5
                  ? 'text-fuchsia-300 drop-shadow-[0_0_24px_rgba(232,121,249,0.85)]'
                  : multiplier >= 2
                  ? 'text-amber-300 drop-shadow-[0_0_20px_rgba(253,224,71,0.75)]'
                  : 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]'
              }`}
            >
              {multiplier.toFixed(2)}x
            </span>
          )}
          {phase === 'crashed' && (
            <>
              <span className="text-sm font-display font-bold uppercase tracking-wider text-red-400">
                FLEW AWAY!
              </span>
              <span className="font-display font-extrabold text-5xl text-red-500 tabular-nums mt-0.5 drop-shadow-[0_0_20px_rgba(239,68,68,0.7)]">
                {multiplier.toFixed(2)}x
              </span>
            </>
          )}
        </div>

        {lastToast && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-emerald-600/90 text-white text-[11px] font-bold shadow whitespace-nowrap">
            {lastToast}
          </div>
        )}
      </div>

      {/* Dual Bet Panels matching Screenshot 1 */}
      <div className="p-2.5 space-y-2 overflow-y-auto bg-[#0B0F17]">
        {renderBetPanel(1, panel1, setPanel1)}
        {renderBetPanel(2, panel2, setPanel2)}

        {/* Bottom Stats Strip */}
        <div className="pt-1 px-1 flex items-center justify-between text-[11px] text-slate-400">
          <div>
            <div>Total Bets</div>
            <div className="font-display font-bold text-white tabular-nums">
              {totalBetsCount}/1660
            </div>
          </div>
          <div className="text-right">
            <div>Total Win BDT</div>
            <div className="font-display font-bold text-white tabular-nums">
              {totalWinBdt.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
