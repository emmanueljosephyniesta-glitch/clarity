# Clarity: Firebase setup (about 10 minutes, free)

## 1. Create the Firebase project
1. Go to https://console.firebase.google.com and sign in with Google.
2. **Add project** → name it `clarity` → Google Analytics can be off → **Create**.

## 2. Turn on Google sign-in
1. **Build → Authentication → Get started**.
2. **Sign-in method → Google → Enable** → pick a support email → **Save**.
3. **Settings → Authorized domains → Add domain** → add `clarity-pi-topaz.vercel.app` (your Vercel address, without https://).

## 3. Create the database
1. **Build → Firestore Database → Create database**.
2. Pick a location near you (e.g. `asia-southeast1` Singapore) and **Production mode** → **Create**.
3. Open the **Rules** tab, replace everything with the contents of `firestore.rules`, press **Publish**.

## 4. Get your config
1. **Project settings (gear icon) → General → Your apps → Web (</>)**.
2. Nickname `clarity` → **Register app** (skip Firebase Hosting).
3. Copy the `firebaseConfig` values.
4. In GitHub, open `firebase-config.js` → pencil icon → replace each `PASTE_…` value → **Commit changes**.

Vercel redeploys by itself. Open your site and tap **Continue with Google**.

## 5. Your existing tasks come across automatically
`seed-data.js` holds a copy of your lists, tasks and history from the claude.ai version (version 2, taken 2026-12-21: 9 lists, 38 tasks, 51 history entries).

- **New account:** the first sign-in copies everything in.
- **Account that already has an older copy:** the first sign-in after you upload this file makes your cloud data identical to the copy. It overwrites those lists, tasks and history and removes anything the copy doesn't have.
- After that it does nothing again until a higher version number is uploaded.

**Once you can see your tasks, delete `seed-data.js` from the repo.** It is a plain file on your website, so anyone who knows its address could open it.

Your data is stored under your own account only (`users/<your id>/…`). The Firebase config values are not secrets; sign-in plus the rules protect your data.
