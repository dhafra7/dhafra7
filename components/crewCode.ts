"use client";
import { useSyncExternalStore } from "react";
// The young person's crew code (CREW-XXXX) is their login. Kept in the browser
// so the four crew pages hand over to each other without a password.
const KEY = "seven.crewCode";
const listeners = new Set<() => void>();
const notify = () => { for (const fn of listeners) fn(); };
const getCode = () => (typeof window === "undefined" ? "" : localStorage.getItem(KEY) ?? "");
export const setCode = (c: string) => { localStorage.setItem(KEY, c.toUpperCase()); document.documentElement.dataset.crew = ""; notify(); };
export const clearCode = () => { localStorage.removeItem(KEY); delete document.documentElement.dataset.crew; notify(); };
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
};
/** The crew code saved on this device: "" when there is none, null while the page is still the server's HTML. */
export const useCrewCode = () => useSyncExternalStore(subscribe, getCode, () => null);
