// Tiny record store with two backends:
//  - memory: used when SUPABASE_URL is not set (local dev, resets on restart)
//  - supabase: one table `records(id, kind, data, created_at)`, see supabase/schema.sql
// Every entity is a JSON record under a `kind`. Volumes are tiny, so all
// filtering happens in JavaScript. This keeps the data layer to one file.

import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { seedRecords } from "./seed";

export interface Store {
  mode: "memory" | "supabase";
  list<T>(kind: string): Promise<T[]>;
  get<T>(kind: string, id: string): Promise<T | null>;
  put<T extends { id: string }>(kind: string, record: T): Promise<T>;
  remove(kind: string, id: string): Promise<void>;
  reset(): Promise<void>; // wipe and reseed the simulation; team applications are real, so they stay
}

const KEPT_ON_RESET = "application";

// ---------- memory backend ----------
type MemMap = Map<string, { kind: string; data: unknown }>;
const g = globalThis as unknown as { __sevenMem?: MemMap };

function memStore(): Store {
  if (!g.__sevenMem) {
    g.__sevenMem = new Map();
    for (const r of seedRecords()) g.__sevenMem.set(`${r.kind}:${r.id}`, { kind: r.kind, data: r.data });
  }
  const m = g.__sevenMem;
  return {
    mode: "memory",
    async list<T>(kind: string) {
      const out: T[] = [];
      for (const v of m.values()) if (v.kind === kind) out.push(v.data as T);
      return out;
    },
    async get<T>(kind: string, id: string) {
      return (m.get(`${kind}:${id}`)?.data as T) ?? null;
    },
    async put<T extends { id: string }>(kind: string, record: T) {
      m.set(`${kind}:${record.id}`, { kind, data: record });
      return record;
    },
    async remove(kind: string, id: string) {
      m.delete(`${kind}:${id}`);
    },
    async reset() {
      for (const [k, v] of m) if (v.kind !== KEPT_ON_RESET) m.delete(k);
      for (const r of seedRecords()) m.set(`${r.kind}:${r.id}`, { kind: r.kind, data: r.data });
    },
  };
}

// ---------- supabase backend ----------
let sb: SupabaseClient | null = null;
let seededOnce = false;

function supabaseStore(url: string, key: string): Store {
  if (!sb) sb = createClient(url, key, { auth: { persistSession: false } });
  const client = sb;

  async function ensureSeeded() {
    if (seededOnce) return;
    const { data, error } = await client.from("records").select("id").eq("kind", "round").limit(1);
    if (error) throw new Error(`Supabase error: ${error.message}. Did you run supabase/schema.sql?`);
    if (!data || data.length === 0) {
      const rows = seedRecords().map((r) => ({ id: `${r.kind}:${r.id}`, kind: r.kind, data: r.data }));
      const { error: e2 } = await client.from("records").upsert(rows);
      if (e2) throw new Error(`Supabase seed error: ${e2.message}`);
    }
    seededOnce = true;
  }

  return {
    mode: "supabase",
    async list<T>(kind: string) {
      await ensureSeeded();
      const { data, error } = await client.from("records").select("data").eq("kind", kind);
      if (error) throw new Error(error.message);
      return (data ?? []).map((r) => r.data as T);
    },
    async get<T>(kind: string, id: string) {
      await ensureSeeded();
      const { data, error } = await client.from("records").select("data").eq("id", `${kind}:${id}`).maybeSingle();
      if (error) throw new Error(error.message);
      return (data?.data as T) ?? null;
    },
    async put<T extends { id: string }>(kind: string, record: T) {
      await ensureSeeded();
      const { error } = await client.from("records").upsert({ id: `${kind}:${record.id}`, kind, data: record });
      if (error) throw new Error(error.message);
      return record;
    },
    async remove(kind: string, id: string) {
      const { error } = await client.from("records").delete().eq("id", `${kind}:${id}`);
      if (error) throw new Error(error.message);
    },
    async reset() {
      const { error } = await client.from("records").delete().neq("kind", KEPT_ON_RESET);
      if (error) throw new Error(error.message);
      seededOnce = false;
      await ensureSeeded();
    },
  };
}

export function getStore(): Store {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) return supabaseStore(url, key);
  return memStore();
}

export function newId(prefix: string): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `${prefix}-${s}`;
}
