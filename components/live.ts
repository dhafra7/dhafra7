"use client";
import { useEffect, useState, type RefObject } from "react";
import type { Challenge, ChallengeResult, Round, Standing, Team } from "@/lib/types";

export interface PublicState {
  storage: "memory" | "supabase";
  round: Round | null;
  challenges: Challenge[];
  teams: Team[];
  results: ChallengeResult[];
  standings: Standing[];
  generatedAt: string;
}

export const OFFLINE = "No connection. Check your signal and try again.";
const OFFLINE_LIVE = "No connection. The page will update by itself when the signal is back.";

/** fetch that gives up after `ms` milliseconds, so a dead connection cannot leave a request hanging. */
async function fetchWithin(url: string, init: RequestInit, ms: number) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

// Last snapshot received in this browser session so navigating between live views paints immediately while refreshing.
let latestState: PublicState | null = null;

/**
 * Polls /api/state every `ms` milliseconds while the tab is visible, and right away when it comes back into view
 * or back online. Without a connection the last state stays on screen with an error to show.
 */
export function useLiveState(ms = 3000, initial: PublicState | null = null) {
  const [state, setState] = useState<PublicState | null>(() => initial ?? latestState);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (initial) latestState = initial;
  }, [initial]);
  useEffect(() => {
    let alive = true;
    let loading = false;
    const load = async () => {
      if (loading) return;
      loading = true;
      try {
        const r = await fetchWithin("/api/state", { cache: "no-store" }, 10000);
        const j = await r.json();
        if (!alive) return;
        if (!r.ok) setError(j.error ?? "Could not load the latest scores.");
        else { latestState = j; setState(j); setError(null); }
      } catch {
        if (alive) setError(OFFLINE_LIVE);
      } finally {
        loading = false;
      }
    };
    const onVisible = () => { if (!document.hidden) load(); };
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, ms);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", load);
    return () => {
      alive = false;
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", load);
    };
  }, [ms]);
  return { state, error };
}

/** Keeps what was typed into a field before the page finished loading; taking over the page would otherwise wipe it. */
export function useTypedEarly(ref: RefObject<HTMLInputElement | null>, set: (value: string) => void) {
  useEffect(() => {
    if (ref.current?.value) set(ref.current.value);
  }, [ref, set]);
}

/**
 * POSTs JSON and never throws. A dropped or timed-out connection comes back as { ok: false, offline: true }
 * and a reply that is not JSON as { ok: false }, each with an error to show.
 */
export async function postJson<T>(url: string, body: unknown): Promise<{ ok: boolean; offline?: boolean; data: T & { error?: string } }> {
  type Data = T & { error?: string };
  let r: Response;
  try {
    r = await fetchWithin(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, 60000);
  } catch {
    return { ok: false, offline: true, data: { error: OFFLINE } as Data };
  }
  try {
    return { ok: r.ok, data: (await r.json()) as Data };
  } catch {
    return { ok: false, data: { error: "Something went wrong. Please try again." } as Data };
  }
}
