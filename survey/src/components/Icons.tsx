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

/** Two dune ridges with the sun clear of them. */
export const Dune = () => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="18" cy="5" r="2" />
    <path d="M1.5 17c2.5-3.2 5-4.8 7.5-4.8 2 0 3.6 1 5.2 2.6" />
    <path d="M7 20.5c3.2-4.3 6.3-6.3 9.4-6.3 2.3 0 4.2 1.2 6.1 3" />
  </svg>
)

/** A crescent moon and a star, for finding the way at night. */
export const Night = () => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M15.5 19.5a8 8 0 0 1-6.9-12.2A8 8 0 1 0 19.6 17a8 8 0 0 1-4.1 2.5z" transform="translate(-2 -1)" />
    <path d="M18.5 3.5l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z" />
  </svg>
)

/** A bowl with steam, for the local food contest. */
export const Food = () => (
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3 12.5h18a9 9 0 0 1-18 0z" />
    <path d="M8 21h8" />
    <path d="M9 9c-1-1.2 1-2 0-3.5M12 9c-1-1.2 1-2 0-3.5M15 9c-1-1.2 1-2 0-3.5" />
  </svg>
)
