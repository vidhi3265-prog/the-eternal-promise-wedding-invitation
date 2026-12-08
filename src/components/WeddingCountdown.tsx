import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface WeddingCountdownProps {
  weddingDateDisplay: string;
  ceremonyTime: string;
  onRevealCelebrate?: () => void;
}

interface TimeRemaining {
  completed: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function parseTargetTimestamp(weddingDateDisplay: string, ceremonyTime: string): number {
  const cleanedDate = weddingDateDisplay
    .replace(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s*/i, '')
    .trim();
  const timeMatch = ceremonyTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  const timePart = timeMatch ? `${timeMatch[1]}:${timeMatch[2]} ${timeMatch[3].toUpperCase()}` : '2:00 PM';
  const parsed = Date.parse(`${cleanedDate} ${timePart}`);
  if (!Number.isNaN(parsed)) {
    return parsed;
  }
  return Date.parse('December 19, 2026 2:00 PM');
}

function computeRemaining(targetMs: number): TimeRemaining {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { completed: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { completed: false, days, hours, minutes, seconds };
}

export function WeddingCountdown({
  weddingDateDisplay,
  ceremonyTime,
  onRevealCelebrate,
}: WeddingCountdownProps) {
  const targetMs = useMemo(
    () => parseTargetTimestamp(weddingDateDisplay, ceremonyTime),
    [weddingDateDisplay, ceremonyTime],
  );

  const [remaining, setRemaining] = useState<TimeRemaining>(() => computeRemaining(targetMs));
  const [revealed, setRevealed] = useState(false);
  const [canvasHidden, setCanvasHidden] = useState(false);
  const [scratchPercent, setScratchPercent] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const strokeCounterRef = useRef(0);
  const paintedSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    setRemaining(computeRemaining(targetMs));
    const id = window.setInterval(() => {
      setRemaining(computeRemaining(targetMs));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  const paintCrimsonFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || revealed) return;

    const rect = container.getBoundingClientRect();
    const width = Math.max(Math.round(rect.width), 240);
    const height = Math.max(Math.round(rect.height), 110);

    // Avoid wiping user's existing scratch progress if dimensions haven't changed meaningfully
    if (
      paintedSizeRef.current.w === width &&
      paintedSizeRef.current.h === height
    ) {
      return;
    }

    paintedSizeRef.current = { w: width, h: height };
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#9E1E2A');
    bgGrad.addColorStop(0.45, '#7E121D');
    bgGrad.addColorStop(1, '#5D0B14');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle champagne gold metallic grain specks
    for (let i = 0; i < 90; i += 1) {
      const sx = (Math.sin(i * 78.233) * 0.5 + 0.5) * width;
      const sy = (Math.cos(i * 45.164) * 0.5 + 0.5) * height;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(240, 211, 140, 0.28)' : 'rgba(255, 244, 214, 0.14)';
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Inner champagne gold hairline border
    ctx.strokeStyle = 'rgba(231, 201, 130, 0.72)';
    ctx.lineWidth = 1.25;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    // Centered prompt typography
    ctx.fillStyle = '#FFF6E3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 18px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Scratch the Red Foil to Reveal Our Countdown', width / 2, height / 2 - 9);

    ctx.fillStyle = 'rgba(240, 211, 140, 0.9)';
    ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('RUB WITH YOUR FINGER OR CURSOR', width / 2, height / 2 + 15);
  }, [revealed]);

  useEffect(() => {
    if (revealed) return;
    paintCrimsonFoil();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      paintCrimsonFoil();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [paintCrimsonFoil, revealed]);

  const triggerReveal = useCallback(() => {
    if (revealed) return;
    setRevealed(true);
    setScratchPercent(100);
    onRevealCelebrate?.();
    window.setTimeout(() => {
      setCanvasHidden(true);
    }, 550);
  }, [revealed, onRevealCelebrate]);

  const checkClearedRatio = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    if (width === 0 || height === 0) return;

    const pixels = ctx.getImageData(0, 0, width, height).data;
    let transparentCount = 0;
    let sampledCount = 0;
    // Sample every 16th pixel for fast, zero-jank evaluation
    const stride = 16 * 4;
    for (let i = 3; i < pixels.length; i += stride) {
      sampledCount += 1;
      if (pixels[i] < 128) {
        transparentCount += 1;
      }
    }

    const ratio = sampledCount > 0 ? transparentCount / sampledCount : 0;
    const pct = Math.min(100, Math.round((ratio / 0.42) * 100));
    setScratchPercent(pct);

    if (ratio >= 0.42) {
      triggerReveal();
    }
  }, [revealed, triggerReveal]);

  const eraseAt = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || revealed) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 40;

      const prev = lastPointRef.current;
      ctx.beginPath();
      if (prev) {
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      lastPointRef.current = { x, y };
      strokeCounterRef.current += 1;
      if (strokeCounterRef.current % 4 === 0) {
        checkClearedRatio();
      }
    },
    [revealed, checkClearedRatio],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = null;
    eraseAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || revealed) return;
    eraseAt(e.clientX, e.clientY);
  };

  const handlePointerEnd = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    checkClearedRatio();
  };

  const units = [
    { label: 'Days', value: String(remaining.days).padStart(2, '0') },
    { label: 'Hours', value: String(remaining.hours).padStart(2, '0') },
    { label: 'Minutes', value: String(remaining.minutes).padStart(2, '0') },
    { label: 'Seconds', value: String(remaining.seconds).padStart(2, '0') },
  ];

  return (
    <div className="mx-auto mt-7 max-w-lg">
      <div className="mb-3 flex items-center justify-between text-xs font-medium tracking-[0.18em] uppercase text-[#8F6B24]">
        <span>Counting Down to the Vows</span>
        {!revealed && (
          <span className="text-[#78716C] tabular-nums">{scratchPercent}% Revealed</span>
        )}
      </div>

      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-lg border border-[#DFD5C3] bg-[#FBF9F5] py-5 shadow-[0_10px_30px_-18px_rgba(28,25,23,0.16)]"
      >
        {/* Base Layer: Live Countdown */}
        {remaining.completed ? (
          <div className="px-4 py-3 text-center">
            <p className="font-editorial text-2xl italic text-[#8F6B24]">
              Joined in Holy Matrimony · Celebrating Together
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 divide-x divide-[#E6DFD1] text-center">
            {units.map((unit) => (
              <div key={unit.label} className="px-2">
                <motion.span
                  key={unit.value}
                  initial={{ opacity: 0.6, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="block font-editorial text-3xl font-medium text-[#1C1917] tabular-nums sm:text-4xl"
                >
                  {unit.value}
                </motion.span>
                <span className="mt-0.5 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#78716C]">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Overlay Layer: Interactive Crimson Red Scratch Foil */}
        {!canvasHidden && (
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            aria-label="Crimson red scratch foil covering wedding countdown"
            className={`absolute inset-0 z-10 h-full w-full touch-none select-none cursor-crosshair transition-opacity duration-500 ${
              revealed ? 'pointer-events-none opacity-0' : 'opacity-100'
            }`}
          />
        )}
      </div>

      {!revealed && (
        <div className="mt-2.5 flex items-center justify-center">
          <button
            type="button"
            onClick={triggerReveal}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#88131E] underline decoration-[#D6B46C] underline-offset-4 transition-colors hover:text-[#B58D3D]"
          >
            <Sparkles className="h-3 w-3" />
            <span>Tap to reveal countdown directly</span>
          </button>
        </div>
      )}
    </div>
  );
}
