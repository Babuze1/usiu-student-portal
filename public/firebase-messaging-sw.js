// public/firebase-messaging-sw.js
// This file MUST be in the public folder — not in src/
// It runs as a service worker so it has no access to ES module imports

importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

// Firebase config is injected via vite-plugin-pwa during build
// This file works in conjunction with vite.config.js PWA configuration
firebase.initializeApp({
  apiKey:            self.FIREBASE_CONFIG?.apiKey || "YOUR_API_KEY",
  authDomain:        self.FIREBASE_CONFIG?.authDomain || "YOUR_PROJECT.firebaseapp.com",
  projectId:         self.FIREBASE_CONFIG?.projectId || "YOUR_PROJECT_ID",
  storageBucket:     self.FIREBASE_CONFIG?.storageBucket || "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: self.FIREBASE_CONFIG?.messagingSenderId || "YOUR_SENDER_ID",
  appId:             self.FIREBASE_CONFIG?.appId || "YOUR_APP_ID",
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