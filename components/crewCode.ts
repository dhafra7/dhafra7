"use client";
import { useSyncExternalStore } from "react";
// The young person's crew code (CREW-XXXX) is their login. Kept in the browser
// so the four crew pages hand over to each other without a password.
export const KEY = "seven.crewCode";
export const getCode = () => (typeof window === "undefined" ? "" : localStorage.getItem(KEY) ?? "");
export const setCode = (c: string) => { localStorage.setItem(KEY, c.toUpperCase()); document.documentElement.dataset.crew = ""; };
export const clearCode = () => { localStorage.removeItem(KEY); delete document.documentElement.dataset.crew; };
const never = () => () => {};
/** The crew code saved on this device: "" when there is none, null while the page is still the server's HTML. */
export const useCrewCode = () => useSyncExternalStore(never, getCode, () => null);
