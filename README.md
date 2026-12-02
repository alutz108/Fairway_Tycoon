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

Current release: **v84** (`fairway-v84`). Next release: `fairway-v85`.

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
