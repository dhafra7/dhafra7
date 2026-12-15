const KEYBOARD_SETTLE_MS = 300

/**
 * iOS draws the keyboard over the page without resizing it, which would strand the sticky
 * bars over the field being typed in. While it's open they rejoin the normal page flow.
 */
export function watchKeyboard() {
  holdHeightWhileTyping()
  const viewport = window.visualViewport
  if (!viewport) return
  const update = () => {
    // Pinch zoom shrinks the visual viewport too, without any keyboard being open.
    const open = viewport.scale < 1.01 && viewport.height < window.innerHeight * 0.78
    document.documentElement.toggleAttribute('data-keyboard', open)
  }
  viewport.addEventListener('resize', update)
}

/** Smooth scrolling is asked for in code, which the reduced-motion rule in the CSS can't reach. */
export const scrollMotion = (): ScrollBehavior =>
  matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

/**
 * A message can open in the sticky bar, so its height isn't fixed. This keeps --dock-height, which
 * the scroll padding reads, equal to what the bar covers, and a field being used clear of it.
 */
export function watchDock(form: HTMLElement) {
  const root = document.documentElement
  const dock = form.querySelector('.dock')!
  const actions = form.querySelector('.actions')!
  const messages = actions.querySelector('.actions__messages')!
  let covered = 0

  const keepFieldClear = () => {
    const active = document.activeElement
    if (active?.matches('input:focus-visible, textarea:focus-visible') && !dock.contains(active)) {
      active.scrollIntoView({ block: 'nearest' })
    }
  }

  const measure = () => {
    // On a wide scale question the dock has no box of its own, and on wide screens the message floats above it.
    const bar = (dock.getBoundingClientRect().height ? dock : actions).getBoundingClientRect()
    const height = bar.bottom - Math.min(bar.top, messages.getBoundingClientRect().top)
    root.style.setProperty('--dock-height', `${Math.ceil(height)}px`)
    if (height > covered) keepFieldClear()
    covered = height
  }

  // WebKit's own scroll to a focused field stops a few pixels short of the scroll padding.
  const onKeyUp = (event: KeyboardEvent) => {
    if (event.key === 'Tab') keepFieldClear()
  }

  const observer = new ResizeObserver(measure)
  for (const element of [dock, actions, messages]) observer.observe(element)
  window.addEventListener('keyup', onKeyUp)
  return () => {
    observer.disconnect()
    window.removeEventListener('keyup', onKeyUp)
    root.style.removeProperty('--dock-height')
  }
}

const typing = () => document.activeElement?.matches('textarea, input[type="text"]')

/**
 * Android shrinks the page for the keyboard. A wide step is centred in that height, so the field
 * being typed in would jump up the screen. The height stays as it was until the keyboard has gone.
 */
function holdHeightWhileTyping() {
  const root = document.documentElement
  let width = 0
  let settle: number | undefined
  document.addEventListener('focusin', () => {
    if (!typing() || root.style.getPropertyValue('--screen')) return
    width = window.innerWidth
    root.style.setProperty('--screen', getComputedStyle(document.querySelector('.app')!).minHeight)
  })
  window.addEventListener('resize', () => {
    clearTimeout(settle)
    if (typing() && window.innerWidth === width) return
    // After the last resize, or a keyboard still closing would drop the page for a moment.
    settle = window.setTimeout(() => root.style.removeProperty('--screen'), KEYBOARD_SETTLE_MS)
  })
}
