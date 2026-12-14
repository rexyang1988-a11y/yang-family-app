importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

firebase.initializeApp({
  apiKey: "AIzaSyCLUGJFtFuIVvQC3EyjD2P478xiuZ-MrZs",
  authDomain: "yang-family-vault.firebaseapp.com",
  projectId: "yang-family-vault",
  storageBucket: "yang-family-vault.firebasestorage.app",
  messagingSenderId: "613539962300",
  appId: "1:613539962300:web:9018717288d16cb0cc5fb9"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || '楊家 YANG FAMILY';
  const body = payload.notification?.body || payload.data?.body || 'မိသားစု အသိပေးချက် အသစ်ရှိပါသည်';
  const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' rx='112' fill='%23DC2626'/%3E%3Cg fill='%23FFFFFF'%3E%3Crect x='118' y='152' width='108' height='22' rx='6'/%3E%3Crect x='161' y='104' width='22' height='304' rx='6'/%3E%3Crect x='122' y='198' width='20' height='190' rx='6'/%3E%3Crect x='202' y='198' width='20' height='190' rx='6'/%3E%3Crect x='254' y='110' width='134' height='104' rx='12' fill='none' stroke='%23FFFFFF' stroke-width='22'/%3E%3Crect x='262' y='152' width='118' height='20'/%3E%3Crect x='244' y='242' width='154' height='22' rx='6'/%3E%3Cpath d='M286 260 L248 398 L272 398 L310 260 Z'/%3E%3Cpath d='M332 260 L294 398 L318 398 L356 260 Z'/%3E%3Cpath d='M364 252 L392 252 L392 372 C392 392 380 402 358 402 L342 402 L342 380 L356 380 C366 380 370 375 370 364 L370 252 Z'/%3E%3C/g%3E%3C/svg%3E";

  return self.registration.showNotification(title, {
    body,
    icon,
    badge: icon,
    tag: 'yang-family-alert-' + Date.now(),
    renotify: true,
    vibrate: [200, 100, 200],
    data: { url: './index.html' }
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow('./index.html');
    })
  );
});
