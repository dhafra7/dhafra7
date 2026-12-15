import { SUBMIT_URL } from '../config'
import type { Payload } from '../survey/payload'

export type SendFailure = 'offline' | 'busy' | 'failed'
export type SendResult = { ok: true } | { ok: false; reason: SendFailure }

// Not `??`: the es2019 build rewrites it into something the minifier can't fold, leaving the real
// URL in preview bundles.
const endpoint: string = import.meta.env.VITE_SUBMIT_URL === undefined ? SUBMIT_URL : import.meta.env.VITE_SUBMIT_URL
/** No endpoint yet: walk through the survey without saving anything. */
export const isPreview = !endpoint

/** Longer than the script's lock wait, so a slow answer isn't abandoned and repeated. */
const TIMEOUT_MS = 30_000
/** Apps Script can take a few seconds to wake, and a blip shouldn't reach the respondent. */
const RETRY_DELAYS_MS = [2_000, 6_000]
/** The script answers "busy" when many people finish at once, so give it longer to clear. */
const BUSY_RETRY_DELAYS_MS = [2_000, 6_000, 12_000, 20_000]

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function attempt(body: string): Promise<SendResult> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    // text/plain keeps this a simple request. Apps Script cannot answer a CORS preflight.
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow',
      // Lets the send finish even if the respondent closes the tab straight after tapping.
      keepalive: true,
      signal: controller.signal,
    })
    const data = (await response.json()) as { ok?: boolean; error?: string }
    if (data.ok) return { ok: true }
    return { ok: false, reason: data.error === 'busy' ? 'busy' : 'failed' }
  } catch {
    return { ok: false, reason: navigator.onLine === false ? 'offline' : 'failed' }
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Safe to repeat: the script ignores a responseId it has already stored. Each repeat first
 * asks `mayResend`, so nothing new goes out once the respondent has changed their answers.
 */
export async function send(payload: Payload, mayResend: () => boolean): Promise<SendResult> {
  if (isPreview) {
    await wait(900)
    return { ok: true }
  }
  const body = JSON.stringify(payload)
  let result = await attempt(body)
  for (let tries = 0; !result.ok && result.reason !== 'offline'; tries++) {
    const delays = result.reason === 'busy' ? BUSY_RETRY_DELAYS_MS : RETRY_DELAYS_MS
    if (tries >= delays.length) break
    await wait(delays[tries] + Math.random() * 1_000)
    if (!mayResend()) break
    result = await attempt(body)
  }
  return result
}
