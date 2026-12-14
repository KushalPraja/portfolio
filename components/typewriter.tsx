"use client";

import { useEffect, useRef, useState } from "react";

interface TypewriterProps {
  text: string;
  className?: string;
  /** Delay between characters while typing, in ms. */
  speed?: number;
}

export default function Typewriter({
  text,
  className,
  speed = 110,
}: TypewriterProps) {
  const [count, setCount] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      setCount(text.length);
      return;
    }

    const typeNext = (i: number) => {
      if (i >= text.length) return;
      setCount(i + 1);
      // vary each keystroke a bit so it feels human (0.5x–1.6x of base)
      let delay = speed * (0.5 + Math.random() * 1.1);
      // longer pause after the comma ("hi,")
      if (text[i] === ",") delay += 500;
      timer.current = setTimeout(() => typeNext(i + 1), delay);
    };

    timer.current = setTimeout(() => typeNext(0), 250);
    return () => clearTimeout(timer.current);
  }, [text, speed]);

  const done = count >= text.length;

  return (
    <h1 className={className} aria-label={text}>
      <span aria-hidden="true">{text.slice(0, count)}</span>
      <span
        aria-hidden="true"
        className="inline-block w-[0.07em] -mb-[0.05em] h-[0.95em] ml-[0.06em] align-baseline bg-current animate-caret"
        style={done ? undefined : { animation: "none", opacity: 1 }}
      />
    </h1>
  );
}
