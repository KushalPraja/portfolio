"use client";

import { useEffect, useRef, useState } from "react";

interface TypewriterProps {
  text: string;
  className?: string;
  /** Average delay between characters while typing, in ms. */
  speed?: number;
  /**
   * Trailing bits played once, in order, after the main text.
   * Each is typed out; `erase: true` then erases it before the next.
   * The last one stays on screen.
   */
  outro?: { text: string; erase?: boolean }[];
}

// Realistic human-ish typing: a base delay with random jitter, longer
// pauses after punctuation, and the occasional brief hesitation.
function nextDelay(prevChar: string, speed: number): number {
  const jitter = speed * (0.4 + Math.random() * 0.9); // 0.4x–1.3x of base

  if (/[.,!?;:]/.test(prevChar)) return jitter + 420 + Math.random() * 220;
  if (prevChar === " ") return jitter + 30;
  if (prevChar === "'") return jitter + 60;
  // ~8% chance of a small mid-word hesitation
  if (Math.random() < 0.08) return jitter + 90 + Math.random() * 90;
  return jitter;
}

export default function Typewriter({
  text,
  className,
  speed = 85,
  outro = [],
}: TypewriterProps) {
  // Text currently appended after the main text (the outro in progress).
  const [tail, setTail] = useState("");
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      setCount(text.length);
      setTail(outro.map((o) => (o.erase ? "" : o.text)).join(""));
      setDone(true);
      setCursorVisible(false);
      return;
    }

    const finish = () => {
      setDone(true);
      // fade the cursor out a beat after everything settles
      timer.current = setTimeout(() => setCursorVisible(false), 1000);
    };

    // Play one outro step: type it out, optionally erase it, then the next.
    const playOutro = (step: number) => {
      if (step >= outro.length) {
        finish();
        return;
      }
      const { text: part, erase } = outro[step];

      const typeOut = (n: number) => {
        setTail(part.slice(0, n));
        if (n >= part.length) {
          timer.current = setTimeout(
            () => (erase ? eraseOut(part.length) : playOutro(step + 1)),
            900
          );
          return;
        }
        timer.current = setTimeout(
          () => typeOut(n + 1),
          240 + Math.random() * 140
        );
      };

      const eraseOut = (n: number) => {
        setTail(part.slice(0, n));
        if (n <= 0) {
          timer.current = setTimeout(() => playOutro(step + 1), 450);
          return;
        }
        timer.current = setTimeout(
          () => eraseOut(n - 1),
          110 + Math.random() * 70
        );
      };

      typeOut(0);
    };

    const typeNext = (i: number) => {
      if (i >= text.length) {
        if (outro.length) {
          setDone(true); // steady cursor during the outro
          timer.current = setTimeout(() => playOutro(0), 500);
        } else {
          finish();
        }
        return;
      }
      setCount(i + 1);
      timer.current = setTimeout(
        () => typeNext(i + 1),
        nextDelay(text[i], speed)
      );
    };

    timer.current = setTimeout(() => typeNext(0), 250);
    return () => clearTimeout(timer.current);
    // outro is a static prop array defined inline at the call site; depending
    // on its identity would restart the animation on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed]);

  const fullLabel = text + outro.map((o) => (o.erase ? "" : o.text)).join("");

  return (
    <h1 className={className} aria-label={fullLabel}>
      <span aria-hidden="true">
        {text.slice(0, count)}
        {tail}
      </span>
      <span
        aria-hidden="true"
        className={`inline-block w-[0.07em] -mb-[0.05em] h-[0.95em] ml-[0.06em] align-baseline bg-current transition-opacity duration-500 ${
          cursorVisible ? (done ? "opacity-100" : "animate-caret") : "opacity-0"
        }`}
      />
    </h1>
  );
}
