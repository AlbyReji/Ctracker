import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';

interface Preset {
  label: string;
  minutes: number;
  hint: string;
}

const PRESETS: Preset[] = [
  { label: '20m Trace', minutes: 20, hint: 'Read & trace brute force + edge cases' },
  { label: '20m Learn', minutes: 20, hint: 'Study optimal pattern / review solution' },
  { label: '20m Code', minutes: 20, hint: 'Cleanly implement & dry-run in Python' },
  { label: '45m Mock', minutes: 45, hint: 'Full timed interview simulation' },
];

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // Ignore audio context restrictions
  }
}

export function InterviewTimer() {
  const [activePreset, setActivePreset] = useState<Preset>(PRESETS[0]);
  const [secondsLeft, setSecondsLeft] = useState<number>(PRESETS[0].minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playBeep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning]);

  const selectPreset = (preset: Preset) => {
    setIsRunning(false);
    setActivePreset(preset);
    setSecondsLeft(preset.minutes * 60);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(activePreset.minutes * 60);
  };

  const totalSeconds = activePreset.minutes * 60;
  const progressPct = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
            <Timer className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              20-20-20 Interview Timer
            </h3>
            <p className="text-xs text-zinc-400">{activePreset.hint}</p>
          </div>
        </div>
      </div>

      {/* Presets */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {PRESETS.map((preset) => {
          const isSelected = activePreset.label === preset.label;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => selectPreset(preset)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50'
                  : 'bg-zinc-950/60 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Clock Display */}
      <div className="flex flex-col items-center justify-center py-3 rounded-lg bg-zinc-950/80 border border-zinc-800/80">
        <div
          className={`font-mono text-4xl sm:text-5xl font-semibold tracking-tight ${
            secondsLeft === 0
              ? 'text-rose-400 animate-pulse'
              : isRunning
              ? 'text-emerald-400'
              : 'text-zinc-100'
          }`}
        >
          {formatted}
        </div>
        <div className="w-full max-w-[240px] h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-3">
          <div
            className="h-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsRunning((r) => !r)}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            isRunning
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
              : 'bg-indigo-600 text-white hover:bg-indigo-500'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-3.5 h-3.5" /> Pause
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" /> Start
            </>
          )}
        </button>
        <button
          type="button"
          onClick={resetTimer}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-zinc-100 transition-colors cursor-pointer"
          title="Reset Timer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>
    </div>
  );
}
