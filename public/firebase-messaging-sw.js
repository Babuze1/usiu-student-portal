// public/firebase-messaging-sw.js
// This file MUST be in the public folder — not in src/
// It runs as a service worker so it has no access to ES module imports

importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

// Your Firebase config — hardcoded here because service workers
// cannot read Vite environment variables
firebase.initializeApp({
  apiKey:            "PASTE_YOUR_VITE_FIREBASE_API_KEY_HERE",
  authDomain:        "PASTE_YOUR_VITE_FIREBASE_AUTH_DOMAIN_HERE",
  projectId:         "PASTE_YOUR_VITE_FIREBASE_PROJECT_ID_HERE",
  storageBucket:     "PASTE_YOUR_VITE_FIREBASE_STORAGE_BUCKET_HERE",
  messagingSenderId: "PASTE_YOUR_VITE_FIREBASE_MESSAGING_SENDER_ID_HERE",
  appId:             "PASTE_YOUR_VITE_FIREBASE_APP_ID_HERE",
});

const messaging = firebase.messaging();

// Handle background messages — when the app is closed or not in focus
messaging.onBackgroundMessage((payload) => {
  console.log("Background message received:", payload);

  const { title, body, icon, data } = payload.notification ?? {};

  const notificationTitle = title ?? "USIU-Africa Portal";
  const notificationOptions = {
    body:  body  ?? "You have a new notification.",
    icon:  icon  ?? "/pwa-192x192.png",
    badge: "/pwa-192x192.png",
    data:  data  ?? {},
    vibrate: [200, 100, 200],
    actions: [
      { action: "open",    title: "Open portal" },
      { action: "dismiss", title: "Dismiss"     },
    ],
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click — open the portal when student taps the notification
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  if (event.action === "dismiss") return;

  // Deep link — open the specific portal page if provided
  const deepLink = event.notification.data?.link ?? "/dashboard";
  const url = self.location.origin + deepLink;

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        // If portal is already open in a tab — focus it
        for (const client of clientList) {
          if (client.url.includes(self.location.origin) && "focus" in client) {
            client.navigate(url);
            return client.focus();
          }
        }
        // Otherwise open a new tab
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});