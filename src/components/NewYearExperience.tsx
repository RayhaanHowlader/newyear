'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Moon, Star } from 'lucide-react';
import Fireworks from '@/components/Fireworks';
import Confetti from '@/components/Confetti';

type Phase = 'countdown' | 'celebrate';

const COUNTDOWN_FROM = 5;

// ---------------------------------------------------------------------------
// Audio hook
// ---------------------------------------------------------------------------
function useRocketAudio(active: boolean) {
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const whooshRef = useRef<HTMLAudioElement | null>(null);
  const startedRef = useRef(false);

  // Initialise audio elements once on mount
  useEffect(() => {
    const music = new Audio('/rocketmusic.mp3');
    music.loop = true;
    music.volume = 0.35; // ambient — lower so it doesn't overpower
    musicRef.current = music;

    const whoosh = new Audio('/rocketwhoosh.mp3');
    whoosh.loop = false;
    whoosh.volume = 0.75; // each launch should feel punchy
    whooshRef.current = whoosh;

    return () => {
      music.pause();
      whoosh.pause();
    };
  }, []);

  // Start / stop ambient music when phase switches to celebrate
  useEffect(() => {
    const music = musicRef.current;
    if (!music) return;

    if (active) {
      // Browsers block autoplay — start on first user gesture instead
      const startMusic = () => {
        if (startedRef.current) return;
        startedRef.current = true;
        music.play().catch(() => {});
        document.removeEventListener('click', startMusic);
        document.removeEventListener('keydown', startMusic);
        document.removeEventListener('touchstart', startMusic);
      };

      // Try immediately (works if already had user interaction)
      music.play().then(() => {
        startedRef.current = true;
      }).catch(() => {
        // Fall back to next user gesture
        document.addEventListener('click', startMusic);
        document.addEventListener('keydown', startMusic);
        document.addEventListener('touchstart', startMusic);
      });

      return () => {
        document.removeEventListener('click', startMusic);
        document.removeEventListener('keydown', startMusic);
        document.removeEventListener('touchstart', startMusic);
      };
    } else {
      music.pause();
      music.currentTime = 0;
      startedRef.current = false;
    }
  }, [active]);

  // Callback fired by Fireworks each time a rocket launches
  const playWhoosh = useCallback(() => {
    const whoosh = whooshRef.current;
    if (!whoosh) return;
    // Clone the audio so overlapping launches each get their own whoosh
    const clone = whoosh.cloneNode() as HTMLAudioElement;
    clone.volume = whoosh.volume * (0.75 + Math.random() * 0.25); // slight random variance
    clone.playbackRate = 0.9 + Math.random() * 0.25;              // subtle pitch shift
    clone.play().catch(() => {});
    // Clean up after playback ends
    clone.addEventListener('ended', () => clone.remove(), { once: true });
  }, []);

  return { playWhoosh };
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function NewYearExperience() {
  const [phase, setPhase] = useState<Phase>('countdown');
  const [count, setCount] = useState(COUNTDOWN_FROM);
  const [mounted, setMounted] = useState(false);

  const { playWhoosh } = useRocketAudio(phase === 'celebrate');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (phase !== 'countdown') return;
    if (count <= 0) {
      const t = window.setTimeout(() => setPhase('celebrate'), 900);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setCount((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [count, phase]);

  if (!mounted) {
    return (
      <main className="fixed inset-0 flex items-center justify-center bg-[#05060f]" />
    );
  }

  if (phase === 'countdown') {
    return (
      <main className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden bg-[#05060f]">
        <StarField />
        <p className="mb-10 text-sm uppercase tracking-[0.5em] text-amber-200/70">
          Get ready for
        </p>
        <div key={count} className="animate-fade-in">
          <span
            className={`block font-display text-[9rem] leading-none font-bold sm:text-[14rem] ${
              count > 0 ? 'gold-text' : 'text-transparent'
            }`}
          >
            {count > 0 ? count : '🎉'}
          </span>
        </div>
        <p className="mt-10 text-base tracking-[0.3em] text-slate-400">
          {count > 0 ? 'THE NEW YEAR' : 'HERE WE GO'}
        </p>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05060f]">
      <StarField />
      <Fireworks onRocketLaunch={playWhoosh} />
      <Confetti />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-20 text-center">
        <div className="glass-card animate-fade-up rounded-full px-6 py-2">
          <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.4em] text-amber-200/90">
            <Sparkles className="h-3.5 w-3.5" />
            Wishing you
            <Sparkles className="h-3.5 w-3.5" />
          </span>
        </div>

        <p className="mt-12 animate-fade-up font-display text-lg tracking-[0.35em] text-slate-300 [animation-delay:200ms] sm:text-xl">
          HAPPY NEW YEAR
        </p>

        <h1 className="gold-text animate-fade-up mt-4 font-display text-7xl font-bold leading-tight [animation-delay:400ms] sm:text-9xl">
          2027
        </h1>

        <h2 className="mt-10 animate-fade-up font-display text-2xl font-semibold text-slate-100 [animation-delay:600ms] sm:text-4xl">
          May this year sparkle with joy,
          <br className="hidden sm:block" /> shine with hope, and burst with
          happiness.
        </h2>

        <p className="mt-8 max-w-xl animate-fade-up text-base leading-relaxed text-slate-400 [animation-delay:800ms] sm:text-lg">
          Every ending is a new beginning. Here is to fresh starts, big dreams,
          and beautiful moments waiting for you in the year ahead.
        </p>

        <div className="mt-14 flex animate-fade-up items-center gap-6 [animation-delay:1000ms]">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-400/60 sm:w-28" />
          <Moon className="h-5 w-5 animate-float-slow text-amber-300" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-400/60 sm:w-28" />
        </div>

        <p className="mt-8 animate-fade-up text-sm tracking-[0.25em] text-slate-500 [animation-delay:1200ms]">
          CHEERS TO 365 NEW CHANCES
        </p>
      </div>
    </main>
  );
}

// ---------------------------------------------------------------------------
// StarField
// ---------------------------------------------------------------------------
function StarField() {
  const stars = useMemo(
    () =>
      Array.from({ length: 70 }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: Math.random() < 0.8 ? 2 : 3,
        delay: Math.random() * 3,
      })),
    []
  );

  return (
    <div className="pointer-events-none fixed inset-0" aria-hidden="true">
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute animate-twinkle rounded-full bg-amber-100"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
