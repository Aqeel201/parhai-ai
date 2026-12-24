# Parhai AI – Google Play prep pack (v0.5.0)

Prepared 2026-12-25. **Nothing has been submitted.** No Play developer account exists yet (it costs a one-time US$25 and needs Aqeel's own identity check). Everything here is a draft for Aqeel to copy into Play Console when he is ready.

| File | What it is |
|---|---|
| `README.md` (this file) | Checklist + all form answers |
| `store-listing.md` | Title, short + full description, screenshot captions, category, contact |
| `full-description.txt` | The full description as plain text, ready to paste (2,462 / 4,000) |
| `data-safety.md` | Data safety form answers, question by question |
| `content-rating-iarc.md` | IARC content rating questionnaire answers |
| `target-audience.md` | Target audience (18+) and other App content answers |
| `screenshots/01…08-*.png` | 8 phone screenshots, 1080 × 2400, from the real web build of v0.5.0 |

Upload file for Play: **`ParhaiAI-v0.5.0.aab`** on the GitHub release v0.5.0 (signed with the Parhai AI upload key, alias `parhai-ai`). Use Play App Signing (Google holds the app signing key; our key stays the upload key).

## Checklist before the first upload (all need Aqeel)

1. Create the Play developer account (personal, US$25, ID verification). New personal accounts must run a **closed test with at least 12 testers for 14 days** before production access (Google rule for personal accounts created after Nov 2023; check the current number in Play Console).
2. Create app "Parhai AI", default language English (United Kingdom or United States), App, Free.
3. App content: privacy policy URL, App access, Ads (No), Content rating, Target audience, Data safety, Government app (No), Financial features (None), Health (No) — answers below / in the other files.
4. Account deletion URL: https://aqeel201.github.io/parhai-ai-website/delete-account/
5. Countries: Pakistan only.
6. Upload the AAB to the closed testing track first.
7. App access: give Google a reviewer login (create a test account in the app, 18+ DOB), because AI answers, sync and groups need sign-in.

## Key URLs

- Privacy policy: https://aqeel201.github.io/parhai-ai-website/privacy/
- Account deletion: https://aqeel201.github.io/parhai-ai-website/delete-account/
- Terms: https://aqeel201.github.io/parhai-ai-website/terms/
- Website: https://aqeel201.github.io/parhai-ai-website/
- Contact email: aqeelah633@gmail.com

## Generative AI policy notes

- Every live answer is labelled "AI answer – check it yourself".
- In-app reporting of a wrong/offensive AI answer exists (👍 / 👎 / Report on each live answer), as Play's AI-generated content policy expects.
- The server refuses unsafe requests and live-exam cheating (deterministic filter + system prompt), without using a free question.
