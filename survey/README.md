# Dhafra7 survey

The bilingual (English and Arabic) community survey for Dhafra7, served at
[dhafra7.com/survey](https://dhafra7.com/survey/). It measures demand for the championship among UAE
residents, young people and local businesses. Answers go to a Google Sheet through
Apps Script, with no server to run.

```
npm install
npm run dev        # the site, in preview mode
npm test           # unit tests, including the real Code.gs against a fake Google
npm run test:e2e   # browser tests in Chromium and mobile WebKit
npm run build      # generates apps-script/Code.gs, type-checks, builds into dist/survey/
```

- **Questions:** the screens are in `src/survey/definition.ts` and the branching in
  `src/survey/flow.ts`. The first screen asks where they live and their age. Under-16s get a short
  path of their own, kept apart from the headline numbers, and people abroad a short visitor path.
  Everyone else is asked whether they sell in Al Dhafra: sellers get the seller set, the rest the
  visitor set if they live outside Al Dhafra, or a local set by age if they live there. Each set
  asks about today, then shows the idea with one rating everyone gives. "Nothing" and "not
  interested" stay last and can't be ticked with anything else. No path is longer than 10 screens.
- **Changing questions:** the site sends option ids and the sheet stores each option's English
  label. Don't reuse an id for a different meaning, and remember that changing an English label
  splits that option's counts in the Summary. Then upload the new `Code.gs` (see below).
- **Anonymous:** the survey asks for no name, email or phone number. The sign-up link on the end
  screen (`JOIN_URL` in `src/config.ts`) carries only `?from=survey`. The share button shares or
  copies `SURVEY_URL`. Under-16s see neither.
- **Interface text:** `src/i18n.ts`. `?lang=ar` and `?lang=en` open a specific language.
- **Google Sheets:** setup and update steps are in [apps-script/README.md](apps-script/README.md).
- **Preview mode:** with `SUBMIT_URL` in `src/config.ts` empty, the site looks finished but saves
  nothing. The dev server always runs this way.
- **Link preview:** `public/og.png` is the card shown when the link is pasted.

## Hosting

The survey is its own Vercel project, with this folder as its root directory. `vercel.json` builds
with `npm run build` and serves `dist/`, where the site sits under `survey/`. It redirects `/` and
`/survey` to `/survey/`. Every asset is loaded relative to the page, so the address needs that
trailing slash. When another project owns dhafra7.com and proxies `/survey/*` here, the survey works
unchanged.
