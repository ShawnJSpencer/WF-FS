// ─────────────────────────────────────────────────────────────
//  WF-FS configuration  (see SETUP.md)
//  Until `firebase` is filled in, the app runs in "this device
//  only" mode and keeps everything in this browser.
// ─────────────────────────────────────────────────────────────
window.SFFS_CONFIG = {
  // Paste the web-app config from Firebase console → Project settings → Your apps
  firebase: {
    apiKey: "AIzaSyCYnCk1pija_SxTml0PisA8pdTdSFhu0OI",
    authDomain: "wf-fs-b8db4.firebaseapp.com",
    projectId: "wf-fs-b8db4",
    storageBucket: "wf-fs-b8db4.firebasestorage.app",
    messagingSenderId: "137623227901",
    appId: "1:137623227901:web:bcc7e98ef9fdb7dbfe1d94"
  },

  // Public VAPID key for iPhone/iPad/computer notifications (SETUP.md step 5)
  vapidPublicKey: "",

  // Everyone shares this one household
  household: "wolz",

  // The two emails that get the weekly list and expiry alerts (also editable in Settings → Alerts)
  emails: [],

  // What the app calls each person in History and Insights, e.g. { "name@gmail.com": "Mom" }
  names: {}
};
