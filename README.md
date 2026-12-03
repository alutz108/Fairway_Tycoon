# Fairways Tycoon

A SimGolf-style golf course builder and club management sim. Runs in the browser and installs as an app on phones and computers.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole game (plus app tags and service-worker registration) |
| `sw.js` | Service worker: offline play and updates. Bump `VERSION` every release |
| `manifest.webmanifest` | App name, colors and icons for installing |
| `icons/` | App icons made from the Fairways Tycoon logo (192, 512, maskable 512, Apple 180, favicon 32, plus a 1024 master for the App Store) |
| `vendor/three.min.js` | three.js r128, served locally (falls back to cdnjs) |
| `vendor/three-LICENSE.txt` | three.js MIT license |
| `VISUAL_STANDARD.md` | The art and UI rulebook every new feature follows |

Current release: **v106** (`fairway-v106`). Next release: `fairway-v107`.

## Install as an app

- **iPhone (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** menu → Install app (or the in-game Install button).
- **Desktop (Chrome/Edge):** the install icon in the address bar, or the in-game Install button.

## Publishing an update

1. Upload the new `index.html`.
2. Bump `VERSION` in `sw.js` and upload it.
3. Open the game once; it reloads itself onto the new version.

Icon links carry `?v=NN` so phones fetch new icons when the logo changes. On iPhone, a home screen icon only refreshes after removing the app from the home screen and adding it again.

## Cloud saves (Firebase)

The Firebase web config inside `index.html` is a public identifier, not a password. What protects saves is the Firestore rules. Use these:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /saves/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

Never put passwords, service-account keys or signing credentials in this repo.


## Online: friends, shared courses, challenges and inbox (v89–v90)

Friends, shared courses and leaderboards use the same Firebase project as cloud saves. They need the rules in `firestore.rules` (the same text is in `firestore-rules.txt`, which opens on a phone):

1. Open the Firebase console, pick the **fairway-tycoon** project.
2. Go to **Firestore Database → Rules**.
3. Replace everything with the contents of `firestore.rules` and tap **Publish**.

The rules keep cloud saves private, let players add friends by code, and only show a shared course to its owner, the owner's friends (Friends courses) or everyone (Public courses). Private courses are never uploaded. v90 adds `inbox` (notes from other players) and `challenges` (friend vs friend matches); re-publish the rules whenever this file changes.

## Phone notifications (v91)

The game asks a small Cloud Function to send a phone notification for each new inbox item. Set it up once, from a computer.

**Files:** the `firebase/` folder (Cloud Function, rules, Firebase settings). It does **not** need to be uploaded to GitHub Pages. No passwords or secret keys are in it; the function uses the Firebase project's own built-in access.

1. **Upgrade Firebase to pay-as-you-go:** Firebase console → fairway-tycoon → bottom-left **Upgrade** → **Blaze**. Then in Google Cloud Billing → **Budgets & alerts**, add a $1 budget with email alerts. Sending notifications to friends is far inside the free allowance.
2. **Get the Web Push key:** Firebase console → ⚙️ **Project settings** → **Cloud Messaging** → **Web Push certificates** → **Generate key pair**. Copy the long key. It's a public key and safe to share; paste it into the game (Friends & courses → Inbox → Phone notifications) or send it to Claude to build into the game.
3. **Deploy the function** (Windows or Mac, once):
   - Install Node.js 20 LTS from nodejs.org.
   - Open a terminal in the `firebase` folder and run:
     ```
     npm install -g firebase-tools
     firebase login
     cd functions && npm install && cd ..
     firebase deploy --only functions,firestore:rules
     ```
   - The last command also publishes `firestore.rules`, so you don't need to paste them by hand anymore.
4. **On each phone:** add the game to the Home Screen (iPhone: Share → Add to Home Screen; needs iOS 16.4 or newer), open it from there, sign in, then Friends & courses → Inbox → **Turn on** and allow notifications. Tap **Send a test** to check.
