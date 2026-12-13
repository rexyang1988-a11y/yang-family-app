importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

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
  const title = payload.notification?.title || '楊家 YANG FAMILY';
  const options = {
    body: payload.notification?.body || 'မိသားစု အသိပေးချက်အသစ် ရောက်ရှိပါသည်',
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' rx='112' fill='%23DC2626'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' font-size='290' font-weight='900' fill='%23FFFFFF' font-family='serif'%3E%E6%A5%8A%3C/text%3E%3C/svg%3E",
    badge: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' rx='112' fill='%23DC2626'/%3E%3C/svg%3E"
  };
  self.registration.showNotification(title, options);
});
