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

## 5. Your data
Your tasks are stored under your own Firebase account (`users/<your id>/...`). Uploading new app files never changes them. `seed-data.js` is intentionally empty.
Use **Export backup** in the footer now and then to keep a copy.
