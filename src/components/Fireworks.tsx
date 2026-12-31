'use client';

import { useEffect, useRef } from 'react';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
};

type Rocket = {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
};

const COLORS = [
  '#fbbf24',
  '#f97316',
  '#f43f5e',
  '#22d3ee',
  '#a78bfa',
  '#4ade80',
  '#f472b6',
  '#38bdf8',
];

function randomHex() {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

export default function Fireworks({
  intensity = 1,
  onRocketLaunch,
}: {
  intensity?: number;
  onRocketLaunch?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onRocketLaunchRef = useRef(onRocketLaunch);
  useEffect(() => {
    onRocketLaunchRef.current = onRocketLaunch;
  }, [onRocketLaunch]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let raf = 0;

    const particles: Particle[] = [];
    const rockets: Rocket[] = [];

    const spawnRocket = () => {
      rockets.push({
        x: width * (0.12 + Math.random() * 0.76),
        y: height,
        vy: -(9 + Math.random() * 4),
        targetY: height * (0.12 + Math.random() * 0.3),
        color: randomHex(),
      });
      // Notify parent so whoosh sound can play
      onRocketLaunchRef.current?.();
    };

    const explode = (x: number, y: number, color: string) => {
      const count = Math.floor(60 * intensity + Math.random() * 30);
      const speed = 3 + Math.random() * 4;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const v = speed * (0.5 + Math.random() * 0.7);
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * v,
          vy: Math.sin(angle) * v,
          life: 0,
          maxLife: 60 + Math.random() * 50,
          color: Math.random() < 0.25 ? randomHex() : color,
        });
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      if (Math.random() < 0.045 * intensity && rockets.length < 6) {
        spawnRocket();
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy += 0.12;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;

        if (r.y <= r.targetY || r.vy > -1) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      ctx.globalCompositeOperation = 'lighter';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 0.045;
        p.life++;

        const alpha = 1 - p.life / p.maxLife;
        if (alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, 2 * alpha + 0.6, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.globalCompositeOperation = 'source-over';

      raf = requestAnimationFrame(tick);
    };

    const initialBurst = window.setTimeout(() => {
      explode(width * 0.5, height * 0.3, '#fbbf24');
      explode(width * 0.28, height * 0.42, '#f43f5e');
      explode(width * 0.72, height * 0.38, '#22d3ee');
    }, 250);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', onResize);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(initialBurst);
      window.removeEventListener('resize', onResize);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
