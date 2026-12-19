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

/** Polls /api/state every `ms` milliseconds while the tab is visible, and right away when it comes back into view. */
export function useLiveState(ms = 3000) {
  const [state, setState] = useState<PublicState | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch("/api/state", { cache: "no-store" });
        const j = await r.json();
        if (!alive) return;
        if (!r.ok) setError(j.error ?? "Failed to load");
        else { setState(j); setError(null); }
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : "Network error");
      }
    };
    const onVisible = () => { if (!document.hidden) load(); };
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, ms);
    document.addEventListener("visibilitychange", onVisible);
    return () => { alive = false; clearInterval(t); document.removeEventListener("visibilitychange", onVisible); };
  }, [ms]);
  return { state, error };
}

/** Keeps what was typed into a field before the page finished loading; taking over the page would otherwise wipe it. */
export function useTypedEarly(ref: RefObject<HTMLInputElement | null>, set: (value: string) => void) {
  useEffect(() => {
    if (ref.current?.value) set(ref.current.value);
  }, [ref, set]);
}

export async function postJson<T>(url: string, body: unknown): Promise<{ ok: boolean; data: T & { error?: string } }> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await r.json()) as T & { error?: string };
  return { ok: r.ok, data };
}
