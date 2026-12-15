// An in-memory stand-in for the Apps Script services Code.gs uses, so the real script runs under
// test. It models the Sheets behaviour that can lose or corrupt data (grid limits, value parsing,
// the apostrophe prefix, failed flushes, case-insensitive search) and Google's documented limits.
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

/** What Sheets does to a string written with setValues. */
function parseCell(value: unknown): { value: unknown; formula: boolean } {
  if (typeof value !== 'string') return { value, formula: false }
  if (value.startsWith("'")) return { value: value.slice(1), formula: false }
  if (value.startsWith('=')) return { value, formula: true }
  if (/^[+-]?\d+(\.\d+)?$/.test(value)) return { value: Number(value), formula: false }
  if (/^\d+(\.\d+)?%$/.test(value)) return { value: parseFloat(value) / 100, formula: false }
  if (/^\d{1,2}[/-]\d{1,2}([/-]\d{2,4})?$/.test(value)) return { value: new Date(2026, 0, 1), formula: false }
  if (/^(true|false)$/i.test(value)) return { value: value.toLowerCase() === 'true', formula: false }
  return { value, formula: false }
}

export class FakeSheet {
  rows: unknown[][] = []
  formulas = new Set<string>()
  charts: unknown[] = []
  maxRows = 1000
  maxColumns = 26
  frozen = 0
  constructor(
    public name: string,
    private onWrite: () => void = () => undefined,
  ) {}

  getLastRow() {
    for (let i = this.rows.length - 1; i >= 0; i--) {
      if (this.rows[i]?.some((cell) => cell !== undefined && cell !== '')) return i + 1
    }
    return 0
  }
  getLastColumn() {
    return this.rows.reduce((width, row) => Math.max(width, row.length), 0)
  }
  getMaxRows() {
    return this.maxRows
  }
  getMaxColumns() {
    return this.maxColumns
  }
  insertRowsAfter(_after: number, count: number) {
    this.maxRows += count
  }
  insertColumnsAfter(_after: number, count: number) {
    this.maxColumns += count
  }
  getRange(row: number, column: number, rows = 1, columns = 1) {
    if (row + rows - 1 > this.maxRows || column + columns - 1 > this.maxColumns) {
      throw new Error('The coordinates of the range are outside the dimensions of the sheet.')
    }
    const sheet = this
    const range = {
      setValues(values: unknown[][]) {
        sheet.onWrite()
        values.forEach((line, r) =>
          line.forEach((value, c) => {
            const target = row - 1 + r
            while (sheet.rows.length <= target) sheet.rows.push([])
            const parsed = parseCell(value)
            sheet.rows[target][column - 1 + c] = parsed.value
            const key = `${target + 1}:${column + c}`
            if (parsed.formula) sheet.formulas.add(key)
            else sheet.formulas.delete(key)
          }),
        )
        return range
      },
      setValue: (value: unknown) => range.setValues([[value]]),
      getValues: () =>
        Array.from({ length: rows }, (_, r) =>
          Array.from({ length: columns }, (_, c) => sheet.rows[row - 1 + r]?.[column - 1 + c] ?? ''),
        ),
      setFontWeight: () => range,
      setFontSize: () => range,
      createTextFinder(text: string) {
        let whole = false
        const finder = {
          matchEntireCell(value: boolean) {
            whole = value
            return finder
          },
          findNext() {
            const needle = text.toLowerCase()
            const hit = range
              .getValues()
              .flat()
              .some((cell) => {
                const value = String(cell).toLowerCase()
                return whole ? value === needle : value.includes(needle)
              })
            return hit ? {} : null
          },
        }
        return finder
      },
    }
    return range
  }
  insertRowBefore(position: number) {
    this.rows.splice(position - 1, 0, [])
  }
  setFrozenRows(n: number) {
    this.frozen = n
  }
  setColumnWidth() {}
  clear() {
    this.rows = []
    this.formulas.clear()
  }
  getCharts() {
    return this.charts
  }
  removeChart() {
    this.charts = []
  }
  insertChart(chart: unknown) {
    this.charts.push(chart)
  }
  newChart() {
    const chart = {
      setChartType: () => chart,
      addRange: () => chart,
      setNumHeaders: () => chart,
      setOption: () => chart,
      setPosition: () => chart,
      build: () => ({}),
    }
    return chart
  }
}

