'use client';

import { useMemo } from 'react';

type Piece = {
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  rounded: boolean;
};

const COLORS = ['#fbbf24', '#f97316', '#f43f5e', '#22d3ee', '#4ade80', '#f472b6'];

export default function Confetti({ count = 60 }: { count?: number }) {
  const pieces = useMemo<Piece[]>(
    () =>
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 6 + Math.random() * 6,
        size: 6 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rounded: Math.random() < 0.4,
      })),
    [count]
  );

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute top-0 animate-confetti-fall"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.rounded ? p.size : p.size * 0.5,
            backgroundColor: p.color,
            borderRadius: p.rounded ? '9999px' : '1px',
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            opacity: 0,
          }}
        />
      ))}
    </div>
  );
}
