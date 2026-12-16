import { firebaseConfig, appLinks } from "./config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup,
  updateProfile, signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
const authDialog = $("authDialog");
const editDialog = $("editDialog");
let mode = "signin";
let currentUser = null;
let db = null;
let auth = null;

const configured = firebaseConfig.apiKey !== "YOUR_FIREBASE_API_KEY" &&
  firebaseConfig.projectId !== "YOUR_PROJECT_ID" &&
  firebaseConfig.appId !== "YOUR_FIREBASE_APP_ID";

function setStatus(value) { $("systemStatus").textContent = value; }
function initials(nameOrEmail = "Guest") {
  const parts = nameOrEmail.trim().split(/\s+/);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 1)).toUpperCase();
}
function updateIdentity(user) {
  const name = user?.displayName || user?.email?.split("@")[0] || "Guest Agent";
  const initial = initials(name);
  $("welcomeName").textContent = name.split(" ")[0];
  $("avatarInitial").textContent = initial;
  $("profileAvatar").textContent = initial;
  $("profileName").textContent = user ? name : "Guest Agent";
  $("profileEmail").textContent = user?.email || "Not signed in";
  $("authTitle").textContent = user ? `Signed in as ${name}` : "Sign in to your hub";
  $("authDescription").textContent = user ? "Your NEXUS profile is connected." : "Sync your profile and preferences across devices.";
  $("openAuth").textContent = user ? "PROFILE ↗" : "SIGN IN ↗";
  $("profileAction").textContent = user ? "EDIT PROFILE" : "SIGN IN / CREATE PROFILE";
}
function showError(id, message) { $(id).textContent = message || ""; }
function setMode(next) {
  mode = next;
  const create = mode === "create";
  $("authHeading").textContent = create ? "Create your identity" : "Access your hub";
  $("emailSubmit").innerHTML = create ? 'CREATE ACCOUNT <span>↗</span>' : 'SIGN IN <span>↗</span>';
  $("nameField").classList.toggle("hidden", !create);
  $("switchPrompt").textContent = create ? "Already registered?" : "New to NEXUS?";
  $("switchMode").textContent = create ? "Sign in" : "Create account";
  $("password").autocomplete = create ? "new-password" : "current-password";
  showError("authError", "");
}
function openAuth() {
  if (currentUser) {
    $("editDisplayName").value = currentUser.displayName || "";
    editDialog.showModal();
  } else {
    setMode("signin");
    authDialog.showModal();
  }
}
function saveActivity(key) {
  const labels = {jarvis:"JARVIS AI",mcu:"MCU Tracker",neon:"Neon Rift"};
  const old = JSON.parse(localStorage.getItem("nexusActivity") || "[]");
  const next = [{key,label:labels[key],time:new Date().toISOString()}, ...old.filter(x=>x.key!==key)].slice(0,5);
  localStorage.setItem("nexusActivity", JSON.stringify(next));
  renderActivity();
}
function renderActivity() {
  const list = JSON.parse(localStorage.getItem("nexusActivity") || "[]");
  const icons = {jarvis:"✳",mcu:"◈",neon:"⌬"};
  $("activityList").innerHTML = list.length ? list.map(item => {
    const date = new Date(item.time);
    return `<div class="activity-row"><span class="activity-icon">${icons[item.key] || "•"}</span><div><strong>${item.label}</strong><small>Opened ${date.toLocaleDateString()} · ${date.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</small></div></div>`;
  }).join("") : '<p class="empty-state">Your recently opened apps will appear here.</p>';
}
function configureLinks() {
  document.querySelectorAll("[data-app]").forEach(link => {
    const key = link.dataset.app;
    const url = appLinks[key];
    if (url) {
      link.href = url;
      link.removeAttribute("aria-disabled");
      link.addEventListener("click", () => saveActivity(key));
    } else {
      link.href = "#";
      link.setAttribute("aria-disabled","true");
      link.addEventListener("click", event => event.preventDefault());
    }
  });
  $("neonNote").classList.toggle("hidden", Boolean(appLinks.neon));
}
async function saveUserProfile(user, extra = {}) {
  if (!db || !user) return;
  await setDoc(doc(db, "users", user.uid), {
    displayName: user.displayName || "",
    email: user.email || "",
    photoURL: user.photoURL || "",
    updatedAt: serverTimestamp(),
    ...extra
  }, {merge:true});
}

