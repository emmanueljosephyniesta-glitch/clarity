# Clarity

Personal checklist app: a single static page (`index.html`) with Firebase sync.

- Hosting: Vercel (framework **Other**, no build step)
- Sync: Firebase Authentication (Google) + Firestore. See `SETUP.md`.
- Without Firebase config it still works, saving to this browser only.
- seed-data.js (if present) is applied on sign-in when its version is newer; delete it afterwards.
- Voice organizer is free: browser speech recognition + a rule-based parser (no AI, no account).
