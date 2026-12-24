# Data safety form – draft answers (app v0.5.0)

Based on the real app and server code (repo Aqeel201/parhai-ai, `app/` + `server-worker/`) and Google's form guidance: https://support.google.com/googleplay/android-developer/answer/10787469
No ads SDK, no analytics SDK, no crash-reporting SDK in the app. Permissions in the APK: CAMERA, INTERNET, VIBRATE, ACCESS_NETWORK_STATE (checked in CI).

## Overview questions
| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes** |
| Is all of the user data collected by your app encrypted in transit? | **Yes** (HTTPS only, Cloudflare) |
| Which ways can users request that their data is deleted? | **In the app** (Profile → Delete account) **and on the web**: https://aqeel201.github.io/parhai-ai-website/delete-account/ |

"Shared" = **No for every type.** Cloudflare (Workers, D1 database, Workers AI) processes data only on our behalf and on our instructions, which Play counts as a *service provider*, not sharing.

## Data types collected

| Category → type | Collected | Shared | Ephemeral? | Required / optional | Purposes |
|---|---|---|---|---|---|
| Personal info → **Name** | Yes | No | No | Optional (filled from the email if not given) | App functionality, Account management |
| Personal info → **Email address** | Yes | No | No | Required (for an account) | Account management, App functionality |
| Personal info → **Other info** (date of birth, 18+ confirmation) | Yes | No | No | Required | Account management, Fraud prevention/security/compliance (age gate) |
| Photos and videos → **Photos** (photo of a question) | Yes | No | **Yes** – processed in memory to answer, not stored | Optional (user can type instead) | App functionality |
| App activity → **Other user-generated content** (typed questions, answer history text, study group names, answer reports) | Yes | No | No (history is backed up to the account when signed in) | Optional | App functionality |
| App activity → **App interactions** (streak, XP, quiz scores, flashcard progress, saved answers, settings, daily question count) | Yes | No | No | Optional (only synced when signed in) | App functionality, Account management |

Not collected: location, phone number, contacts, financial info, health, messages, audio (microphone blocked), files, calendar, web history, device IDs, crash logs / diagnostics, installed apps.

## Notes / judgment calls (Hark's reading, Aqeel to confirm)
- **IP address:** the server uses a hashed IP only to apply the 5-per-day limit for signed-out users and a per-minute rate limit; it does not derive location from it. Google's form only asks about IP when it is used to infer location, so it is not declared as location. Mentioned in the privacy policy.
- **Answer feedback** (👍/👎/report) is stored with no account id, email or IP; question/answer snippets are redacted and cut short. Declared under Other user-generated content to be safe.
- **Read aloud** uses the phone's own text-to-speech; nothing leaves the device.
- **Photos ephemeral:** the Worker passes the image to Workers AI and does not save it; Cloudflare states Workers AI does not store prompts/outputs or train on them. So "processed ephemerally" = Yes.
- If Pro launches with Google Play Billing, add **Financial info → Purchase history** (Google handles the card).
