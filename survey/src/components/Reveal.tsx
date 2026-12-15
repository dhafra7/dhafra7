import type { ComponentChildren } from 'preact'

/** A little longer than the CSS transition, so whatever waits for it sees the final layout. */
export const REVEAL_MS = 240

/** Opens and closes by animating a grid row from 0fr to 1fr, so what follows glides instead of jumping. */
export function Reveal({ open, children }: { open: boolean; children: ComponentChildren }) {
  return (
    <div class="reveal" data-open={open || undefined}>
      <div class="reveal__inner">{children}</div>
    </div>
  )
}
