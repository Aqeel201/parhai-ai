<p align="center">
  <img src="docs/parhai-ai-feature-graphic.png" alt="Parhai AI" width="720">
</p>

# Parhai AI — Har sawal, asaan jawab

**Parhai AI** is an AI study helper for students **aged 18+ in Pakistan** preparing for **MDCAT, ECAT, NUST NET, NTS**, university **BS** courses and **CSS / PPSC**. Snap or type a question and get a clear, step-by-step explanation in **English, Urdu or Roman Urdu**, then practise with MCQs, mock tests and flashcards and track your streak with friends in a study group.

> **Status: v0.5.0 — exam-honesty filter, account deletion, crash safety, Play Store prep (AAB).** v0.4.0 added account sync + real study groups. Your progress backs up to your account and restores on a new phone; create or join study groups with a 6-letter code and compete on weekly XP. **AI answers are LIVE.** Type or snap a question and get a real step-by-step answer from **Cloudflare Workers AI** (Gemma 4 vision model, Mistral Small backup) through our free Cloudflare Worker API: `https://parhai-ai-api.parhai-ai.workers.dev`. Answers are labelled **"AI answer – check it yourself"**. 5 free questions a day (resets at midnight PKT). Offline, the app still works with its saved content: **164 original MCQs**, **7 flashcard decks** with spaced repetition and **24 worked examples** (shown as clearly-labelled samples). No payments are live.

