/** localStorage can throw or vanish in private windows, so every access is guarded. */
export function read<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : undefined
  } catch {
    return undefined
  }
}

export function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* The survey still works, it just can't resume after a reload. */
  }
}

export function remove(key: string) {
  try {
    localStorage.removeItem(key)
  } catch {
    /* Nothing to clear. */
  }
}
