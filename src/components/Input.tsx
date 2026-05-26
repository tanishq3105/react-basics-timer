import React from "react";

export default function Input() {
  const [totalTime, setTotalTime] = React.useState(0);
  const [isStopwatchMode, setIsStopwatchMode] = React.useState(false);
  const [running, setRunning] = React.useState(false);
  const hours = Math.floor(totalTime / 3600);
  const minutes = Math.floor((totalTime % 3600) / 60);
  const seconds = totalTime % 60;

  const intervalRef = React.useRef<number | null>(null);
  const hourRef = React.useRef<HTMLInputElement>(null);
  const minRef = React.useRef<HTMLInputElement>(null);
  const secondRef = React.useRef<HTMLInputElement>(null);

  // Tracks raw typed digits to accurately handle jumping and the "00" edge case
  const typedDigitsRef = React.useRef("");

  const clean = (val: string) => parseInt(val.replace(/\D/g, "") || "0");
  const format = (num: number) => {
    let str = String(num);
    str = str.padStart(2, "0");
    return str;
  };

  const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const h = clean(e.target.value);
    if (h < 99) setTotalTime(h * 3600 + minutes * 60 + seconds);
  };
  const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const m = clean(e.target.value);
    if (m < 99) setTotalTime(hours * 3600 + m * 60 + seconds);
  };
  const handleSecondChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const s = clean(e.target.value);
    if (s < 99) setTotalTime(hours * 3600 + minutes * 60 + s);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    typedDigitsRef.current = "";
    const input = e.target;
    // Tiny timeout ensures the text selection works reliably across browsers
    setTimeout(() => {
      input.select();
    }, 0);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    prevRef: React.RefObject<HTMLInputElement | null> | null,
    nextRef: React.RefObject<HTMLInputElement | null> | null,
  ) => {
    const input = e.currentTarget;

    if (e.key === "Backspace") {
      const isCursorAtStart =
        input.selectionStart === 0 && input.selectionEnd === 0;
      const isZeroOrEmpty =
        input.value === "00" || input.value === "0" || input.value === "";

      // Jump to the previous input if empty, "00", or the cursor is at the beginning
      if (isZeroOrEmpty || isCursorAtStart) {
        if (prevRef && prevRef.current) {
          e.preventDefault();
          prevRef.current.focus();
        }
      }
      // Update typed digits tracking
      typedDigitsRef.current = typedDigitsRef.current.slice(0, -1);
    } else if (/^[0-9]$/.test(e.key)) {
      // If the current text is entirely selected, typing a digit overrides it, so reset our tracking
      const isFullySelected =
        (input.selectionEnd ?? 0) - (input.selectionStart ?? 0) ===
        input.value.length;
      if (isFullySelected) {
        typedDigitsRef.current = "";
      }

      const nextTyped = typedDigitsRef.current + e.key;
      typedDigitsRef.current = nextTyped;

      // Jump to the next input once 2 digits are entered
      if (nextTyped.length >= 2) {
        if (nextRef && nextRef.current) {
          setTimeout(() => {
            if (nextRef.current) {
              nextRef.current.focus();
            }
          }, 0);
        }
      }
    }
  };

  const handleStart = () => {
    if (intervalRef.current) return;
    setRunning(true);
    intervalRef.current = setInterval(() => {
      setTotalTime((prev) => {
        if (prev < 1 && !isStopwatchMode) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setRunning(false);
          return 0;
        } else if (prev >= 99 * 3600 && isStopwatchMode) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setRunning(false);
          return 99 * 3600;
        }
        return isStopwatchMode ? prev + 1 : prev - 1;
      });
    }, 1000) as unknown as number;
  };

  const handleStop = () => {
    if (!intervalRef.current) return;
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    setRunning(false);
  };

  const handleReset = () => {
    handleStop();
    setTotalTime(0);
  };

  const isZero = totalTime === 0;

  const modeButtonBase =
    "px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-150 hover:-translate-y-px active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950";
  const modeButtonActive =
    "text-neutral-950 bg-amber-400 hover:bg-amber-600 hover:shadow-[0_0_14px_rgba(245,158,11,0.4)]";
  const modeButtonInactive =
    "text-neutral-500 border border-neutral-700 bg-transparent hover:bg-white/[0.06] hover:text-neutral-200";

  return (
    <div className="inline-flex flex-col items-center gap-4 rounded-xl border border-neutral-700 bg-neutral-950 px-6 py-5 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.04)]">
      <div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={isStopwatchMode}
            className={`${modeButtonBase} ${isStopwatchMode ? modeButtonActive : modeButtonInactive}`}
            onClick={() => {
              setIsStopwatchMode(true);
              handleReset();
            }}
          >
            Stopwatch
          </button>
          <button
            type="button"
            aria-pressed={!isStopwatchMode}
            className={`${modeButtonBase} ${!isStopwatchMode ? modeButtonActive : modeButtonInactive}`}
            onClick={() => {
              setIsStopwatchMode(false);
              handleReset();
            }}
          >
            Timer
          </button>
        </div>
      </div>
      {/* Status */}
      <div className="flex items-center gap-2">
        <span
          className={`w-1.5 h-1.5 rounded-full bg-amber-400 ${running ? "shadow-[0_0_6px_#f59e0b]" : ""} transition-shadow duration-300`}
        />
        <span className="text-[9px] tracking-[0.2em] uppercase font-semibold text-neutral-500">
          {running ? "Running" : isZero ? "Ready" : "Paused"}
        </span>
      </div>

      {/* Digits */}
      <div className="flex items-center">
        {/* Hours */}
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[9px] tracking-[0.15em] uppercase font-semibold text-neutral-600">
            hr
          </span>
          <input
            className="w-16 text-center text-[2.6rem] leading-none font-mono bg-transparent outline-none border-none selection:bg-amber-800 text-stone-100 caret-amber-400 disabled:opacity-100 disabled:cursor-not-allowed focus:bg-amber-400/[0.07] focus:rounded "
            type="tel"
            name="hours"
            value={format(hours)}
            onChange={handleHourChange}
            ref={hourRef}
            disabled={running || isStopwatchMode}
            onFocus={handleFocus}
            onKeyDown={(e) => handleKeyDown(e, null, minRef)}
          />
        </div>

        {/* Separator */}
        <div className="flex flex-col items-center gap-0.5 mx-0.5">
          <span
            aria-hidden="true"
            className="text-[9px] tracking-[0.15em] uppercase font-semibold text-neutral-600 opacity-0 select-none"
          >
            {"\u00A0"}
          </span>
          <span
            aria-hidden="true"
            className={`select-none text-[2rem] leading-none font-mono text-amber-400 ${running ? "animate-[pulse-sep_1s_step-start_infinite]" : ""}`}
          >
            :
          </span>
        </div>

        {/* Minutes */}
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[9px] tracking-[0.15em] uppercase font-semibold text-neutral-600">
            min
          </span>
          <input
            className="w-16 text-center text-[2.6rem] leading-none font-mono bg-transparent outline-none border-none selection:bg-amber-800 text-stone-100 caret-amber-400 disabled:opacity-100 disabled:cursor-not-allowed focus:bg-amber-400/[0.07] focus:rounded"
            type="tel"
            name="minutes"
            value={format(minutes)}
            onChange={handleMinuteChange}
            ref={minRef}
            disabled={running || isStopwatchMode}
            onFocus={handleFocus}
            onKeyDown={(e) => handleKeyDown(e, hourRef, secondRef)}
          />
        </div>

        {/* Separator */}
        <div className="flex flex-col items-center gap-0.5 mx-0.5">
          <span
            aria-hidden="true"
            className="text-[9px] tracking-[0.15em] uppercase font-semibold text-neutral-600 opacity-0 select-none"
          >
            {"\u00A0"}
          </span>
          <span
            aria-hidden="true"
            className={`select-none text-[2rem] leading-none font-mono text-amber-400 [animation-delay:0.5s] ${running ? "animate-[pulse-sep_1s_step-start_infinite]" : ""}`}
          >
            :
          </span>
        </div>

        {/* Seconds */}
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[9px] tracking-[0.15em] uppercase font-semibold text-neutral-600">
            sec
          </span>
          <input
            className="w-16 text-center text-[2.6rem] leading-none font-mono bg-transparent outline-none border-none selection:bg-amber-800 text-stone-100 caret-amber-400 disabled:opacity-100 disabled:cursor-not-allowed focus:bg-amber-400/[0.07] focus:rounded"
            type="tel"
            name="seconds"
            value={format(seconds)}
            onChange={handleSecondChange}
            ref={secondRef}
            disabled={running || isStopwatchMode}
            onFocus={handleFocus}
            onKeyDown={(e) => handleKeyDown(e, minRef, null)}
          />
        </div>
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-neutral-800" />

      {/* Buttons */}
      <div className="flex gap-2 w-full">
        <button
          className="flex-1 py-2 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] text-neutral-950 bg-amber-400 hover:bg-amber-600 hover:shadow-[0_0_14px_rgba(245,158,11,0.4)] active:translate-y-0 hover:-translate-y-px transition-all duration-150"
          onClick={running ? handleStop : handleStart}
        >
          {running ? "Pause" : "Start"}
        </button>
        <button
          className="px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] text-neutral-500 border border-neutral-700 bg-transparent hover:bg-white/[0.06] hover:text-neutral-200 hover:-translate-y-px active:translate-y-0 transition-all duration-150"
          onClick={handleReset}
        >
          Reset
        </button>
      </div>

      {/* Keyframe for blinking separators — Tailwind can't generate this */}
      <style>{`@keyframes pulse-sep { 0%, 100% { opacity: 1; } 50% { opacity: 0.15; } }`}</style>
    </div>
  );
}
