"use client";

import { useEffect, useRef, useState } from "react";

interface LazyVideoProps {
  src: string;
  poster?: string;
  title: string;
  className?: string;
}

/**
 * Renders a static poster image instantly and only attaches/plays the video
 * when the card becomes active. Active means hovered (desktop) or in view
 * (mobile). On deactivation the video is paused and its src detached so no
 * decode keeps running. If the user prefers reduced motion, the video source
 * is never attached and the poster stays.
 */
export default function LazyVideo({ src, poster, title, className }: LazyVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Track the user's reduced-motion preference.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Activate when scrolled into view (primarily for mobile / no-hover devices).
  useEffect(() => {
    if (reducedMotion) return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  // Attach the source and play when active; detach and pause when not.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (active && !reducedMotion) {
      if (video.getAttribute("src") !== src) {
        video.setAttribute("src", src);
        video.load();
      }
      const playPromise = video.play();
      if (playPromise) playPromise.catch(() => {});
    } else {
      video.pause();
      if (video.getAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    }
  }, [active, reducedMotion, src]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full"
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
    >
      {poster && (
        <img src={poster} alt={title} className={className} />
      )}
      {!reducedMotion && (
        <video
          ref={videoRef}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          className={`${className ?? ""} absolute inset-0 transition-opacity duration-300 ${
            active ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
