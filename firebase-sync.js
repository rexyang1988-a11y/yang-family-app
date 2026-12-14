import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithCredential, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, addDoc, collection, query, orderBy, limit, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getMessaging, getToken, onMessage, isSupported } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

const firebaseConfig = {
  apiKey: "AIzaSyCLUGJFtFuIVvQC3EyjD2P478xiuZ-MrZs",
  authDomain: "yang-family-vault.firebaseapp.com",
  projectId: "yang-family-vault",
  storageBucket: "yang-family-vault.firebasestorage.app",
  messagingSenderId: "613539962300",
  appId: "1:613539962300:web:9018717288d16cb0cc5fb9"
};
const VAPID_KEY = "BDp8J2POPCuOBPKV_H8O2FfIXe-haRxKKF22VIm-AG6uXXwlzONN3c42_mBMfZxTLm8PjUlwudA2Dg6Ymh6cR4M";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const stateRef = doc(db, "appState", "main");

window._fbSaveState = async (newState) => {
  await setDoc(stateRef, newState, { merge: true });
};
window._fbSignInCredential = (idToken) => {
  const cred = GoogleAuthProvider.credential(idToken);
  signInWithCredential(auth, cred).catch(() => {});
};
window._fbSignOut = () => signOut(auth).catch(() => {});
window._fbSendChat = async (msg) => {
  await addDoc(collection(db, "messages"), msg);
};
window._fbSaveLocation = async (memberId, payload) => {
  await setDoc(doc(db, "locations", memberId), payload, { merge: true });
};

onSnapshot(stateRef, async (snap) => {
  const badge = document.getElementById('connStatus');
  badge.textContent = "● Live Synced";
  badge.className = "text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200";
  if (snap.exists()) {
    window.appState = window.sanitizeAppStateUrls({ ...window.appState, ...snap.data() });
    try { localStorage.setItem('yang_cached_state', JSON.stringify(window.appState)); } catch (e) {}
    if (window.currentUser) {
      const updatedMe = window.appState.members.find(m => m.id === window.currentUser.id);
      if (updatedMe) window.currentUser = updatedMe;
      window.refreshAllUI();
    }
  } else {
    await setDoc(stateRef, window.appState);
  }
});

let chatUnsub = null;
let locUnsub = null;
window._fbSubscribeRealtime = () => {
  if (!chatUnsub) {
    const q = query(collection(db, "messages"), orderBy("ts", "asc"), limit(80));
    chatUnsub = onSnapshot(q, (snap) => {
      const list = [];
      snap.forEach(d => list.push(d.data()));
      window.renderChatMessagesList(list);
    });
  }
  if (!locUnsub) {
    locUnsub = onSnapshot(collection(db, "locations"), (snap) => {
      window.liveLocations = {};
      const now = Date.now();
      snap.forEach(d => {
        const data = d.data();
        if (data.active && data.expiresAt > now) window.liveLocations[d.id] = data;
      });
      window.renderActiveSharers();
      window.updateMapPins();
    });
  }
};
if (window.currentUser) window._fbSubscribeRealtime();

let messaging = null;
isSupported().then(ok => {
  if (ok) {
    messaging = getMessaging(app);
    onMessage(messaging, (payload) => {
      window.showPushBanner(payload.notification?.title || '楊家 Family', payload.notification?.body || 'New alert');
    });
    if (window.currentUser && 'Notification' in window && Notification.permission === 'granted') {
      window._fbEnablePush(true);
    }
  }
});

window._fbEnablePush = async (silent = false) => {
  if (!('Notification' in window)) {
    if (!silent) window.showPushBanner('Browser Notice', 'Safari မှ Add to Home Screen လုပ်ပြီး ဖွင့်ပါ');
    return;
  }
  const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  if (window.syncBellIndicator) window.syncBellIndicator();

  if (perm === 'granted') {
    try {
      if (!messaging && await isSupported()) messaging = getMessaging(app);
      const reg = await navigator.serviceWorker.register('./firebase-messaging-sw.js');
      await navigator.serviceWorker.ready;
      if (messaging) {
        const token = await getToken(messaging, { vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
        if (token && window.currentUser) {
          await setDoc(doc(db, "fcmTokens", window.currentUser.id), {
            memberId: window.currentUser.id,
            name: window.currentUser.nick,
            token,
            updatedAt: serverTimestamp()
          }, { merge: true });
          if (!silent) {
            window.showPushBanner('Push Notifications Active', `${window.currentUser.nick} ၏ ဖုန်းတွင် Lock Screen Noti ချိတ်ဆက်ပြီးပါပြီ`);
          }
        }
      }
    } catch (e) {
      if (!silent) window.showPushBanner('Notification Ready', 'In-App Alerts များ အဆင်သင့်ဖြစ်ပါပြီ');
    }
  } else if (!silent) {
    window.showPushBanner('Permission Needed', 'ဖုန်း Settings ထဲတွင် Notification ကို Allow ပေးပါ');
  }
};
