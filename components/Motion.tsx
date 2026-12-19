"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";

// Animated integer. Renders the target on the server; animates from 0 (or the
// previous value when it updates live) once visible, unless reduced motion.
export function CountUp({ value, prefix = "", suffix = "", duration = 900, immediate = false }: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  const prev = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia(REDUCE).matches) {
      setShown(value);
      prev.current = value;
      return;
    }
    const from = prev.current ?? 0;
    let raf = 0;
    const run = () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setShown(Math.round(from + (value - from) * eased));
        if (p < 1) raf = requestAnimationFrame(tick);
        else prev.current = value;
      };
      raf = requestAnimationFrame(tick);
    };
    if (immediate) {
      run();
      return () => cancelAnimationFrame(raf);
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        run();
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration, immediate]);

  return <span ref={ref}>{prefix}{shown.toLocaleString("en-US")}{suffix}</span>;
}

// FLIP list reordering: rows glide to their new positions instead of snapping.
// Also reports index deltas (positive = climbed) that clear after 3.2 seconds.
export function useFlipList<T extends string>(ids: T[]) {
  const els = useRef(new Map<T, HTMLElement>());
  const tops = useRef(new Map<T, number>());
  const indexes = useRef(new Map<T, number>());
  const [deltas, setDeltas] = useState<Record<string, number>>({});
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const register = useCallback(
    (id: T) => (el: HTMLElement | null) => {
      if (el) els.current.set(id, el);
      else els.current.delete(id);
    },
    [],
  );

  const key = ids.join(",");
  useLayoutEffect(() => {
    const list = (key ? key.split(",") : []) as T[];
    const reduce = window.matchMedia(REDUCE).matches;
    const next: Record<string, number> = {};
    let changed = false;
    list.forEach((id, i) => {
      const el = els.current.get(id);
      if (!el) return;
      const prevIdx = indexes.current.get(id);
      if (prevIdx !== undefined && prevIdx !== i) {
        next[id] = prevIdx - i;
        changed = true;
      }
      const nextTop = el.getBoundingClientRect().top;
      const prevTop = tops.current.get(id);
      if (!reduce && prevTop !== undefined) {
        const deltaY = prevTop - nextTop;
        if (Math.abs(deltaY) > 1) {
          el.style.transition = "none";
          el.style.transform = `translateY(${deltaY}px)`;
          void el.getBoundingClientRect(); // force reflow
          requestAnimationFrame(() => {
            el.style.transition = "transform 540ms cubic-bezier(0.22, 1, 0.36, 1)";
            el.style.transform = "translateY(0)";
          });
        }
      }
      tops.current.set(id, nextTop);
      indexes.current.set(id, i);
    });
    if (changed) {
      setDeltas(next);
      if (clearTimer.current) clearTimeout(clearTimer.current);
      clearTimer.current = setTimeout(() => setDeltas({}), 3200);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => () => {
    if (clearTimer.current) clearTimeout(clearTimer.current);
  }, []);

  return { register, deltas };
}
