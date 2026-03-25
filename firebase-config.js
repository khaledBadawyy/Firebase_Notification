import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getMessaging,
  getToken,
  onMessage,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging.js";

const firebaseConfig = {
  apiKey: "AIzaSyBzpLrDkXma1RqLwIxojJ6lgUk1jIkncCc",
  authDomain: "meta-app-d2213.firebaseapp.com",
  projectId: "meta-app-d2213",
  storageBucket: "meta-app-d2213.firebasestorage.app",
  messagingSenderId: "840972913733",
  appId: "1:840972913733:web:d73b00d819c1c56dc4672c",
  measurementId: "G-WL7K18ZNQE",
};

const VAPID_KEY =
  "BGGNTOI_vhGQqt1WGzeWFPLTqiOP5_ZdwoAtbd-B-0qN1napr_zHbZ0UDvuZycZMInfvDjYXNMf2NnmsXY3rV_k";

const app = initializeApp(firebaseConfig);
let messaging = null;
let currentToken = null;

async function initServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    console.error("Service Workers not supported");
    return false;
  }

  try {
    await navigator.serviceWorker.register("/firebase-messaging-sw.js");

    await navigator.serviceWorker.ready;

    if (!navigator.serviceWorker.controller) {
      console.log("Waiting for Service Worker to control the page...");
      await new Promise((resolve) => {
        navigator.serviceWorker.addEventListener("controllerchange", resolve, {
          once: true,
        });
        setTimeout(resolve, 3000);
      });
    }

    console.log("Service Worker ready and active");
    return true;
  } catch (error) {
    console.error("Service Worker registration failed:", error);
    return false;
  }
}

async function getAndSendToken(retryCount = 0, maxRetries = 3) {
  try {
    const token = await getToken(messaging, { vapidKey: VAPID_KEY });

    if (!token) {
      console.warn("No FCM token available");
      return null;
    }

    console.log("FCM Token:", token);
    currentToken = token;
    await sendTokenToBackend(token);
    return token;
  } catch (error) {
    console.error("Error getting FCM token:", error);

    if (retryCount < maxRetries) {
      const delay = (retryCount + 1) * 1000;
      console.log(
        `Retrying to get token in ${delay}ms... (Attempt ${
          retryCount + 1
        }/${maxRetries})`
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
      return getAndSendToken(retryCount + 1, maxRetries);
    }

    console.error("Failed to get token after", maxRetries, "attempts");
    return null;
  }
}

async function sendTokenToBackend(token) {
  const backendURL = window.getBackendURL?.();
  const config = window.BACKEND_CONFIG;

  if (!backendURL || !config) {
    console.warn("Backend not configured");
    return;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      config.TIMEOUT || 10000
    );

    const response = await fetch(backendURL, {
      method: config.METHOD || "POST",
      headers: config.HEADERS || {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        token,
        platform: "web",
        project: config.PROJECT || "metapos",
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      console.log("Token sent successfully");
    } else {
      console.error("Failed to send token:", response.status);
    }
  } catch (error) {
    console.error(
      "Error sending token:",
      error.name === "AbortError" ? "Timeout" : error.message
    );
  }
}

async function requestPermission() {
  if (Notification.permission === "granted") {
    return true;
  }

  if (Notification.permission === "denied") {
    console.warn("Notification permission denied");
    return false;
  }

  try {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  } catch (error) {
    console.error("Error requesting permission:", error);
    return false;
  }
}

function setupForegroundMessages() {
  onMessage(messaging, (payload) => {
    console.log("Foreground message:", payload);

    const notificationTitle = payload.notification?.title || "إشعار جديد";
    const notificationOptions = {
      body: payload.notification?.body || "لديك إشعار جديد",
      icon: payload.notification?.icon || "/icon-192x192.png",
      data: payload.data || {},
    };

    if (Notification.permission === "granted") {
      new Notification(notificationTitle, notificationOptions);
    }
  });
}

async function checkTokenRefresh() {
  if (!messaging) return;

  try {
    const token = await getToken(messaging, { vapidKey: VAPID_KEY });

    if (token && token !== currentToken) {
      console.log("Token refreshed");
      currentToken = token;
      await sendTokenToBackend(token);
    }
  } catch (error) {
    console.error("Token refresh check failed:", error);
  }
}

async function initialize() {
  const swReady = await initServiceWorker();
  if (!swReady) return;

  messaging = getMessaging(app);
  setupForegroundMessages();

  if (Notification.permission === "granted") {
    await getAndSendToken();
  } else if (Notification.permission === "default") {
    console.log("Requesting notification permission...");
    const hasPermission = await requestPermission();

    if (hasPermission) {
      await getAndSendToken();
    } else {
      console.log("User denied notification permission");
    }
  } else {
    console.log("Notification permission already denied");
  }

  setInterval(checkTokenRefresh, 5 * 60 * 1000);

  navigator.serviceWorker.addEventListener("message", (event) => {
    if (event.data?.type === "TOKEN_REFRESH") {
      getAndSendToken();
    }
  });
}

window.firebaseMessaging = {
  getToken: getAndSendToken,
  checkPermission: () => Notification.permission,
};

initialize();
