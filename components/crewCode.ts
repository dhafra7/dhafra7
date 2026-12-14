"use client";
// The young person's crew code (CREW-XXXX) is their login. Kept in the browser
// so the four crew pages hand over to each other without a password.
export const KEY = "seven.crewCode";
export const getCode = () => (typeof window === "undefined" ? "" : localStorage.getItem(KEY) ?? "");
export const setCode = (c: string) => localStorage.setItem(KEY, c.toUpperCase());
export const clearCode = () => localStorage.removeItem(KEY);
