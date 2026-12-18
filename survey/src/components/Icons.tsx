/** A four-point spark, used wherever something is selected. */
export const Spark = () => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M12 1.5c.7 5.9 3.6 9.3 10.5 10.5-6.9 1.2-9.8 4.6-10.5 10.5C11.3 16.6 8.4 13.2 1.5 12 8.4 10.8 11.3 7.4 12 1.5Z" />
  </svg>
)

export const Arrow = () => (
  <svg class="icon icon--dir" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M19 12H5m6-6-6 6 6 6" />
  </svg>
)

export const ArrowForward = () => (
  <svg class="icon icon--dir" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
)

export const Clock = () => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
    <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 7v5.5l3.5 2" />
  </svg>
)

/** The hat and glasses of a browser's private window, which people already read as "not you". */
export const Anonymous = () => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M8.2 3.2c.3-.7 1.1-1 1.8-.8l2 .6 2-.6c.7-.2 1.5.1 1.8.8l2.8 6.8H21a1 1 0 1 1 0 2H3a1 1 0 1 1 0-2h2.4l2.8-6.8Z"
    />
    <circle cx="7.7" cy="17.3" r="3.2" fill="none" stroke="currentColor" stroke-width="2" />
    <circle cx="16.3" cy="17.3" r="3.2" fill="none" stroke="currentColor" stroke-width="2" />
    <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10.9 16.5c.7-.5 1.5-.5 2.2 0" />
  </svg>
)

/** Drawn in two strokes on the thank-you screen. */
export const Tick = () => (
  <svg class="tick" viewBox="0 0 96 96" aria-hidden="true">
    <circle class="tick__ring" cx="48" cy="48" r="43" pathLength={1} />
    <path class="tick__mark" d="M29 50l13.5 13.5L68 34" pathLength={1} />
  </svg>
)

export const ChevronDown = () => (
  <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
)

/** A well with a crossbeam, rope and bucket, for The Well Run. */
export const Well = () => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3.5 3.5h17" />
    <path d="M5.6 3.5v8.8" />
    <path d="M18.4 3.5v8.8" />
    <path d="M12 3.5v3.5" />
    <path d="M10 7h4l-.5 2.5h-3z" />
    <ellipse cx="12" cy="13" rx="7" ry="1.8" />
    <path d="M5 13v5.7c0 1.3 3.1 2.3 7 2.3s7-1 7-2.3V13" />
  </svg>
)

/** A palm-rib house with crossed ridge poles, for building an arish. */
export const Arish = () => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3.5 11 13 3" />
    <path d="M20.5 11 11 3" />
    <path d="M5 9.8V20.5h14V9.8" />
    <path d="M9 7v13.5" />
    <path d="M12 4.5v16" />
    <path d="M15 7v13.5" />
  </svg>
)

/** A steaming pot over an open fire, for Firepit Machboos. */
export const Firepit = () => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3.5 7h17" />
    <path d="M5.5 7v2c0 2.8 2.2 5 5 5h3c2.8 0 5-2.2 5-5V7" />
    <path d="M9.5 2.5c0 1 .8 1.2.8 2M13.7 2.5c0 1 .8 1.2.8 2" />
    <path d="M6.5 21.5c0-1.6 1-2.4 1.5-3.6.8.9 1.3 1.6 1.5 2.4.3-1.5 1.5-2.7 2.5-4.3 1 1.6 2.2 2.8 2.5 4.3.2-.8.7-1.5 1.5-2.4.5 1.2 1.5 2 1.5 3.6" />
    <path d="M4 21.5h16" />
  </svg>
)