**Download APK (always the newest):** [ParhaiAI.apk](https://github.com/Aqeel201/parhai-ai/releases/latest/download/ParhaiAI.apk) · all builds on [Releases](https://github.com/Aqeel201/parhai-ai/releases) (Android 7+).

---

## Screenshots

Screens rendered from the app itself (web build of the same React Native code, mock data).

| Splash | Onboarding 1 | Onboarding 2 | Onboarding 3 |
|---|---|---|---|
| <img src="docs/screenshots/app/01-splash.png" width="180"> | <img src="docs/screenshots/app/02a-onboarding.png" width="180"> | <img src="docs/screenshots/app/02b-onboarding.png" width="180"> | <img src="docs/screenshots/app/02c-onboarding.png" width="180"> |

| Sign up (18+) | Setup | Home | Scan & crop |
|---|---|---|---|
| <img src="docs/screenshots/app/03-signin.png" width="180"> | <img src="docs/screenshots/app/04-setup.png" width="180"> | <img src="docs/screenshots/app/05-home.png" width="180"> | <img src="docs/screenshots/app/06-camera.png" width="180"> |

| AI answer | Chat follow-up | Practice quiz | Flashcards |
|---|---|---|---|
| <img src="docs/screenshots/app/07-answer.png" width="180"> | <img src="docs/screenshots/app/08-chat.png" width="180"> | <img src="docs/screenshots/app/09-quiz.png" width="180"> | <img src="docs/screenshots/app/10-flashcards.png" width="180"> |

| Progress | Paywall (UI only) | Profile | Practice hub |
|---|---|---|---|
| <img src="docs/screenshots/app/11-progress.png" width="180"> | <img src="docs/screenshots/app/12-paywall.png" width="180"> | <img src="docs/screenshots/app/13-profile.png" width="180"> | <img src="docs/screenshots/app/x-practice.png" width="180"> |

### New in v0.2.0

| Answer (closest example) | Urdu steps (RTL) | Quiz + Urdu explanation | Quiz result |
|---|---|---|---|
| <img src="docs/screenshots/app/v0.2/02-answer-ph.png" width="180"> | <img src="docs/screenshots/app/v0.2/03-answer-urdu.png" width="180"> | <img src="docs/screenshots/app/v0.2/05-quiz-explain.png" width="180"> | <img src="docs/screenshots/app/v0.2/06-quiz-result.png" width="180"> |

| Spaced-repetition cards | Real progress | Practice (164 MCQs) | About |
|---|---|---|---|
| <img src="docs/screenshots/app/v0.2/07-flash-back.png" width="180"> | <img src="docs/screenshots/app/v0.2/09-progress.png" width="180"> | <img src="docs/screenshots/app/v0.2/10-practice.png" width="180"> | <img src="docs/screenshots/app/v0.2/12-about.png" width="180"> |

Original design files: [`docs/screenshots/design/`](docs/screenshots/design).

---

## Feature checklist

### Done in v0.1.0
- [x] Splash, 3-page swipeable onboarding (Skip / Next / Get started)
- [x] Create account & sign in — email + password, **date of birth + "I confirm I am 18 or older"**, under-18 sign-ups blocked (app and server)
- [x] Setup: level (Entry test / BS / Competitive), exam or course, subjects, explanation style (English / اردو / Roman Urdu / Mix)
- [x] Home: greeting, streak, type a question, scan, gallery, free-questions meter, subjects, recent questions
- [x] Scan & crop: live camera (expo-camera), gallery picker, draggable crop frame, Whole page / One question / Diagram modes, torch; sample page fallback
- [x] AI answer: numbered steps, final answer, "check it yourself", **EN / اردو toggle**, bookmark, **read aloud** (expo-speech), explain simpler, practise similar, follow-up box
- [x] Chat follow-up: AI-data notice, quick chips (hint / example / quiz me), "your turn" exercise, Urdu replies (Noto Nastaliq Urdu)
- [x] Practice hub: daily mock test, MDCAT/ECAT quizzes, flashcard decks
- [x] Practice quiz: timer, XP, instant right/wrong feedback with explanations, flag, results screen
- [x] Flashcards: 3D flip, Again / Hard / Good / Easy rating, mastered count, deck complete screen
- [x] Progress: streak week, stats, minutes chart (week/month), topic mastery, study group leaderboard + invite
- [x] Paywall UI (Rs 299/mo, Rs 2,499/yr) — **no billing**, preview unlock only
- [x] Profile & settings: exam, explanation style, hints toggle, daily reminder, study group, privacy page, sign out
- [x] Free questions counter (5/day design; preview starts at 3 left)
- [x] Offline mock layer (`app/src/data/mock.ts`) + API client with automatic fallback
- [x] Backend: auth (JWT), subjects, ask (text or photo), quiz, flashcards, progress; provider switch **mock / Gemini / Groq / Cloudflare**; personal-data stripping before AI calls
- [x] Server tests (vitest + supertest), app typecheck, GitHub Actions CI and signed release APK workflow

### Done in v0.2.0
- [x] **Local persistence (AsyncStorage):** sign-up/profile, setup choices, question history (100), saved answers, streak, XP, quiz scores, per-subject accuracy, flashcard progress
- [x] **Daily free-question counter:** 5 per day, resets at **midnight Pakistan time (PKT)**, paywall explains the limit; quizzes and flashcards stay free
- [x] **Progress screen reads real data:** streak week, questions, quiz accuracy, study time, minutes chart (week / last 7 weeks), subject accuracy, recent quizzes, empty state
- [x] **Content bank (original, not past papers):** 164 MCQs — Biology 32, Chemistry 32, Physics 30, Maths 26, English 23, Logical reasoning 21 — each with English + Urdu explanation
- [x] Quizzes: daily mock (same 20 all day, MDCAT/ECAT blueprint), MDCAT full mock, ECAT full mock, 15-question subject practice; options shuffled; best score shown
- [x] **Flashcards with spaced repetition** (SM-2 style Again / Hard / Good / Easy, real intervals, due cards first, "Again" repeats in-session) — 7 decks, 53 cards
- [x] **Offline answer/chat demo:** 24 worked solutions (EN + Urdu), closest match by keywords, clearly labelled as an example
- [x] **Real crop on scan** (expo-image-manipulator): only the framed area is sent; "Whole page" mode keeps the full photo; gallery pick works; photo shrunk to ≤1280 px
- [x] Permissions: camera only — `SYSTEM_ALERT_WINDOW`, storage and media permissions blocked (checked in CI on the built APK)
- [x] Polish: haptics, empty states, pull-to-refresh (Home, Practice, Progress, History), light-only theme with Android force-dark disabled, Urdu right-to-left steps, About screen (version + website)
- [x] App unit tests (vitest): counter reset at PKT midnight, streaks, SRS, quiz scoring, content checks, crop maths, answer matching

### Done in v0.3.0
- [x] **Live AI answers** from a Cloudflare Worker (`server-worker/`) using **Workers AI** free tier (10,000 Neurons/day, no card): text **and photo** questions, model `@cf/google/gemma-4-26b-a4b-it` with `@cf/mistralai/mistral-small-3.1-24b-instruct` as backup
- [x] Tutor prompt: step by step, Pakistani syllabus (MDCAT / ECAT / NET / BS / CSS), English + Urdu steps, final answer last with a self-check, refuses unsafe requests and cheating during a live exam
- [x] Names, phones, emails and CNIC numbers stripped before the AI call; Cloudflare does not keep prompts or train on them
- [x] Server quota: **5 free questions/day per account** (per device when signed out), 6/minute rate limit, a global daily cap that keeps us inside the free tier; on any AI error the server answers with the offline sample (and does not count it)
- [x] Accounts on Cloudflare **D1** (PBKDF2 password hashes, HS256 JWT, 18+ check)
- [x] App labels live answers **"AI answer – check it yourself"**; offline / busy answers are labelled as saved samples
- [x] Worker tests (vitest, 16) in CI next to app (40) and server (26) tests

### Done in v0.4.0
- [x] **Account sync:** progress, streak, XP, quiz scores, bookmarks, question history, flashcard (SRS) state and setup choices back up to Cloudflare D1 when signed in; **last write wins per item**, changes made offline wait in a queue on the phone and upload when online; logging in on a new phone restores everything
- [x] **Move from v0.2 (offline only):** if sign-in says "no account", one tap on **"Create account with my saved details"** creates the account (saved name + date of birth) and uploads the phone's data
- [x] **Real study groups:** create a group (6-character invite code), join by code, **weekly XP leaderboard** (Mon–Sun, PKT), leave group; max 30 members, up to 5 groups each; members only see first name + last initial and XP
- [x] **Fair quota:** answers the AI refuses (unsafe / blocked) do **not** use one of the 5 free daily questions; the app shows the count left **from the server**
- [x] **Answer feedback:** 👍 / 👎 and "Report wrong answer" (final answer wrong / steps wrong), stored without account, email or IP; text is redacted
- [x] **Change password** in Profile (signed in)
- [x] Tests: worker 32, app 55, server 26 (all in CI)

### Done in v0.5.0
- [x] **Live-exam cheating filter** on the server (English, Roman Urdu, Urdu script: "paper chal raha", "exam going on", "invigilator is coming", "jaldi batao paper", "امتحان جاری"…): refuses kindly **without calling the AI and without using a free question**; stricter exam-honesty rule in the system prompt. Live-tested: 5/5 cheating prompts blocked, 5/5 normal questions answered
- [x] **Delete account** in the app (Profile → Delete account: password + type DELETE) deletes the account and all D1 data (sync data, weekly XP, group memberships, usage) and wipes the phone; same from the web at https://aqeel201.github.io/parhai-ai-website/delete-account/ (email + password) — required by Google Play. API: `POST /api/account/delete`
- [x] **Crash safety:** friendly crash screen (Try again / Go to Home) via expo-router `ErrorBoundary` + an app-wide error boundary; network timeouts and no-internet errors shown as clear messages; **Try again** button on a failed answer and **Retry** on offline/busy sample answers
- [x] **Play Store prep (nothing submitted):** signed **AAB** built by CI next to the APK; draft Data safety, IARC content rating, target audience 18+, store listing and 8 phone screenshots (1080×2400) in [`docs/play-store/`](docs/play-store/)
- [x] Tests: worker 76, app 65, server 27 (all in CI)

### To do (roadmap)
- [ ] **Forgot password by email** (needs a mail service; not possible on the free setup yet; users can change their password when signed in)
- [ ] Real Google sign-in (button currently signs in with email flow)
- [ ] Voice questions (mic button shows "coming soon")
- [ ] Group admin tools (remove a member, rename group)
- [ ] Google Play Billing for Pro; web checkout (JazzCash / Easypaisa) later
- [ ] Push reminders (daily study reminder)
- [ ] Play developer account + closed test (owner action; listing drafts ready in `docs/play-store/`)

---

## Tech stack

| Part | Tech |
|---|---|
| Mobile app | Expo SDK 58, React Native 0.88, TypeScript, **expo-router** (file-based navigation, custom bottom tab bar) |
| UI | Design tokens from the Parhai AI design pack, `expo-linear-gradient`, `react-native-svg` icons, **Inter** + **Noto Nastaliq Urdu** (`@expo-google-fonts`) |
| Device | `expo-camera`, `expo-image-picker`, `expo-image-manipulator` (crop), `expo-haptics`, `expo-speech`, AsyncStorage |
| Backend | **Cloudflare Worker** (plain fetch handler, D1, Workers AI binding) — live; Node 20+, Express 5, JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit`; JSON-file store by default, MongoDB optional |
| AI | Provider interface: `mock` (default), **Google Gemini** free tier (`gemini-2.5-flash-lite`, text + image), **Groq** (Llama 3.3 / Llama 4 Scout vision), **Cloudflare Workers AI** |
| Tests / CI | vitest (app logic) + vitest/supertest (server), `tsc --noEmit` (app), GitHub Actions (CI + APK build) |

```
parhai-ai/
├── app/                    Expo React Native app
│   ├── src/app/            screens (expo-router): index (splash), onboarding, signin, setup,
│   │   ├── (tabs)/         home, practice, capture(scan button), progress, profile
│   │   └── …               scan, answer, chat, quiz, flashcards, paywall, group, history, privacy
│   ├── src/components/     UI kit (T text, Icon, Card, Btn, Chip, TabBar…)
│   ├── src/data/mock.ts    offline demo data (answers matched from the bank)
│   ├── src/data/bank/      164 MCQs, 7 flashcard decks, 24 worked solutions (original content)
│   ├── src/logic/          pure logic: PKT days, free counter, streak, SRS, scoring, crop, matching
│   ├── test/               vitest unit tests
│   ├── src/api/client.ts   API client (server when EXPO_PUBLIC_API_URL is set, else mocks)
│   ├── plugins/            release signing config plugin
│   └── scripts/build-apk.sh
├── server-worker/          Cloudflare Worker API (live backend): src/app.js routes, src/ai.js Workers AI,
│                           src/store.js D1, src/crypto.js JWT + PBKDF2, schema.sql, wrangler.toml
├── server/                 Express API (self-host option; shares prompt, redaction and content with the worker)
│   ├── src/app.js          routes
│   ├── src/providers/      mock | gemini | groq | cloudflare
│   ├── src/redact.js       strips names / phones / emails / CNIC before AI calls
│   └── test/               vitest
└── .github/workflows/      ci.yml, android-apk.yml
```

---

## Run the app

```bash
cd app
npm install
npx expo start            # scan the QR code with Expo Go, or press a / w
```

- Without `EXPO_PUBLIC_API_URL` the app uses the **mock layer** and works offline.
- To use the backend: `EXPO_PUBLIC_API_URL=http://<your-pc-ip>:4000 npx expo start`
- Typecheck: `npm run typecheck`
- Unit tests: `npm test`
- Web preview build: `npm run export:web`

### Build an APK

```bash
cd app
./scripts/build-apk.sh    # needs JDK 17 + Android SDK
```

Release signing reads Gradle properties `PARHAI_STORE_FILE`, `PARHAI_STORE_PASSWORD`, `PARHAI_KEY_ALIAS`, `PARHAI_KEY_PASSWORD` (put them in `~/.gradle/gradle.properties`). Without them the APK is signed with the debug key. In GitHub Actions the **Android APK** workflow reads the repository secrets `PARHAI_KEYSTORE_B64`, `PARHAI_STORE_PASSWORD`, `PARHAI_KEY_ALIAS`, `PARHAI_KEY_PASSWORD`. The keystore itself is never committed. The script also runs `bundleRelease`, so `dist/ParhaiAI-v<version>.aab` (Play upload bundle, same upload key) is attached to each release next to the APK.

## Live backend: Cloudflare Worker (`server-worker/`)

Free Cloudflare account, no card. Workers free plan (100,000 requests/day) + Workers AI free allocation (10,000 Neurons/day; one answer is roughly 20–50 Neurons) + D1 free tier.

```bash
cd server-worker
npm install
npm test                                  # 16 tests, no Cloudflare needed
export CLOUDFLARE_API_TOKEN=...           # token with Workers Scripts/AI/D1 edit
npx wrangler d1 create parhai-ai-db       # once; put the id in wrangler.toml
npm run db:init                           # creates tables (schema.sql)
npx wrangler secret put JWT_SECRET        # once
npx wrangler deploy                       # -> https://parhai-ai-api.parhai-ai.workers.dev
```

Settings in `wrangler.toml` `[vars]`: `AI_MODEL`, `DAILY_FREE` (5), `GLOBAL_DAILY_CAP` (200 AI answers/day across all users, keeps us in the free Neurons), `PER_MINUTE` (6). Same endpoints as the Express server below. The APK workflow builds the app with `EXPO_PUBLIC_API_URL` set to this URL (override with the repo variable `PARHAI_API_URL`).

## Run the server (Express, self-host option)

```bash
cd server
npm install
cp .env.example .env      # optional
npm start                 # http://localhost:4000/api/health
npm test
```

### v0.5.0 endpoint
| Method | Path | What |
|---|---|---|
| POST | `/api/account/delete` | `{ password, confirm: "DELETE" }` with Bearer token (app), or `{ email, password, confirm: "DELETE" }` (website). Deletes the user and all their data. |

`POST /api/ask` now returns `{ refused: true, blocked: "live-exam" }` with a kind EN + Urdu refusal for live-exam cheating, without an AI call and without using quota.

### v0.4.0 endpoints (Cloudflare Worker)
| Method | Path | What |
|---|---|---|
| GET | `/api/usage` | free questions left today (per account, or per device when signed out) |
| POST | `/api/auth/password` | change password `{ currentPassword, newPassword }` (signed in) |
| GET / POST | `/api/sync` | pull all synced items / push `{ items: [{ k, v, updatedAt }] }` (keys: stats, saved, history, prefs; last write wins) |
| GET / POST | `/api/groups` | my groups with weekly leaderboards / create `{ name }` |
| POST | `/api/groups/join` | join `{ code }` |
| GET | `/api/groups/:id` | one group |
| POST | `/api/groups/:id/leave` | leave (last member out deletes the group) |
| POST | `/api/feedback` | `{ answerId, kind: up\|down\|report, reason? }` (no personal data stored) |

Login now returns `code: "no_account"` or `code: "wrong_password"` with the 401, so the app can offer the v0.2 migration.

### Endpoints

| Method | Path | Notes |
|---|---|---|
| GET | `/api/health` | provider + store in use |
| POST | `/api/auth/signup` | `{ email, password, dob: "YYYY-MM-DD", confirm18: true, name? }` → `{ token, user }`; under 18 → 403 |
| POST | `/api/auth/login` | `{ email, password }` → `{ token, user }` |
| GET | `/api/me` | Bearer token |
| GET | `/api/subjects` | subject list |
| POST | `/api/ask` | `{ text?, imageBase64?, mimeType?, lang? }` → `{ answer }` (steps, answer, Urdu steps) |
| GET | `/api/quiz/:topic` | `mdcat-biology`, `mdcat-chemistry`, `ecat-physics` (the app now uses its own offline bank) |
| GET | `/api/flashcards/:deck` | `hybridisation`, `cell-biology` (the app now uses its own offline decks) |
| GET | `/api/progress` | demo progress + study group |

### Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4000` | API port |
| `JWT_SECRET` | random per start | sign session tokens (set it in production) |
| `AI_PROVIDER` | `mock` | `mock` \| `gemini` \| `groq` \| `cloudflare` |
| `AI_FALLBACK_TO_MOCK` | `true` | answer with a sample if the AI call fails |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | – , `gemini-2.5-flash-lite` | Google AI Studio key (free tier) |
| `GROQ_API_KEY`, `GROQ_MODEL`, `GROQ_VISION_MODEL` | – | Groq free tier |
| `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_MODEL` | – | Workers AI |
| `MONGODB_URI`, `MONGODB_DB` | – , `parhai_ai` | use MongoDB instead of the JSON file |
| `STORE`, `DATA_FILE` | file, `./data/users.json` | `STORE=memory` for a throwaway store |
| `EXPO_PUBLIC_API_URL` (app) | – | backend URL; empty = offline mock mode |

No secrets are committed — only `.env.example`.

---

## 18+ and AI privacy notes

- **AI provider:** Cloudflare Workers AI. Cloudflare's [data usage page](https://developers.cloudflare.com/workers-ai/platform/data-usage/) says it does not retain inputs/outputs after the request and does not train models on them. Gemma 4 runs under the Gemma terms; Mistral Small under Apache 2.0.
- **18+ only.** Parhai AI uses free AI tiers whose terms do not allow services directed at, or likely to be used by, people under 18. Sign-up asks for **date of birth** and an explicit **"I confirm I am 18 or older"**; the server rejects anyone under 18 (HTTP 403). The Play listing should target 18+ with minor access restricted.
- **What is sent to the AI:** only the question text or the photo of the question. Before any provider call the server **removes names, phone numbers, emails and CNIC numbers** (`server/src/redact.js`).
- **Free tier notice (other providers):** if the self-hosted server is switched to the Gemini API free tier, Google may use prompts to improve its products and humans may review them. Students are asked not to share personal details either way.
- **Study groups** share only first name, XP and streak — never questions or chats.
- **AI can be wrong.** Answers show a "check it yourself" line; students should verify important answers with their books or teachers.
- **On the phone:** history, scores, streak and flashcard progress are stored only on the device (AsyncStorage); "Clear history" and "Reset study progress" remove them.
- **Payments:** none in this preview. Pro will use Google Play Billing.

---

## Roadmap

1. ~~**v0.2** — local persistence, MCQ bank, spaced repetition, real crop, daily counter.~~ ✅
2. ~~**v0.3** — live AI answers on Cloudflare Workers AI, server quota.~~ ✅
3. ~~**v0.4** — history sync across phones, study groups with invite codes, answer feedback, change password.~~ ✅
4. ~~**v0.5** — exam-honesty filter, account deletion, crash safety, Play Store prep (AAB).~~ ✅
5. **v0.6** — voice questions, push reminders, Google sign-in.
6. **v1.0** — Play Store launch in Pakistan (18+), Play Billing for Pro (Rs 299/mo, Rs 2,499/yr, fair use).

---

© 2026 Aqeel Ahmed (Aqeel Ahmed Studios, Skardu). All rights reserved.
