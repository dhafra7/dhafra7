"use client";
import { useEffect, useRef, useState } from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";
const CLOSE_MS = 210;

interface Props {
  summary: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

// Native <details> with smooth height expand/collapse via grid-template-rows.
// Keeps keyboard access (Enter/Space on <summary>) and native semantics intact.
export default function SmoothDetails({ summary, children, className }: Props) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const expandedRef = useRef(false);
  const closingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    setEnhanced(true);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function clearPending() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }

  function onSummaryClick(e: React.MouseEvent<HTMLElement>) {
    const el = detailsRef.current;
    if (!el) return;
    e.preventDefault();
    clearPending();

    const reduce = window.matchMedia(REDUCE).matches;
    if (!expandedRef.current) {
      closingRef.current = false;
      el.open = true;
      expandedRef.current = true;
      if (reduce) {
        setExpanded(true);
      } else {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = requestAnimationFrame(() => setExpanded(true));
        });
      }
    } else {
      expandedRef.current = false;
      setExpanded(false);
      if (reduce) {
        closingRef.current = false;
        el.open = false;
      } else {
        closingRef.current = true;
        timerRef.current = setTimeout(() => {
          closingRef.current = false;
          if (!expandedRef.current && detailsRef.current) {
            detailsRef.current.open = false;
          }
        }, CLOSE_MS);
      }
    }
  }

  function onToggle() {
    const el = detailsRef.current;
    if (!el) return;
    if (el.open && !expandedRef.current && !closingRef.current) {
      expandedRef.current = true;
      setExpanded(true);
    } else if (!el.open && expandedRef.current) {
      expandedRef.current = false;
      setExpanded(false);
    }
  }

  return (
    <details
      ref={detailsRef}
      className={className ? `smooth-details ${className}` : "smooth-details"}
      data-enhanced={enhanced ? "true" : undefined}
      data-open={expanded ? "true" : undefined}
      onToggle={onToggle}
    >
      <summary onClick={onSummaryClick}>{summary}</summary>
      <div className="accordion-panel">
        <div className="accordion-inner">{children}</div>
      </div>
    </details>
  );
}
