import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, Sparkles, Wallet, X } from 'lucide-react';
import { GameItem, Language } from '../../types/jaya9';

interface DragonFishingGameViewProps {
  game: GameItem;
  language: Language;
  balance: number;
  onUpdateBalance: (delta: number) => void;
  onOpenDeposit: () => void;
  onClose: () => void;
}

interface FishEntity {
  id: number;
  name: string;
  x: number;
  y: number;
  vx: number;
  radius: number;
  mult: number;
  color: string;
  glow: string;
  isBoss?: boolean;
}

interface ShotEffect {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  hitText?: string;
  createdAt: number;
}

const FISH_TYPES = [
  { name: 'Golden Dragon', radius: 30, mult: 25, color: '#FACC15', glow: '#F59E0B', isBoss: true },
  { name: 'Neon Shark', radius: 24, mult: 12, color: '#38BDF8', glow: '#0284C7' },
  { name: 'Ruby Koi', radius: 19, mult: 6, color: '#FB7185', glow: '#E11D48' },
  { name: 'Emerald Turtle', radius: 18, mult: 4, color: '#34D399', glow: '#059669' },
  { name: 'Pearl Fish', radius: 14, mult: 2, color: '#FDE047', glow: '#CA8A04' },
];

export const DragonFishingGameView: React.FC<DragonFishingGameViewProps> = ({
  game,
  language,
  balance,
  onUpdateBalance,
  onOpenDeposit,
  onClose,
}) => {
  const [cannonPower, setCannonPower] = useState(20);
  const [autoFire, setAutoFire] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [sessionWin, setSessionWin] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fishRef = useRef<FishEntity[]>([]);
  const shotsRef = useRef<ShotEffect[]>([]);
  const cannonAngleRef = useRef<number>(-Math.PI / 2);
  const balanceRef = useRef(balance);
  const powerRef = useRef(cannonPower);
  balanceRef.current = balance;
  powerRef.current = cannonPower;

  const spawnFish = (idSeed: number, width: number, height: number): FishEntity => {
    const t = FISH_TYPES[Math.floor(Math.random() * FISH_TYPES.length)];
    const fromLeft = Math.random() > 0.5;
    const speed = t.isBoss ? 1.15 : 1.3 + Math.random() * 1.4;
    return {
      id: idSeed,
      name: t.name,
      x: fromLeft ? -40 : width + 40,
      y: 44 + Math.random() * (height - 120),
      vx: fromLeft ? speed : -speed,
      radius: t.radius,
      mult: t.mult,
      color: t.color,
      glow: t.glow,
      isBoss: t.isBoss,
    };
  };

  const fireAtPoint = (targetX: number, targetY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (balanceRef.current < powerRef.current) {
      setStatusMsg(language === 'bn' ? 'ব্যালেন্স কম! ডিপোজিট করুন' : 'Low balance! Deposit to shoot');
      return;
    }

    onUpdateBalance(-powerRef.current);
    const cx = canvas.width / 2;
    const cy = canvas.height - 20;
    cannonAngleRef.current = Math.atan2(targetY - cy, targetX - cx);

    // Check fish collision near target point
    let hitFish: FishEntity | null = null;
    for (const f of fishRef.current) {
      const dist = Math.hypot(f.x - targetX, f.y - targetY);
      if (dist <= f.radius + 18) {
        hitFish = f;
        break;
      }
    }

    let hitText = '';
    if (hitFish) {
      const catchChance = hitFish.isBoss ? 0.34 : hitFish.mult >= 10 ? 0.45 : 0.68;
      if (Math.random() <= catchChance) {
        const win = powerRef.current * hitFish.mult;
        onUpdateBalance(win);
        setSessionWin((w) => w + win);
        hitText = `+৳${win}`;
        setStatusMsg(
          language === 'bn'
            ? `${hitFish.name} ধরা পড়েছে! +৳${win}`
            : `Caught ${hitFish.name}! +৳${win}`
        );
        fishRef.current = fishRef.current.filter((item) => item.id !== hitFish!.id);
        fishRef.current.push(spawnFish(Date.now() + Math.random(), canvas.width, canvas.height));
      } else {
        hitText = 'HIT!';
      }
    }

    shotsRef.current.push({
      id: Date.now() + Math.random(),
      x1: cx,
      y1: cy,
      x2: targetX,
      y2: targetY,
      hitText,
      createdAt: performance.now(),
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    fishRef.current = Array.from({ length: 9 }, (_, i) =>
      spawnFish(i + 1, canvas.width, canvas.height)
    );
    // Spread initial fishes horizontally across screen
    fishRef.current.forEach((f, idx) => {
      f.x = 40 + ((idx * 55) % (canvas.width - 80));
    });

    let rafId = 0;
    const render = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;

      // Deep bioluminescent ocean gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#042A49');
      bg.addColorStop(0.55, '#031C33');
      bg.addColorStop(1, '#020E1E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Underwater light rays from top
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const rx = 50 + i * 90;
        const rayGrad = ctx.createLinearGradient(rx, 0, rx + 30, h * 0.85);
        rayGrad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
        rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx - 15, 0);
        ctx.lineTo(rx + 25, 0);
        ctx.lineTo(rx + 85, h * 0.85);
        ctx.lineTo(rx - 30, h * 0.85);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Move & draw fishes
      fishRef.current = fishRef.current.map((f) => {
        const nextX = f.x + f.vx;
        const nextY = f.y + Math.sin(now / 450 + f.id) * 0.45;
        if (nextX < -70 || nextX > w + 70) {
          return spawnFish(Date.now() + Math.random(), w, h);
        }
        return { ...f, x: nextX, y: nextY };
      });

      fishRef.current.forEach((f) => {
        ctx.save();
        ctx.translate(f.x, f.y);
        if (f.vx < 0) ctx.scale(-1, 1);

        ctx.shadowColor = f.glow;
        ctx.shadowBlur = f.isBoss ? 18 : 10;

        // Body
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, f.radius, f.radius * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tail
        ctx.beginPath();
        ctx.moveTo(-f.radius + 4, 0);
        ctx.lineTo(-f.radius - 12, -f.radius * 0.48);
        ctx.lineTo(-f.radius - 12, f.radius * 0.48);
        ctx.closePath();
        ctx.fill();

        // Eye
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(f.radius * 0.48, -f.radius * 0.12, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Multiplier tag
        ctx.fillStyle = '#FEF08A';
        ctx.font = 'bold 10px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${f.mult}x`, f.x, f.y - f.radius * 0.72);
      });

      // Draw active laser shots & hit bursts
      shotsRef.current = shotsRef.current.filter((s) => now - s.createdAt < 420);
      shotsRef.current.forEach((s) => {
        const alpha = 1 - (now - s.createdAt) / 420;
        ctx.save();
        ctx.strokeStyle = `rgba(250, 204, 21, ${alpha})`;
        ctx.lineWidth = 3.5;
        ctx.shadowColor = '#FACC15';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();

        ctx.fillStyle = `rgba(56, 189, 248, ${alpha * 0.7})`;
        ctx.beginPath();
        ctx.arc(s.x2, s.y2, 22 * (1 - alpha * 0.4), 0, Math.PI * 2);
        ctx.fill();

        if (s.hitText) {
          ctx.fillStyle = s.hitText.startsWith('+') ? '#4ADE80' : '#FEF08A';
          ctx.font = 'bold 14px Outfit, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(s.hitText, s.x2, s.y2 - 14);
        }
        ctx.restore();
      });

      // Bottom Golden Laser Cannon
      ctx.save();
      ctx.translate(w / 2, h - 16);
      ctx.rotate(cannonAngleRef.current + Math.PI / 2);
      ctx.fillStyle = '#F59E0B';
      ctx.shadowColor = '#FDE047';
      ctx.shadowBlur = 12;
      ctx.fillRect(-7, -26, 14, 26);
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!autoFire) return;
    const timer = window.setInterval(() => {
      const target = fishRef.current[Math.floor(Math.random() * fishRef.current.length)];
      if (target && target.x > 30 && target.x < 390) {
        fireAtPoint(target.x, target.y);
      }
    }, 850);
    return () => window.clearInterval(timer);
  }, [autoFire]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    fireAtPoint((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
  };

  return (
    <div className="w-full max-w-md rounded-2xl bg-[#03192C] text-white shadow-[0_0_32px_rgba(14,165,233,0.4)] border-2 border-cyan-400/50 overflow-hidden flex flex-col max-h-[94vh]">
      {/* Glowing Header */}
      <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#042F4B] via-[#07446B] to-[#042F4B] border-b border-cyan-400/30 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="font-display font-extrabold text-sm sm:text-base text-cyan-100 truncate">
            {game.title}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenDeposit}
            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow"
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

      {/* Interactive Ocean Canvas */}
      <div className="relative bg-[#020E1E]">
        <canvas
          ref={canvasRef}
          width={420}
          height={310}
          onClick={handleCanvasClick}
          className="w-full h-[290px] sm:h-[310px] block cursor-crosshair"
        />
        <div className="absolute top-2 left-2.5 px-2.5 py-1 rounded-md bg-black/55 border border-cyan-400/30 text-[11px] text-cyan-200 pointer-events-none">
          {language === 'bn' ? 'মাছের ওপর ট্যাপ করে গুলি করুন!' : 'Tap any fish to fire laser!'}
        </div>
        {sessionWin > 0 && (
          <div className="absolute top-2 right-2.5 px-2.5 py-1 rounded-md bg-emerald-600/85 text-white font-display font-bold text-xs tabular-nums pointer-events-none">
            WIN ৳{sessionWin}
          </div>
        )}
      </div>

      {/* Cannon Controls */}
      <div className="p-3 bg-[#041F36] border-t border-cyan-400/30 space-y-2.5 shrink-0">
        {statusMsg && (
          <div className="rounded-lg bg-cyan-950/80 border border-cyan-400/35 px-3 py-1.5 text-center text-xs font-bold text-amber-300">
            {statusMsg}
          </div>
        )}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {[10, 20, 50, 100].map((pwr) => (
              <button
                key={pwr}
                type="button"
                onClick={() => setCannonPower(pwr)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-display font-bold tabular-nums transition-all ${
                  cannonPower === pwr
                    ? 'bg-amber-400 text-[#03192C] shadow-[0_0_10px_rgba(250,204,21,0.65)]'
                    : 'bg-white/10 text-cyan-100 hover:bg-white/20'
                }`}
              >
                ৳{pwr}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAutoFire((a) => !a)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors ${
              autoFire
                ? 'bg-emerald-500 border-emerald-300 text-[#03192C]'
                : 'bg-white/10 border-cyan-400/40 text-cyan-100'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>{autoFire ? 'AUTO ON' : 'AUTO LOCK'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
