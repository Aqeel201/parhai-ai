<p align="center">
  <img src="docs/parhai-ai-feature-graphic.png" alt="Parhai AI" width="720">
</p>

# Parhai AI — Har sawal, asaan jawab

**Parhai AI** is an AI study helper for students **aged 18+ in Pakistan** preparing for **MDCAT, ECAT, NUST NET, NTS**, university **BS** courses and **CSS / PPSC**. Snap or type a question and get a clear, step-by-step explanation in **English, Urdu or Roman Urdu**, then practise with MCQs, mock tests and flashcards and track your streak with friends in a study group.

> **Status: v0.2.0 — offline study app.** Everything is saved on the phone (profile, history, streak, quiz scores, flashcard progress). It ships with **164 original MCQs** (English + Urdu explanations), **7 flashcard decks** with spaced repetition and **24 worked examples** for the offline answer/chat demo. AI answers are still in offline demo mode (closest worked example) until a backend is deployed; no payments are live.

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

### To do (roadmap)
- [ ] Live AI answers: free Gemini key + deployed backend, then set `EXPO_PUBLIC_API_URL` (free hosts tried so far need a card)
- [ ] Real Google sign-in (button currently signs in with email flow)
- [ ] Voice questions (mic button shows "coming soon")
- [ ] Server-side quota per user and history sync across phones
- [ ] Study groups with invite codes (screen is a preview with sample members)
- [ ] Google Play Billing for Pro; web checkout (JazzCash / Easypaisa) later
- [ ] Push reminders (daily study reminder)
- [ ] Play Store listing (target audience 18+, restrict minor access)

---

## Tech stack

| Part | Tech |
|---|---|
| Mobile app | Expo SDK 58, React Native 0.88, TypeScript, **expo-router** (file-based navigation, custom bottom tab bar) |
| UI | Design tokens from the Parhai AI design pack, `expo-linear-gradient`, `react-native-svg` icons, **Inter** + **Noto Nastaliq Urdu** (`@expo-google-fonts`) |
| Device | `expo-camera`, `expo-image-picker`, `expo-image-manipulator` (crop), `expo-haptics`, `expo-speech`, AsyncStorage |
| Backend | Node 20+, Express 5, JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit`; JSON-file store by default, MongoDB optional |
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
├── server/                 Express API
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

Release signing reads Gradle properties `PARHAI_STORE_FILE`, `PARHAI_STORE_PASSWORD`, `PARHAI_KEY_ALIAS`, `PARHAI_KEY_PASSWORD` (put them in `~/.gradle/gradle.properties`). Without them the APK is signed with the debug key. In GitHub Actions the **Android APK** workflow reads the repository secrets `PARHAI_KEYSTORE_B64`, `PARHAI_STORE_PASSWORD`, `PARHAI_KEY_ALIAS`, `PARHAI_KEY_PASSWORD`. The keystore itself is never committed.

## Run the server

```bash
cd server
npm install
cp .env.example .env      # optional
npm start                 # http://localhost:4000/api/health
npm test
```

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

- **18+ only.** Parhai AI uses free AI tiers whose terms do not allow services directed at, or likely to be used by, people under 18. Sign-up asks for **date of birth** and an explicit **"I confirm I am 18 or older"**; the server rejects anyone under 18 (HTTP 403). The Play listing should target 18+ with minor access restricted.
- **What is sent to the AI:** only the question text or the photo of the question. Before any provider call the server **removes names, phone numbers, emails and CNIC numbers** (`server/src/redact.js`).
- **Free tier notice:** on free tiers (e.g. Gemini API free tier) the provider may use prompts and answers to improve its products, and humans may review them. The chat screen shows this notice and asks students not to share personal details.
- **Study groups** share only first name, XP and streak — never questions or chats.
- **AI can be wrong.** Answers show a "check it yourself" line; students should verify important answers with their books or teachers.
- **On the phone:** history, scores, streak and flashcard progress are stored only on the device (AsyncStorage); "Clear history" and "Reset study progress" remove them.
- **Payments:** none in this preview. Pro will use Google Play Billing.

---

## Roadmap

1. ~~**v0.2** — local persistence, MCQ bank, spaced repetition, real crop, daily counter.~~ ✅
2. **v0.3** — free Gemini key + deployed API (live answers), server quota and history sync, study groups with invite codes.
3. **v0.4** — voice questions, push reminders, Google sign-in.
4. **v1.0** — Play Store launch in Pakistan (18+), Play Billing for Pro (Rs 299/mo, Rs 2,499/yr, fair use).

---

© 2026 Aqeel Ahmed (Aqeel Ahmed Studios, Skardu). All rights reserved.
