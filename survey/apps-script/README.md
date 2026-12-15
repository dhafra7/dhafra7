# Google Sheets setup

`Code.gs` receives answers from the site and writes them to a Google Sheet. You upload it by hand.
It is generated from `template.gs` and the questions by `npm run gen:script` (also run by `npm run
build` and `npm test`), and isn't kept in the repo.

## First-time setup (about 5 minutes)

Use a personal Google account, because work and school accounts often block step 5's "Anyone" option.
Sign in with only that account, or use a separate browser profile: Apps Script's editor often fails
when several Google accounts are signed in.

Deploy every update from the account that did the setup. The web app runs as the account that
deployed it.

1. Go to [sheets.new](https://sheets.new) and name the spreadsheet `Dhafra7 survey`.
2. Open **Extensions > Apps Script**. A new tab opens with a file called `Code.gs`.
3. Run `npm run gen:script`. Delete everything in the Apps Script file, paste in the whole of
   `apps-script/Code.gs`, and press **Ctrl/Cmd+S**.
4. In the toolbar's function dropdown, choose **setup** and press **Run**. The dropdown starts on
   `onOpen`, which only adds the Survey menu and creates no sheets. Approve the permissions. Google
   warns that the app isn't verified, because it is your own script: choose
   **Advanced > Go to [project name] (unsafe)**. If Google lists permissions as checkboxes, tick them
   all. When it finishes, the spreadsheet has three new sheets: `Responses`, `Filtered` and
   `Summary`.
5. Press **Deploy > New deployment**, click the gear beside "Select type", and choose **Web app**.
   Set **Execute as: Me** and **Who has access: Anyone**, then press **Deploy**. Choose plain "Anyone",
   not "Anyone with Google account".
6. Copy the **Web app URL**. It ends in `/exec`.
7. Paste that URL into `src/config.ts` as `SUBMIT_URL`, commit and push, then make sure the Vercel
   project has deployed that commit. Open [dhafra7.com/survey](https://dhafra7.com/survey/) in a
   private window to check you get the new build before sharing the link.

### Check it on real Google

The automated tests use a stand-in for Google, so this is the first time the script runs for real.
Do this before you share the link.

1. Run `npm run smoke -- <your /exec URL>`. It checks that the live script matches the generated
   `Code.gs` and sends one test response twice. If something is wrong, it says what to fix.
2. Open `Responses`. There should be exactly one new row, with `3/5` in `Q10 Notes` exactly as typed.
   If that cell shows a date, or there are two rows, stop and don't share the link.
3. Send one response from the site on your phone. A row confirms the path browsers use.
4. Delete the test rows from `Responses`. The sheet's formulas will carry on working.

## Uploading a new version

Saving alone does **not** change what's live. The site keeps talking to the last deployed version
until you do step 3.

1. Open the spreadsheet, then **Extensions > Apps Script**.
2. Run `npm run gen:script`, replace everything in `Code.gs` with the new `apps-script/Code.gs`,
   and save.
3. Press **Deploy > Manage deployments**, then the **pencil** icon. Under **Version** choose
   **New version**, then press **Deploy**.

The URL stays the same, so the site needs no change. To check the update is live, run
`npm run smoke -- <your /exec URL>`. It fails if the live version differs from `SCRIPT_VERSION` at
the top of the generated `Code.gs`, a fingerprint that changes whenever the script's logic or
questions do. It adds one test row to `Responses`, so delete that afterwards.

## What ends up in the spreadsheet

- **Responses:** one row per respondent. Answers are always stored as the English labels, so Arabic
  and English responses share the same columns. The `Language` column shows which was used. Free
  text stays in whatever language it was typed. Each respondent answers only their own branch, so
  the other branches' columns stay empty. `Track` names the branch: `Visitor`, `Local youth`,
  `Local adult`, `Seller`, `From abroad` or `Under 16`. Leave `Under 16` and `From abroad` rows out of
  UAE headline numbers. Choosing "Other" without typing anything stores `Other` with an empty
  `(other)` column beside it. No row holds a name, email or phone number.
- **Filtered:** rows set aside so they don't skew the numbers, with the reason in `Flags`:
  `honeypot` (a hidden field was filled, so probably a bot) or `over-rate` (more than 120 responses
  in a minute). Nothing is thrown away, so copy a row back to `Responses` if it looks real.
- **Summary:** live counts and a chart per question, and the average of each 1 to 5 question, from
  `Responses` only. Use **Survey > Rebuild summary** if the questions change.

The `Flags` column in `Responses` marks rows worth a second look: `very-fast` (under 15 seconds),
`missing`, `too-many`, `unknown-option`, `unknown-question`, `bad-score` and `schema-mismatch`.
`Raw answers` keeps each response's answers as sent, so nothing is lost if a label or column is wrong.

Existing columns never move, and a new script version adds new ones on the end. Keep your own formulas
in a separate sheet, because each new row writes across every column in `Responses`.

## Exporting

Text is protected from running as a formula inside the sheet. A CSV export loses that protection, so
if you open an export in Excel, treat cells starting with `=`, `+`, `-` or `@` with care.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The site says answers weren't sent | The deployment isn't set to "Anyone", or the URL is wrong | Check step 5 of "First-time setup" and the URL in `src/config.ts` |
| Your script change has no effect | Saved but not deployed | Do step 3 of "Uploading a new version" |
| `Run setup from the script editor first` in the logs | `setup` never ran | Run `setup` once |
| The smoke test says Google asked for a sign-in | "Who has access" isn't "Anyone" | Set it under **Deploy > Manage deployments**. If you can't change it there, repeat step 5 of "First-time setup" and use the new URL |
| The smoke test says the live script is a different version | The new `Code.gs` isn't deployed | Do every step of "Uploading a new version" |
| "Anyone" isn't offered | Work or school account | Use a personal Google account |
