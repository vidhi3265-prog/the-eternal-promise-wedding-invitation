import { useEffect, useRef } from 'react';

interface PetalLightCanvasProps {
  active: boolean;
  fireworkBurstKey?: number;
  density?: 'gentle' | 'celebration';
}

interface PetalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  swayPhase: number;
}

interface FirecrackerSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const GOLD_SPARK_COLORS = ['#FFF5D6', '#F4D47C', '#D8A94B', '#FFE8A3'];

export function PetalLightCanvas({
  active,
  fireworkBurstKey = 0,
  density = 'gentle',
}: PetalLightCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<FirecrackerSpark[]>([]);
  const lastBurstRef = useRef<number>(0);

  // Trigger celebratory golden firecracker bursts whenever fireworkBurstKey increments
  useEffect(() => {
    if (fireworkBurstKey <= 0 || fireworkBurstKey === lastBurstRef.current) return;
    lastBurstRef.current = fireworkBurstKey;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const origins = [
      { x: width * 0.5, y: height * 0.42 },
      { x: width * 0.28, y: height * 0.32 },
      { x: width * 0.72, y: height * 0.34 },
      { x: width * 0.38, y: height * 0.24 },
      { x: width * 0.62, y: height * 0.26 },
    ];

    origins.forEach((origin, burstIndex) => {
      const count = burstIndex === 0 ? 54 : 36;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.8 + Math.random() * 4.4;
        sparksRef.current.push({
          x: origin.x,
          y: origin.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          life: 0,
          maxLife: 52 + Math.random() * 38,
          size: 1.8 + Math.random() * 2.4,
          color: GOLD_SPARK_COLORS[i % GOLD_SPARK_COLORS.length],
        });
      }
    });
  }, [fireworkBurstKey]);

  useEffect(() => {
    if (!active) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const petalCount = density === 'celebration' ? 24 : 14;
    const petals: PetalParticle[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3,
      vy: 0.4 + Math.random() * 0.55,
      size: 6 + Math.random() * 6,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.015,
      opacity: 0.35 + Math.random() * 0.35,
      swayPhase: Math.random() * Math.PI * 2,
    }));

    let tick = 0;
    const render = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, width, height);

      // Drifting ivory white rose petals
      for (const p of petals) {
        p.x += p.vx + Math.sin(tick + p.swayPhase) * 0.32;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        if (p.y > height + 24) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x < -30) p.x = width + 20;
        if (p.x > width + 30) p.x = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;

        const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, p.size);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(1, '#F3E7E1');
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.moveTo(0, -p.size * 0.7);
        ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.5, p.size * 0.85, p.size * 0.7, 0, p.size * 0.8);
        ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.7, -p.size * 0.9, -p.size * 0.5, 0, -p.size * 0.7);
        ctx.fill();

        ctx.strokeStyle = 'rgba(200, 162, 82, 0.25)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
        ctx.restore();
      }

      // Golden firecracker sparks
      if (sparksRef.current.length > 0) {
        const nextSparks: FirecrackerSpark[] = [];
        for (const s of sparksRef.current) {
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.985;
          s.vy = s.vy * 0.985 + 0.045;
          s.life += 1;

          if (s.life < s.maxLife) {
            nextSparks.push(s);
            const alpha = Math.max(0, 1 - s.life / s.maxLife);
            ctx.save();
            ctx.globalAlpha = alpha;
            const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 3);
            glow.addColorStop(0, s.color);
            glow.addColorStop(1, 'rgba(216, 169, 75, 0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * 3, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#FFFDF5';
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
        sparksRef.current = nextSparks;
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [active, density]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
