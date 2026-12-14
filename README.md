# DGC Victory Card Maker 2026
Static site (HTML/CSS/vanilla JS + Canvas). Open access, no login. Deploy on Netlify (publish dir `.`).

## What is built
Homepage, 4 member categories, dynamic forms, 5 canvas templates, photo upload/zoom/position, background colours,
text size/position/alignment, editable greeting (college name, logo, main heading are locked), 1200×1500 PNG export,
Supabase sign-up/login/logout with approval gating. **Not built yet:** admin dashboard UI (approve via SQL below), separate pages/, usage stats.

## Contact email
Set `CONTACT_EMAIL` near the end of `script.js`; the email card appears automatically.

## Notes
- Photos stay in the browser; nothing is uploaded.
- Card access is a convenience gate: since rendering is client-side, the PNG tool itself is not secret. Member data is protected by RLS.
- Logo (`assets/logo.png`) is the provided image; confirm authorisation for use. Memorial/flag art is drawn procedurally (no licensed assets).
