/**
 * The Apps Script web app URL. Empty means preview: nothing is saved. It is public by design,
 * since every browser sends to it. The dev server ignores it through .env.development.
 */
export const SUBMIT_URL = 'https://script.google.com/macros/s/AKfycbxrOjph1Cy1KDaDdPAy-H0_i8xo7adyjWQ-bclid3lS4RTsRK1VPSh6bdU6tghP3HGypA/exec'

/** True shows only a closing note and sends nothing. The dev server and tests override it with VITE_SURVEY_CLOSED. */
export const SURVEY_CLOSED = false

/** The sign-up page the end screen links to. It carries no answers or ids. Empty hides the invitation. */
export const JOIN_URL = 'https://dhafra7.com/join?from=survey'

/** The youth crew sign-up, offered to Al Dhafra residents aged 16 to 30. Empty hides it. */
export const CREW_URL = 'https://dhafra7.com/crew?from=survey'

/** The address the share button shares or copies. */
export const SURVEY_URL = 'https://dhafra7.com/survey/'
