'use client';

import { useEffect, useRef, useState } from 'react';
import { Headphones, Loader2, Pause, Play, RotateCcw, RotateCw, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { issueAudio } from '../../features/api/exam-session';
import { getErrorStatus, handleApiError } from '../../features/api/api';
import { formatClock } from '../../lib/exam-session';
import type { PartAudio } from '../../features/types/exam-session';
import { cn } from '../../lib/format';

type Target = { partId: string } | { questionId: string };
interface Props {
  attemptId: string;
  target: Target;
  audio: PartAudio;
  label?: string;
}

/**
 * Mock: audio to'xtatilmaydi va oldinga-orqaga o'tkazilmaydi, har "boshlash" eshittirish sonini oshiradi.
 * Practice (audio.unlimited): to'liq boshqaruv: pauza, ±10 s, tezlik, cheksiz qayta eshitish.
 */
export default function AudioPlayer(props: Props) {
  return props.audio.unlimited ? <FreePlayer {...props} /> : <LimitedPlayer {...props} />;
}

/* ───────────────────── Practice: erkin pleyer ───────────────────── */

const SPEEDS = [0.75, 1, 1.25, 1.5];

function FreePlayer({ attemptId, target, label = 'Audio' }: Props) {
  const el = useRef<HTMLAudioElement | null>(null);
  const expiresAt = useRef(0);
  const resumeAt = useRef(0);
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [time, setTime] = useState({ cur: 0, dur: 0 });

  useEffect(() => {
    if (el.current) el.current.playbackRate = rate;
  }, [rate, src]);

  const toggle = async () => {
    const a = el.current;
    if (a && src && !a.paused) {
      a.pause();
      return;
    }
    setLoading(true);
    try {
      // Havola yo'q yoki muddati o'tgan bo'lsa, yangisi olinadi va joriy joydan davom etadi
      if (!src || Date.now() > expiresAt.current) {
        resumeAt.current = a?.currentTime ?? 0;
        const res = await issueAudio(attemptId, target);
        if (!res.url) throw new Error('Audio havolasi yo‘q');
        expiresAt.current = Date.now() + Math.max(60, res.urlExpiresInSec - 120) * 1000;
        setSrc(res.url); // yuklangach onLoadedMetadata ijroni boshlaydi
        return;
      }
      await a?.play();
    } catch (e) {
      toast.error(getErrorStatus(e) ? handleApiError(e) : 'Audioni ijro etib bo‘lmadi');
    } finally {
      setLoading(false);
    }
  };

  const skip = (s: number) => {
    const a = el.current;
    if (!a) return;
    a.currentTime = Math.max(0, Math.min(a.duration || 0, a.currentTime + s));
  };

  return (
    <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-4 text-white shadow-md">
      {src && (
        <audio
          ref={el}
          src={src}
          preload="auto"
          onLoadedMetadata={(e) => {
            const a = e.currentTarget;
            a.playbackRate = rate;
            if (resumeAt.current > 0) a.currentTime = resumeAt.current;
            void a.play().catch(() => undefined); // Safari bloklasa, foydalanuvchi Play ni bosadi
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime({ cur: e.currentTarget.currentTime, dur: e.currentTarget.duration || 0 })}
          onError={() => toast.error('Audio yuklanmadi. Qayta urinib ko‘ring.')}
        />
      )}

      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
          <Headphones className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-xs text-white/80">Mashq: istalgancha to‘xtating, qaytaring va qayta eshiting</p>
        </div>
        <span className="font-mono text-xs tabular-nums text-white/90">
          {formatClock(time.cur)} / {formatClock(time.dur)}
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={time.dur || 0}
        step={0.1}
        value={Math.min(time.cur, time.dur || 0)}
        disabled={!src}
        onChange={(e) => {
          if (el.current) el.current.currentTime = Number(e.target.value);
        }}
        aria-label="Audio joyi"
        className="mt-3 w-full accent-white disabled:opacity-40"
      />

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={() => skip(-10)} disabled={!src} aria-label="10 soniya orqaga" className="rounded-lg p-2 hover:bg-white/15 disabled:opacity-40">
          <RotateCcw className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={toggle}
          disabled={loading}
          aria-label={playing ? 'To‘xtatish' : 'Ijro etish'}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-indigo-700 shadow transition active:scale-95 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
        <button type="button" onClick={() => skip(10)} disabled={!src} aria-label="10 soniya oldinga" className="rounded-lg p-2 hover:bg-white/15 disabled:opacity-40">
          <RotateCw className="h-5 w-5" />
        </button>
        <label className="ml-2 inline-flex items-center gap-1.5 text-xs text-white/90">
          <Volume2 className="h-4 w-4" />
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            aria-label="Tezlik"
            className="rounded-lg border-0 bg-white/15 px-2 py-1 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-white/60"
          >
            {SPEEDS.map((s) => (
              <option key={s} value={s} className="text-gray-900">
                {s}x
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

/* ───────────────────── Mock: cheklangan pleyer ───────────────────── */

type Phase = 'idle' | 'loading' | 'ready' | 'playing' | 'ended';

function LimitedPlayer({ attemptId, target, audio, label = 'Audio' }: Props) {
  const limit = audio.playLimit ?? 0;
  const [played, setPlayed] = useState(audio.played);
  const [phase, setPhase] = useState<Phase>('idle');
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const el = useRef<HTMLAudioElement | null>(null);

  const remaining = Math.max(0, limit - played);

  useEffect(
    () => () => {
      el.current?.pause();
      el.current = null;
    },
    [],
  );

  useEffect(() => {
    if (el.current) el.current.volume = volume;
  }, [volume]);

  const attach = (a: HTMLAudioElement) => {
    a.volume = volume;
    a.ontimeupdate = () => setProgress(a.duration ? a.currentTime / a.duration : 0);
    a.onended = () => {
      setProgress(1);
      setPhase('ended');
    };
    a.onerror = () => {
      setPhase('idle');
      toast.error('Audio yuklanmadi. Internetni tekshirib, qayta urinib ko‘ring.');
    };
    el.current = a;
  };

  const start = async () => {
    setPhase('loading');
    try {
      const res = await issueAudio(attemptId, target);
      setPlayed(res.played ?? played + 1);
      if (!res.url) throw new Error('Audio havolasi yo‘q');
      const a = new Audio(res.url);
      attach(a);
      setProgress(0);
      try {
        await a.play();
        setPhase('playing');
      } catch {
        // Ba'zi brauzerlar (Safari) asinxron so'rovdan keyin avtoijroni bloklaydi: bitta bosish yetadi, qayta hisoblanmaydi
        setPhase('ready');
      }
    } catch (e) {
      setPhase('idle');
      if (getErrorStatus(e) === 409) setPlayed(limit);
      toast.error(handleApiError(e));
    }
  };

  const resume = async () => {
    try {
      await el.current?.play();
      setPhase('playing');
    } catch {
      toast.error('Audioni ijro etib bo‘lmadi');
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-4 text-white shadow-md">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
          <Headphones className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-xs text-white/80">
            Eshitish: {played}/{limit}
            {phase === 'playing' && ' · ijro etilmoqda (to‘xtatib bo‘lmaydi)'}
            {phase === 'ended' && remaining === 0 && ' · limit tugadi'}
          </p>
        </div>

        {phase === 'ready' ? (
          <button type="button" onClick={resume} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-indigo-700 active:scale-95">
            <Play className="h-4 w-4" /> Eshitishni boshlash
          </button>
        ) : phase === 'playing' ? (
          <span className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm font-medium">
            <Volume2 className="h-4 w-4" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Ovoz balandligi"
              className="w-24 accent-white"
            />
          </span>
        ) : (
          <button
            type="button"
            onClick={start}
            disabled={remaining === 0 || phase === 'loading'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-indigo-700 transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {phase === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {played === 0 ? 'Audioni boshlash' : remaining > 0 ? `Qayta eshitish (${remaining})` : 'Limit tugagan'}
          </button>
        )}
      </div>

      <div className={cn('mt-3 h-1.5 overflow-hidden rounded-full bg-white/20', phase === 'idle' && progress === 0 && 'opacity-50')}>
        <div className="h-full rounded-full bg-white transition-[width] duration-300" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
    </div>
  );
}
