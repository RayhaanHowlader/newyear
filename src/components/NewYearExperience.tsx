'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, Moon, Volume2, VolumeX } from 'lucide-react';
import Fireworks from '@/components/Fireworks';
import Confetti from '@/components/Confetti';

type Phase = 'countdown' | 'celebrate';

const COUNTDOWN_FROM = 5;

// ---------------------------------------------------------------------------
// Audio hook
// Behaviour:
//   - On unlock: fires 10–20 alternating plays of rocketmusic / rocketwhoosh
//     with a short staggered delay between each so they overlap naturally.
//   - Both tracks play simultaneously at any given moment (not sequential).
//   - On each fireworks rocket launch: an extra rocketwhoosh fires too.
// ---------------------------------------------------------------------------
function useRocketAudio() {
  const musicRef  = useRef<HTMLAudioElement | null>(null);
  const whooshRef = useRef<HTMLAudioElement | null>(null);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [muted, setMuted] = useState(false);
  const mutedRef  = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const music  = new Audio('/rocketmusic.mp3');
    music.loop   = false;
    music.volume = 0.45;
    musicRef.current = music;

    const whoosh  = new Audio('/rocketwhoosh.mp3');
    whoosh.loop   = false;
    whoosh.volume = 0.85;
    whooshRef.current = whoosh;

    music.load();
    whoosh.load();

    return () => {
      music.pause();
      whoosh.pause();
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Fire a single clone of src, cleaned up after playback
  const fireClone = useCallback((src: HTMLAudioElement, vol: number, rate: number) => {
    if (mutedRef.current) return;
    const clone = src.cloneNode() as HTMLAudioElement;
    clone.volume      = vol;
    clone.playbackRate = rate;
    clone.play().catch(() => {});
    clone.addEventListener('ended', () => clone.remove(), { once: true });
  }, []);

  // Play the alternating sequence: each sound plays fully before the next starts
  const runSequence = useCallback(() => {
    const total = 10 + Math.floor(Math.random() * 11); // 10–20 total plays
    let index = 0;

    const playNext = () => {
      if (index >= total || mutedRef.current) return;

      const isMusic = index % 2 === 0; // even → rocketmusic, odd → rocketwhoosh
      const src = isMusic ? musicRef.current : whooshRef.current;
      if (!src) { index++; playNext(); return; }

      const clone = src.cloneNode() as HTMLAudioElement;
      clone.volume = isMusic
        ? 0.42 + Math.random() * 0.12
        : 0.75 + Math.random() * 0.20;
      clone.playbackRate = isMusic
        ? 0.95 + Math.random() * 0.10
        : 0.88 + Math.random() * 0.24;

      clone.play().catch(() => { index++; playNext(); });

      // Wait for full playback to finish, then play next
      clone.addEventListener('ended', () => {
        clone.remove();
        index++;
        playNext();
      }, { once: true });
    };

    playNext();
  }, []);

  const unlockAudio = useCallback(() => {
    if (audioUnlocked) return;
    setAudioUnlocked(true);
    runSequence();
  }, [audioUnlocked, runSequence]);

  // Per-rocket whoosh fired by Fireworks canvas
  const playWhoosh = useCallback(() => {
    if (mutedRef.current) return;
    const whoosh = whooshRef.current;
    if (!whoosh) return;
    fireClone(
      whoosh,
      0.60 + Math.random() * 0.35,
      0.88 + Math.random() * 0.28,
    );
  }, [fireClone]);

  const toggleMute = useCallback(() => setMuted((m) => !m), []);

  return { audioUnlocked, muted, unlockAudio, playWhoosh, toggleMute };
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function NewYearExperience() {
  const [phase, setPhase] = useState<Phase>('countdown');
  const [count, setCount] = useState(COUNTDOWN_FROM);
  const [mounted, setMounted] = useState(false);
  const [showSoundHint, setShowSoundHint] = useState(true);

  const { audioUnlocked, muted, unlockAudio, playWhoosh, toggleMute } =
    useRocketAudio();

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

  // Hide the "tap for sound" hint after audio is unlocked
  useEffect(() => {
    if (audioUnlocked) {
      const t = window.setTimeout(() => setShowSoundHint(false), 2000);
      return () => window.clearTimeout(t);
    }
  }, [audioUnlocked]);

  const handlePageClick = useCallback(() => {
    if (phase === 'celebrate') unlockAudio();
  }, [phase, unlockAudio]);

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
    <main
      className="relative min-h-screen overflow-hidden bg-[#05060f]"
      onClick={handlePageClick}
    >
      <StarField />
      <Fireworks onRocketLaunch={playWhoosh} />
      <Confetti />

      {/* Mute / unmute button — always visible */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          unlockAudio();
          toggleMute();
        }}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-amber-200 backdrop-blur-sm transition hover:bg-white/20"
        aria-label={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? (
          <VolumeX className="h-4 w-4" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
        {muted ? 'Unmute' : 'Sound on'}
      </button>

      {/* "Tap for sound" hint — fades out after first interaction */}
      {showSoundHint && !audioUnlocked && (
        <div className="fixed bottom-20 right-6 z-50 animate-pulse rounded-full bg-amber-400/20 px-4 py-2 text-xs text-amber-300 backdrop-blur-sm">
          🔊 Tap anywhere for sound
        </div>
      )}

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
          This message is from{' '}
          <span className="gold-text">Ayush</span>
          <br className="hidden sm:block" /> wishing{' '}
          <span className="gold-text">Dr Brijesh Singh Bablu</span>
          <br className="hidden sm:block" /> a very Happy New Year! 🎉
        </h2>

        <p className="mt-8 max-w-xl animate-fade-up text-base leading-relaxed text-slate-400 [animation-delay:800ms] sm:text-lg">
          May this new year bring you endless joy, success, and all the
          happiness you truly deserve. Here's to a spectacular 2027 ahead!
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