$("openAuth").addEventListener("click", openAuth);
$("profileAction").addEventListener("click", openAuth);
$("profileShortcut").addEventListener("click", () => {
  $("profilePanel").scrollIntoView({behavior:"smooth",block:"center"});
  if (currentUser) openAuth();
  else openAuth();
});
$("switchMode").addEventListener("click", () => setMode(mode === "signin" ? "create" : "signin"));
$("authForm").addEventListener("submit", async event => {
  event.preventDefault();
  showError("authError","");
  if (!configured) {
    showError("authError","Firebase isn't configured yet. Add your Firebase web config in js/config.js, then reload.");
    return;
  }
  const email = $("email").value.trim();
  const password = $("password").value;
  const name = $("displayName").value.trim();
  $("emailSubmit").disabled = true;
  try {
    if (mode === "create") {
      if (!name) throw new Error("Please enter a display name.");
      const credential = await createUserWithEmailAndPassword(auth,email,password);
      await updateProfile(credential.user,{displayName:name});
      await saveUserProfile(credential.user);
    } else {
      const credential = await signInWithEmailAndPassword(auth,email,password);
      await saveUserProfile(credential.user);
    }
    authDialog.close();
    $("authForm").reset();
  } catch (error) {
    showError("authError", friendlyError(error));
  } finally {
    $("emailSubmit").disabled = false;
  }
});
$("googleSignIn").addEventListener("click", async () => {
  showError("authError","");
  if (!configured) return showError("authError","Add your Firebase web config in js/config.js first.");
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth,provider);
    await saveUserProfile(result.user);
    authDialog.close();
  } catch(error) { showError("authError",friendlyError(error)); }
});
$("profileForm").addEventListener("submit", async event => {
  event.preventDefault();
  showError("profileError","");
  const name = $("editDisplayName").value.trim();
  if (!name) return showError("profileError","Display name cannot be empty.");
  try {
    await updateProfile(currentUser,{displayName:name});
    await saveUserProfile(currentUser);
    updateIdentity(currentUser);
    editDialog.close();
  } catch(error) { showError("profileError",friendlyError(error)); }
});
$("signOut").addEventListener("click", async () => {
  try { await signOut(auth); editDialog.close(); }
  catch(error) { showError("profileError",friendlyError(error)); }
});
$("themeToggle").addEventListener("click", () => {
  const light = document.body.classList.toggle("light");
  localStorage.setItem("nexusTheme",light ? "light" : "dark");
});
if (localStorage.getItem("nexusTheme") === "light") document.body.classList.add("light");
document.querySelectorAll("[data-nav]").forEach(item => item.addEventListener("click", () => {
  document.querySelectorAll("[data-nav]").forEach(x=>x.classList.remove("active"));
  item.classList.add("active");
}));
function friendlyError(error) {
  const map = {
    "auth/email-already-in-use":"This email already has an account. Try signing in.",
    "auth/invalid-email":"Enter a valid email address.",
    "auth/weak-password":"Choose a password with at least 6 characters.",
    "auth/invalid-credential":"Email or password is incorrect.",
    "auth/popup-closed-by-user":"The sign-in window was closed.",
    "auth/unauthorized-domain":"Add this GitHub Pages domain to Firebase Authorized domains."
  };
  return map[error.code] || error.message || "Something went wrong. Please try again.";
}

configureLinks();
renderActivity();
if (!configured) {
  setStatus("SETUP REQUIRED");
  $("authTitle").textContent = "Connect Firebase to enable profiles";
  $("authDescription").textContent = "The app hub works now; sign-in activates after Firebase setup.";
  $("openAuth").textContent = "SETUP LOGIN ↗";
  updateIdentity(null);
} else {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  onAuthStateChanged(auth, user => {
    currentUser = user;
    updateIdentity(user);
    setStatus(user ? "IDENTITY VERIFIED" : "SYSTEM READY");
    if (user) saveUserProfile(user).catch(err => console.error("Profile sync failed",err));
  });
}
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(err => console.warn("PWA service worker:",err)));
}
