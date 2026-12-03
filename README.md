# time24

A Getting Things Done (GTD) app: capture everything into an Inbox, decide what each item is, and work from clear lists.

- **Web:** [time24.pro](https://time24.pro)
- **Android:** download the latest APK from [Releases](https://github.com/vchornyy12/time-app/releases/latest). It needs Android 8.0 or later and permission to install apps from unknown sources.

## What it does

- **Inbox** for quick capture, then processing into Next Actions, Waiting For, Calendar, Someday/Maybe, Notes or Trash.
- **Projects** with a single next step at a time.
- **Weekly Review** that walks through every list.
- **Google Calendar** sync for Calendar items and Waiting For follow-ups.
- **Assistant connector**, so Claude or ChatGPT can put items into your Inbox. You still decide what happens to each one.
- **Android app** with the Inbox, the lists, the Weekly Review, attachments, sharing from other apps, and optional reminders.

## Repository layout

| Path | What it is |
| --- | --- |
| `/` | Next.js web app (App Router, server actions) |
| `mobile/` | React Native / Expo Android app |
| `lib/` | Code shared by both apps: types, validation, text helpers |
| `supabase/` | Database migrations; every table uses row-level security |
| `docs/` | Design notes, audits and the Android release process |

The two apps have separate `package.json` files and share one Supabase backend.

## Development

### Web

```bash
npm install
# create .env.local with the variables listed in CLAUDE.md (Supabase and Google)
npm run dev                  # http://localhost:3000
npm run test:run             # unit tests
npm run test:e2e             # Playwright end-to-end tests
```

### Mobile

```bash
cd mobile
npm install
npx expo start
npx expo run:android
```

Mobile unit tests run from the repository root:

```bash
npx vitest run --config mobile/vitest.config.ts
```

## Releases

Android versions are tagged `android-vX.Y.Z`. Each [release](https://github.com/vchornyy12/time-app/releases) has notes and the signed APK. See [CHANGELOG.md](CHANGELOG.md) for the history and [docs/android-release-signing.md](docs/android-release-signing.md) for how a release is built and checked.

The web app deploys continuously from `main`.
