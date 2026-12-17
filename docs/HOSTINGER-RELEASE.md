# JEEnie independent release

## What is included
The website uses the existing Supabase project for accounts, progress, questions, payments and files. AI calls run server-side through Google's SDK with GEMINI_API_KEY, using the documented stable gemini-3.5-flash model. No hosting-platform AI gateway or preview session broker is used. Android keeps ai.jeenie.app and packages the same website assets.

## Website upload
1. Back up the current Hostinger public_html files.
2. Extract JEEnie-Hostinger-Web.zip directly into public_html, not a nested folder. Keep the hidden .htaccess file.
3. Keep HTTPS enabled. Do not change existing domain/DNS settings.
4. If your plan serves Node apps rather than Apache/LiteSpeed static sites, configure the same fallback: existing files first, all other requests to /index.html.
5. Open /login, /practice, /tests, /auth/callback and /reset-password directly; they must return the app rather than a server 404.

## Existing Supabase settings
Retain this project; do not recreate or reset it.
Set Authentication → URL Configuration → Site URL to https://www.jeenie.website.
Allow these exact redirect URLs (preserve other valid app URLs until verified):
- https://www.jeenie.website/auth/callback
- https://www.jeenie.website/reset-password
- https://jeenie.website/auth/callback
- https://jeenie.website/reset-password
Check Google OAuth configuration retains Supabase's existing provider callback. Do not replace it with the website callback. If using native browser sign-in, verify return-to-app separately on a real phone.

## Server release
The 10 changed functions were successfully deployed to the connected Supabase project. The source archive also supports a later independent deployment:
- bun install
- bunx supabase login
- bunx supabase link --project-ref ngduavjaiqyiqjzelfpl
- bunx supabase functions deploy jeenie
- Repeat for voice-to-text, text-to-speech, generate-study-plan, extract-pdf-questions, hf-aligned-importer, repair-question-latex, create-batch-order, sync-batch-payment and calculate-topic-mastery as needed.
GEMINI_API_KEY must remain a server secret. Never ship it in the web ZIP. Preserve Razorpay/VAPID secrets. Google quotas and billing apply; do not advertise guaranteed free or unlimited AI. The repair-question-latex maintenance endpoint now requires a private REPAIR_SETUP_TOKEN server secret; it stays disabled without it rather than shipping the old public setup token. This does not affect student study flows.

## Review hardening
QA seed/reset functions and text-repair maintenance helpers are excluded from the independent source. Their deployed fixed-token authorization is revoked; they now fail closed without private QA_SETUP_TOKEN (and QA_SEED_PASSWORD for seeding). Deployment does not invoke them or change existing account passwords. Previously exposed QA passwords should be changed privately by their owners before public release; this remains an owner action, not an automatic migration reset.

Dataset importing requires a verified administrator. Background continuations are signed server-side and bound to the original running job and parameters. The three remaining Google consumers now use the website origin allowlist. Same-origin camera access remains permitted for group-test QR scanning.

## Android
Build the clean source using bun run build, then bunx cap sync android. Compile/sign the AAB with your own Android tools and existing signing key. This migration does not generate a signed Play Store upload or test native OAuth/billing. Never change the app ID.

## Verification before replacing the old deployment
Sign in as a real student. Check a practice answer and save, full mock submission/results, planner launch, AI text/image doubt, voice transcription, payment flow and push subscription. Check on both www and apex (or redirect apex to www using Hostinger). Device-local progress and existing sessions do not move automatically between website origins; students may need to sign in again. Re-subscribe push on the new origin.

The local checks cover regression tests, unsigned login, direct-Google payload/stream contract, and production build. Production Hostinger upload, real Google-key inference, existing Auth redirect settings, native device behavior and a payment were not verified here. Do not cancel the old deployment until the new site's smoke checks pass.
