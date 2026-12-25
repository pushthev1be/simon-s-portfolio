---
name: forward-deploy
description: >
  Take a project from "it works here" to "it's live and checked", with a different path for a Flutter app, a game, or a
  production web app or backend. Use whenever the user says "deploy", "release it", "push it live", "put it on the play
  store / app store / testflight", "deploy the backend", "put the game up", "is it live?" or "what's left before we ship?".
---

# Forward deploy

The loop is always the same: **run it here, let the user try it, ship in a safe order, check the live thing, say what's
left.** What changes is where it can go wrong, so pick the variation first.

## 1. Pick the variation

Look at the project files, the branch, any uncommitted work, and the project's own run, test and build commands.

| Kind | How to tell | Hardest part |
|---|---|---|
| Flutter app | `pubspec.yaml` | Version numbers, signing, two stores, old versions still in use |
| Game | A game engine or canvas loop, saves, touch controls | Feel, phones, and saves that must survive an update |
| Production web app or backend | Real users, accounts or money | Order, secrets, rollback |

A repo can be two kinds (an app and its backend). Use both, and ship the backend first. If the project has its own rules in
CLAUDE.md, they win over this skill.

## 2. Build and show it

- Run it locally and give the user the link. A working preview comes before any talk of deploying.
- If it will be used on a phone, show it at phone size too.
- Say if the local copy talks to live data. Test with throwaway records, and never against real payments.

## 3. Test

Run the project's own checks (analyze, tests, build), then use the changed feature the way a user would, including one thing
going wrong. Check for the same bug in similar places. Report failures as they are, and separate new ones from old ones.

## 4. Get the go-ahead

The steps the user names are approved, and only those. "Commit and push" isn't "deploy"; "deploy the backend" isn't "publish
to the store". Where pushing to the main branch deploys by itself, say so before pushing. Ask once, in one line, listing what
will change and what users will notice.

## 5. Ship in this order

1. **Settings and secrets** the new version needs, on the host. The user types secret values in themselves.
2. **Database**, adding before removing, so the version now running keeps working.
3. **Backend**, tried on a spare port or preview first, keeping the old version ready to swap back.
4. **Website or web build.**
5. **App stores**, last because they are slow and can't be taken back.

Commit first, so what is live always matches a commit. Never force-push, and never commit keys, `.env` files or signing files.

## 6. Check the live thing

Open the real address in a fresh session, use the changed feature, and look at the logs. "The deploy finished" isn't "it
works". If users might see an old copy, check caching. If it's broken, roll back first and work out why after.

## 7. Report

```
**Live now:** <what people can do that they couldn't before>, <where>
**Checked:** <what was tried on the live version>
**Waiting on you:** <store upload, dashboard click, or "nothing">
**Not live yet:** <item and why, or "nothing">
**Undo:** <how to go back>
```

Keep the steps left for the user numbered and exact: which page, which button, which file.

---

# Variation: Flutter app

**Show it.** The quickest preview is `flutter build web --release`, served from `build/web`. For camera, push, maps or
payments, use a real phone, since the web build can't prove those.

**Test.** `flutter analyze`, `flutter test`, and the backend's tests. Check light and dark theme, a small phone, and the
screens behind login.

**Backend first, and keep old API replies working.** People stay on old app versions for weeks, so never remove or rename what
the store version uses.

**Version** (`version: 1.2.3+45` in `pubspec.yaml`), decided before building:
- The name must be above the highest one approved on the App Store. Apple closes a version to new builds once it is approved.
- The number after `+` must be above every code Play has seen, drafts included.
- Use the same version for both stores.

**Android**
1. Check the target API level Play currently requires.
2. `flutter build appbundle --release`
3. Compare the signing fingerprint with the upload key in Play Console, App integrity, *before* uploading:
   `keytool -printcert -jarfile build/app/outputs/bundle/release/app-release.aab`
4. The user uploads the `.aab` and rolls it out.

**iOS** (no Mac needed if a cloud service such as Codemagic builds it)
1. Push, then start the build.
2. If signing fails, check in this order: the profile is for the exact bundle ID, it uses the current certificate, and the
   App ID has the capabilities the app asks for (push, associated domains).
3. If only the upload fails, it is usually the version number.
4. TestFlight first, then the user submits it for review.

**Web version.** Upload to a new folder, swap it in, keep the previous one. `index.html`, `main.dart.js` and the bootstrap
file must not be cached, or users keep the old app.

**Check.** The store page can show the new version hours before every phone gets it. Confirm on a real phone from the store.
Signing keys live outside the repo. Losing the Android upload key means a slow reset, so confirm it is backed up.

---

# Variation: game

**Show it.** Run it and give the link. Tell the user to hard refresh after changes, because games cache heavily. For a phone
on the same wifi, serve on the network address.

**Test.** Tests rarely catch what is wrong with a game, so play it:
- One full session from the menu to the end screen and back. Freezes hide at the end, results and restart.
- Phone size, both ways up, with touch controls: nothing under the notch, no page scroll while playing.
- Sound starts after the first tap, and mute works.
- An **old save** loads in the new version. Losing progress is the worst bug here.
- It stays smooth after ten minutes, not just at the start.
- Online play: two windows, one leaving mid-match, and a slow first connection.
- No console errors.

**Ship.**
- An online server goes up **before** the game that talks to it, and must allow the game's address.
- Free hosting often sleeps, so the first online match can be slow to start. The game should say it is connecting.
- **itch.io**: a zip with `index.html` at the top, relative paths, and under 1,000 files. Play the unzipped copy first.

**Check.** Play the public link on a computer and a phone, in a private window. Then write a short "what's new" with the
change players will notice first.

---

# Variation: production web app or backend

**Show it.** Know which database the local copy uses: if it points at live data, say so and only read. Work on a branch.

**Test.**
- The project's tests, type check and build, compared with how they were before.
- The change as a visitor, a normal user and a paying user.
- Payments only in test mode. Check that a failed or repeated payment does the right thing.
- Every new endpoint refuses someone who isn't signed in, and a user can't read another user's data.
- No keys in the code or in the built browser files. In Vite, anything starting `VITE_`, or placed in `define`, is public.

**Ship.** Open a pull request, let CI pass, then merge. Which branch deploys, and where, differs per project, so check:

| Host | How it goes live | Go back |
|---|---|---|
| Render | Push to the connected branch | Redeploy the previous deploy from the dashboard |
| Vercel | Merge to the production branch; PRs get a preview link | Promote the previous deployment |
| Own server | The swap below | Swap the folders back |
| Supabase functions | One at a time; keep each one's current JWT setting | Redeploy the older code |

**Own server swap**, so a bad build never takes the site down:
1. Compare the server's files with the last commit first. Someone may have fixed something straight on the server.
2. Send the committed code (`git archive`) to a new folder next to the live one. Copy in the server's own `.env`.
3. Install production packages, and start it on a **spare port**. Check that it answers and the log is clean.
4. Rename live to `.prev` and new to live, restart, and check again.
5. Keep `.prev` until the next release.

**Database.** Add new columns first, ship the code, and remove old ones in a later release. Rehearse inside a transaction that
rolls back. Back up before anything that deletes.

**Webhooks.** Payment providers call these with no login, so keep their signature check, and send a test event after deploying.

**Check.** Open the live site signed out and signed in, use the change, and watch the logs for a few minutes. If a payment
path changed, confirm that a test event arrived and was recorded once.
