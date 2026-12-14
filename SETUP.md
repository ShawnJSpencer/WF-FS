# WF-FS · Wolz Family Food Storage — setup

The app lives at **https://shawnjspencer.github.io/WF-FS/**

It works the moment it's on GitHub Pages (on one device). Steps 2–5 turn on syncing between phones, the alerts and the weekly email — the same setup as SF-FS, just with its own Firebase project so the Wolz storage stays separate from ours. Everything is on free plans.

---

## 1. GitHub Pages
1. Repo **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)` → Save.
2. After a minute, open the link on the iPhone in **Safari → Share → Add to Home Screen**.

## 2. Make the shared database (Firebase, free)
1. https://console.firebase.google.com → **Add project** → name `wf-fs` (Analytics off).
2. **Build → Firestore Database → Create database** → *Production mode* → location `us-central` (any).
3. **Build → Authentication → Get started → Email/Password → Enable**.
4. **Project settings (gear) → Your apps → `</>` Web** → nickname `WF-FS` → Register.
   Copy the `firebaseConfig` block it shows into `config.js` (replace `firebase: null`).
5. Leave `emails` and `names` in `config.js` empty — this repo is public. Set the alert emails in the app
   under **settings → Alerts** instead (they're stored privately in Firebase).

## 3. Lock it to the Wolz family
1. Copy `firestore.rules`, and in the copy replace the two example emails with theirs (lowercase).
   Don't commit their emails back to this public repo.
2. Firebase → **Firestore → Rules** → paste it → **Publish**.
3. In the app: **settings → Sync → "first time? create login"** with an email + a password.
   The first sign-in uploads whatever is on that device. The second person then creates a login the same way on their phone.

## 4. Weekly list + expiry emails
The hourly job in `.github/workflows/alerts.yml` does this. It needs a few secrets in **this** repo:
**Settings → Secrets and variables → Actions → New repository secret**

| Secret | Where it comes from |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | Firebase (the `wf-fs` project) → Project settings → **Service accounts → Generate new private key** → paste the whole JSON file's contents |
| `SMTP_USER` | the Google account that sends the emails (can be the same one SF-FS uses) |
| `SMTP_PASS` | a Google **App Password** for that account |
| `SMTP_HOST` | only if the sending email *isn't* Google — the provider's SMTP server (port 465) |

Until `FIREBASE_SERVICE_ACCOUNT` is added the job just exits quietly.
Choose the day/time and both email addresses in the app under **settings → Alerts**.
To test: repo **Actions → "Food Storage alerts & weekly list" → Run workflow**.

## 5. iPhone / iPad / computer notifications
1. On any computer with Node: `npx web-push generate-vapid-keys` (or reuse the SF-FS pair).
2. Put the **public** key in `config.js` → `vapidPublicKey`, and add two more secrets: `VAPID_PUBLIC`, `VAPID_PRIVATE`.
3. On each device: open the app *from the Home Screen icon* → settings → **turn on alerts for this device** → Allow.
   (iPhone needs iOS 16.4+ and the app added to the Home Screen.)

---

### Starting list
The app opens with a starter list of common pantry, freezer, household and long-term items, all at **0** and with no dates,
so it's a checklist to count against. Delete anything they don't keep, add what's missing, and set each item's *keep on hand* number.
If she has a spreadsheet or a paper list, it can be turned into the starting list instead (see `tools/`).

### Good to know
* Styles and colors are saved per device; the food storage itself is shared.
* There's one secret style: hold a finger on the opening animation until it finishes.
* Works offline in the basement — changes sync when back on Wi-Fi.
* Barcode lookups use Open Food Facts / Open Products Facts / UPCitemdb (free).
