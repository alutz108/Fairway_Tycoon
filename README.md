# Fairways Tycoon

A SimGolf-style golf course builder and club management sim. Runs in the browser and installs as an app on phones and computers.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole game (plus app tags and service-worker registration) |
| `sw.js` | Service worker: offline play and updates. Bump `VERSION` every release |
| `manifest.webmanifest` | App name, colors and icons for installing |
| `icons/` | App icons (192, 512, maskable 512, Apple 180, favicon 32) |
| `vendor/three.min.js` | three.js r128, served locally (falls back to cdnjs) |
| `vendor/three-LICENSE.txt` | three.js MIT license |
| `VISUAL_STANDARD.md` | The art and UI rulebook every new feature follows |

Current release: **v81** (`fairway-v81`). Next release: `fairway-v82`.

## Install as an app

- **iPhone (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** menu → Install app (or the in-game Install button).
- **Desktop (Chrome/Edge):** the install icon in the address bar, or the in-game Install button.

## Publishing an update

1. Upload the new `index.html`.
2. Bump `VERSION` in `sw.js` and upload it.
3. Open the game once; it reloads itself onto the new version.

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
