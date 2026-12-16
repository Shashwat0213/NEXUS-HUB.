// NEXUS HUB configuration.
// Firebase web config is safe to include in a client app; protect data with Firebase Security Rules.
// Replace every placeholder with values from Firebase Console > Project settings > Your apps.
export const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_FIREBASE_APP_ID"
};

// Keep the existing applications independent. Update only the Neon Rift URL when it is deployed.
export const appLinks = {
  jarvis: "https://shashwat0213.github.io/Jarvis/",
  mcu: "https://shashwat0213.github.io/MARVEL-MCU-TRACKER/",
  neon: "" // Example: "https://shashwat0213.github.io/NEON-RIFT/"
};
