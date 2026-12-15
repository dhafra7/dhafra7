import { render } from 'preact'
import './styles/fonts.css'
import './styles/base.css'
import './styles/app.css'
import { App } from './App'
import { Closed } from './components/Closed'
import { SURVEY_CLOSED } from './config'
import { watchKeyboard } from './lib/viewport'

/** Long enough that type lands before text on a normal connection, and short enough that a stalled font can't hold up the survey. */
const FONT_WAIT_MS = 2_500

const closed = import.meta.env.VITE_SURVEY_CLOSED === undefined ? SURVEY_CLOSED : import.meta.env.VITE_SURVEY_CLOSED === 'true'

async function fontsReady() {
  // Every page mixes both scripts (the wordmark, the language switch), so both must land first.
  const fonts = document.fonts.load('600 32px "Alexandria Variable"', 'Dhafra7 سؤال')
  await Promise.race([fonts, new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS))])
}

async function boot() {
  try {
    await fontsReady()
  } catch {
    // Blocked fonts only cost looks. The survey still has to appear.
  }
  history.scrollRestoration = 'manual'
  watchKeyboard()
  const root = document.getElementById('app')!
  root.textContent = ''
  render(closed ? <Closed /> : <App />, root)
  document.documentElement.dataset.ready = 'true'
}

void boot()