/** "500 KB / property store" on Google's quota page. Google doesn't say how it counts, so this is keys plus values. */
const PROPERTY_STORE_BYTES = 500 * 1024
const CACHE_MAX_SECONDS = 21600
const CACHE_MAX_KEY_LENGTH = 250
const CACHE_DEFAULT_SECONDS = 600

export function loadScript({ now = () => Date.now() }: { now?: () => number } = {}) {
  const sheets = new Map<string, FakeSheet>()
  // Writes are batched: a failed flush loses everything written since the last good one.
  let committed = new Map<string, unknown[][]>()
  let dirty = false
  const book = {
    getId: () => 'book-id',
    getSheetByName: (name: string) => sheets.get(name) ?? null,
    insertSheet(name: string) {
      const sheet = new FakeSheet(name, () => (dirty = true))
      sheets.set(name, sheet)
      return sheet
    },
  }
  const cache = new Map<string, { value: string; expires: number }>()
  const properties = new Map<string, string>()
  const lock = { held: false, releases: 0, flushedAtRelease: true }
  const faults = { failFlushes: 0, failCache: false }
  const flushes = { count: 0 }

  const remember = () => {
    committed = new Map([...sheets].map(([name, sheet]) => [name, structuredClone(sheet.rows)]))
    dirty = false
  }
  const flush = () => {
    flushes.count++
    if (faults.failFlushes > 0) {
      faults.failFlushes--
      for (const [name, sheet] of sheets) sheet.rows = structuredClone(committed.get(name) ?? [])
      throw new Error('Service Spreadsheets failed while accessing document')
    }
    remember()
  }

  const store = (values: Map<string, string>) => ({
    getProperty: (k: string) => values.get(k) ?? null,
    setProperty(k: string, v: string) {
      const used = [...values].reduce((bytes, [key, value]) => bytes + key.length + value.length, 0)
      if (used + k.length + v.length > PROPERTY_STORE_BYTES) throw new Error('You have exceeded the property storage quota.')
      values.set(k, v)
    },
    getKeys: () => [...values.keys()],
    deleteProperty: (k: string) => values.delete(k),
  })

  const sandbox = {
    console: { error: () => undefined },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => book,
      openById: () => book,
      flush,
    },
    PropertiesService: {
      getScriptProperties: () => store(properties),
    },
    CacheService: {
      getScriptCache: () => ({
        get(k: string) {
          if (faults.failCache) throw new Error('Cache service unavailable')
          const entry = cache.get(k)
          return entry && entry.expires > now() ? entry.value : null
        },
        put(k: string, v: string, seconds = CACHE_DEFAULT_SECONDS) {
          if (faults.failCache) throw new Error('Cache service unavailable')
          if (k.length > CACHE_MAX_KEY_LENGTH) throw new Error('Key too long')
          if (seconds < 1 || seconds > CACHE_MAX_SECONDS) throw new Error('Expiration out of range')
          cache.set(k, { value: v, expires: now() + seconds * 1000 })
        },
      }),
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => (lock.held ? false : (lock.held = true)),
        waitLock(_ms: number) {
          if (lock.held) throw new Error('lock timeout')
          lock.held = true
        },
        releaseLock() {
          lock.held = false
          lock.releases++
          lock.flushedAtRelease = !dirty
        },
      }),
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (text: string) => ({ text, setMimeType: () => ({ text }) }),
    },
    Session: { getScriptTimeZone: () => 'Asia/Dubai' },
    Charts: { ChartType: { BAR: 'BAR' } },
    __now: now,
  }
  const context = vm.createContext(sandbox)
  vm.runInContext('Date.now = __now', context)
  vm.runInContext(readFileSync('apps-script/Code.gs', 'utf8'), context)

  const call = (name: string, ...args: unknown[]) => {
    ;(context as Record<string, unknown>).__args = args
    return vm.runInContext(`${name}(...__args)`, context)
  }
  const post = (body: unknown) =>
    JSON.parse(call('doPost', { postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }).text) as {
      ok: boolean
      error?: string
      duplicate?: boolean
    }
  /** Rows of a sheet as objects keyed by header. */
  const table = (name: string) => {
    const [headers = [], ...rows] = sheets.get(name)?.rows ?? []
    return rows.map((row) => Object.fromEntries(headers.map((h, i) => [String(h), row[i] ?? ''])))
  }
  return { call, post, table, sheets, lock, cache, properties, faults, flushes }
}
