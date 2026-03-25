importScripts(
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js"
);

const firebaseConfig = {
  apiKey: "AIzaSyBzpLrDkXma1RqLwIxojJ6lgUk1jIkncCc",
  authDomain: "meta-app-d2213.firebaseapp.com",
  projectId: "meta-app-d2213",
  storageBucket: "meta-app-d2213.firebasestorage.app",
  messagingSenderId: "840972913733",
  appId: "1:840972913733:web:d73b00d819c1c56dc4672c",
  measurementId: "G-WL7K18ZNQE",
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Received background message:",
    payload
  );

  const notificationTitle =
    payload.notification?.title || payload.data?.title || "إشعار جديد";
  const notificationOptions = {
    body: payload.notification?.body || payload.data?.body || "لديك إشعار جديد",
    icon:
      payload.notification?.icon || payload.data?.icon || "/icon-192x192.png",
    badge: "/badge-72x72.png",
    tag: payload.data?.tag || "notification",
    requireInteraction: false,
    data: payload.data || {},
    vibrate: [200, 100, 200],
    timestamp: Date.now(),
    actions: payload.data?.actions || [],
  };

  return self.registration.showNotification(
    notificationTitle,
    notificationOptions
  );
});

self.addEventListener("notificationclick", (event) => {
  console.log("[firebase-messaging-sw.js] Notification click received.");

  event.notification.close();

  if (event.action) {
    console.log("Action clicked:", event.action);
  }

  const urlToOpen = event.notification.data?.url || "/";

  event.waitUntil(
    clients
      .matchAll({
        type: "window",
        includeUncontrolled: true,
      })
      .then((clientList) => {
        for (let i = 0; i < clientList.length; i++) {
          const client = clientList[i];
          if (client.url === urlToOpen && "focus" in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

self.addEventListener("notificationclose", (event) => {
  console.log(
    "[firebase-messaging-sw.js] Notification closed:",
    event.notification
  );
});

self.addEventListener("message", (event) => {
  console.log("[firebase-messaging-sw.js] Message received:", event.data);

  if (event.data && event.data.type === "SKIP_WAITING") {
    console.log(
      "[firebase-messaging-sw.js] Skipping waiting and activating..."
    );
    self.skipWaiting();
  }
});

self.addEventListener("install", (event) => {
  console.log("[firebase-messaging-sw.js] Service Worker installing...");
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  console.log("[firebase-messaging-sw.js] Service Worker activating...");
  event.waitUntil(
    clients.claim().then(() => {
      console.log(
        "[firebase-messaging-sw.js] Service Worker activated and claimed clients"
      );
    })
  );
});
