# NEXUS HUB

A mobile-first GitHub Pages launcher for JARVIS AI, MCU Tracker and Neon Rift. The hub is a separate website and does not modify the existing applications.

## 1. Publish on GitHub Pages

1. Create a new public repository named `NEXUS-HUB` under `Shashwat0213`.
2. Upload all files and folders from this ZIP to the repository root (keep `index.html` at the root).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for the Pages deployment. The site will be at `https://shashwat0213.github.io/NEXUS-HUB/`.

## 2. Connect Firebase Authentication

1. Open https://console.firebase.google.com/ and create or select a Firebase project for NEXUS HUB.
2. Add a **Web app** and copy its Firebase config.
3. Replace the placeholder values in `js/config.js`. The Firebase web config is public client configuration, not a server secret.
4. In **Authentication → Sign-in method**, enable **Email/Password** and **Google**.
5. In **Authentication → Settings → Authorized domains**, add `shashwat0213.github.io`.
6. Create a **Cloud Firestore** database.
7. Open Firestore **Rules** and paste the contents of `firebase.rules`, then Publish.
8. Commit the updated `js/config.js` and reload the site.

The app creates a private `users/{uid}` profile document. Each user can access only their own document under the supplied rules.

## 3. Connect Neon Rift

Deploy Neon Rift as its own GitHub Pages site. Then edit `js/config.js`:

```js
neon: "https://shashwat0213.github.io/YOUR-NEON-RIFT-REPO/"
```

Commit the change. JARVIS and MCU Tracker already point to the existing deployments and open in a new tab.

## 4. Test checklist

- Open the hub on Android Chrome.
- Test JARVIS and MCU Tracker launch links.
- Test Neon Rift after adding its URL.
- Create a test account, sign out, and sign back in.
- Test Google sign-in if enabled.
- Check that the browser address bar shows HTTPS before installing the PWA.
- Use Chrome menu → **Install app** / **Add to Home screen**.

## Notes

- Firebase Authentication in the hub is independent of authentication inside JARVIS and MCU Tracker. This launcher does not silently sign users into those apps.
- Recent activity and theme preference are stored locally in the browser.
- GitHub Pages is static hosting; this starter hub does not need a Render backend.
- For production, review Firebase billing settings and usage limits in the Firebase console.
