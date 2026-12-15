# Deploy guide: from these files to a live link

Three stages. Only stage 1 is needed to work locally. Stages 2 and 3 give you the live link testers open on their own phones. Budget 20 minutes for all three.

Rule from the organisers: **every commit must come from a registered team member.** So one of you creates the repository and pushes, under your own GitHub account. Nothing in this guide is done by anyone outside the team.

## Stage 1: the repository (one team member, 5 minutes)

1. On GitHub, click **New repository**. Name it `dhafra7` (or anything). Private is fine for now; the hackathon form asks for a repository link, so make it public or add the organisers as collaborators before 15 December 23:59.
2. On your laptop, unzip the delivered folder and open a terminal inside it.
3. Run:

   ```bash
   git init
   git add .
   git commit -m "Dhafra7: Milestone 3 working core"
   git branch -M main
   git remote add origin https://github.com/<your-user>/dhafra7.git
   git push -u origin main
   ```

4. Check that the commit shows your GitHub name on github.com. If it shows a different name or email, fix it with `git config user.name` / `git config user.email`, amend and push again.
5. Add the other two team members under **Settings > Collaborators** so their commits count too.
6. Run it locally to be sure:

   ```bash
   npm install
   npm run dev
   ```

   Open http://localhost:3000. You are on in-memory demo storage. Everything works; data resets when you stop the server.

## Stage 2: the database (5 minutes, free)

The live link needs a shared store so a judge in Dubai and a viewer in Liwa see the same table. We use one table on Supabase's free tier.

1. Go to supabase.com, sign in, **New project**. Any name, any region (Frankfurt or Mumbai are close). Set a database password and keep it somewhere.
2. When the project is ready, open **SQL Editor > New query**, paste the whole of `supabase/schema.sql`, click **Run**. You should see "Success".
3. Open **Project Settings > API**. Copy two values:
   - **Project URL** (looks like `https://abcd1234.supabase.co`)
   - **service_role** key (under "Project API keys"; click reveal). This key is secret: it goes only into Vercel's environment variables, never into the code or the repository.
4. To test locally against the real database, create a file `.env.local` next to `package.json`:

   ```
   SUPABASE_URL=https://abcd1234.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   ```

   Restart `npm run dev`. The footer of the home page now says "Storage mode: supabase". The simulated round is seeded automatically on first load.

## Stage 3: the live link on Vercel (10 minutes, free)

1. Go to vercel.com, sign in with GitHub, **Add New > Project**, pick the `dhafra7` repository, click **Import**.
2. Framework preset: Next.js (detected automatically). Leave build settings alone.
3. Open **Environment Variables** and add:
   - `SUPABASE_URL` = your Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = your service_role key
   - Optional: `ORGANISER_PIN`, `JUDGE_PIN_TIMING`, `JUDGE_PIN_NAVIGATOR`, `JUDGE_PIN_MAJLIS` if you want different PINs from the demo ones.
4. Click **Deploy**. Two to three minutes later you get a link like `https://dhafra7-xxxx.vercel.app`. Open it on your phone.
5. Every later `git push` to `main` redeploys automatically.

## Before the testers

1. Open `/organiser` on the live link, PIN `7777`, click **Reset simulation** so the table is clean.
2. Send each tester the link and one script: `docs/TESTER_SCRIPT_A.md` (applicant), `docs/TESTER_SCRIPT_B.md` (judge) or `docs/TESTER_SCRIPT_C.md` (youth crew). Nobody does two roles: a judge never competes.
3. Keep `/organiser` open yourself while they test. You will see their team, their scores, their crew code, their shift and their feedback arrive.
4. After each tester, export JSON from the organiser view and save it under `docs/evidence/` in the repository. That export is your proof.

## If something goes wrong

- **"Supabase error ... Did you run supabase/schema.sql?"**: stage 2 step 2 was skipped or failed. Run the SQL again.
- **Home page says "Storage mode: memory" on Vercel**: the environment variables are missing or misspelt. Add them, then **Deployments > Redeploy**.
- **Two people see different tables on Vercel**: same cause. Memory mode on Vercel is per server instance, so it only works locally.
- **A judge PIN does not work**: PINs come from environment variables at seed time. If you change a PIN variable after the first deploy, reset the simulation from `/organiser` to reseed the judges.
- **You need to wipe everything**: `/organiser` > Reset simulation. Or delete all rows from `records` in Supabase's Table Editor.
