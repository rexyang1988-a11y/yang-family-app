import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithCredential, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, addDoc, deleteDoc, updateDoc, arrayUnion, collection, query, orderBy, limit, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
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

function cleanForFirestore(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function updateConnBadge(text, isSynced) {
  const badge = document.getElementById('connStatus');
  if (!badge) return;
  badge.textContent = text;
  badge.className = isSynced
    ? "text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
    : "text-[10px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200";
}

function applyRemoteState(data) {
  if (!data) return;
  const merged = { ...window.appState, ...data };
  window.appState = typeof window.sanitizeAppStateUrls === 'function'
    ? window.sanitizeAppStateUrls(merged)
    : merged;
  try { localStorage.setItem('yang_cached_state', JSON.stringify(window.appState)); } catch (e) {}
  if (window.currentUser && Array.isArray(window.appState.members)) {
    const updatedMe = window.appState.members.find(m => m.id === window.currentUser.id);
    if (updatedMe) window.currentUser = updatedMe;
    if (typeof window.refreshAllUI === 'function') window.refreshAllUI();
    if (typeof window.renderChatMessagesList === 'function' && Array.isArray(window._lastChatList)) {
      window.renderChatMessagesList(window._lastChatList);
    }
  }
}

window._fbSaveState = async (newState) => {
  try {
    await setDoc(stateRef, cleanForFirestore(newState), { merge: true });
    updateConnBadge("● Live Synced", true);
  } catch (err) {
    console.error("Firestore save error:", err);
  }
};

window._fbSignInCredential = (idToken) => {
  try {
    const cred = GoogleAuthProvider.credential(idToken);
    signInWithCredential(auth, cred).catch(() => {});
  } catch (e) {}
};

window._fbSignOut = () => signOut(auth).catch(() => {});

window._fbSendChat = async (msg) => {
  const payload = cleanForFirestore({
    ...msg,
    seenBy: msg.senderId ? [msg.senderId] : []
  });
  await addDoc(collection(db, "messages"), payload);
};

window._fbDeleteChatMsg = async (msgId) => {
  if (!msgId) return;
  await deleteDoc(doc(db, "messages", msgId));
};

window._fbMarkChatSeen = async (msgIds) => {
  if (!window.currentUser?.id || !Array.isArray(msgIds) || !msgIds.length) return;
  const myId = window.currentUser.id;
  for (const id of msgIds) {
    try {
      await updateDoc(doc(db, "messages", id), { seenBy: arrayUnion(myId) });
    } catch (e) {}
  }
};

window._fbSaveLocation = async (memberId, payload) => {
  await setDoc(doc(db, "locations", memberId), cleanForFirestore(payload), { merge: true });
};

let stateUnsub = null;
function startStateSync() {
  getDoc(stateRef).then(async (snap) => {
    updateConnBadge("● Live Synced", true);
    if (snap.exists()) {
      applyRemoteState(snap.data());
    } else if (window.appState) {
      await setDoc(stateRef, cleanForFirestore(window.appState));
    }
  }).catch(() => {});

  if (stateUnsub) stateUnsub();
  stateUnsub = onSnapshot(stateRef, async (snap) => {
    updateConnBadge("● Live Synced", true);
    if (snap.exists()) {
      applyRemoteState(snap.data());
    }
  }, () => {
    updateConnBadge("● Local Ready (Reconnecting...)", false);
    setTimeout(startStateSync, 5000);
  });
}
startStateSync();

let chatUnsub = null;
let locUnsub = null;
window._fbSubscribeRealtime = () => {
  if (!chatUnsub) {
    const q = query(collection(db, "messages"), orderBy("ts", "asc"), limit(100));
    chatUnsub = onSnapshot(q, (snap) => {
      const list = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      if (typeof window.renderChatMessagesList === 'function') {
        window.renderChatMessagesList(list);
      }
      const chatPage = document.getElementById('page-chat');
      if (chatPage && !chatPage.classList.contains('hidden') && typeof window.markVisibleChatAsSeen === 'function') {
        window.markVisibleChatAsSeen();
      }
    }, () => { chatUnsub = null; });
  }
  if (!locUnsub) {
    locUnsub = onSnapshot(collection(db, "locations"), (snap) => {
      window.liveLocations = {};
      const now = Date.now();
      snap.forEach(d => {
        const data = d.data();
        if (data.active && data.expiresAt > now) window.liveLocations[d.id] = data;
      });
      if (typeof window.renderActiveSharers === 'function') window.renderActiveSharers();
      if (typeof window.updateMapPins === 'function') window.updateMapPins();
    }, () => { locUnsub = null; });
  }
};
if (window.currentUser) window._fbSubscribeRealtime();

let messaging = null;
isSupported().then(ok => {
  if (ok) {
    messaging = getMessaging(app);
    onMessage(messaging, (payload) => {
      const title = payload.notification?.title || payload.data?.title || '楊家 Family';
      const body = payload.notification?.body || payload.data?.body || 'New alert';
      if (typeof window.showPushBanner === 'function') window.showPushBanner(title, body);
    });
    if (window.currentUser && 'Notification' in window && Notification.permission === 'granted') {
      window._fbEnablePush(true);
    }
  }
});

window._fbEnablePush = async (silent = false) => {
  if (!('Notification' in window)) {
    if (!silent && typeof window.showPushBanner === 'function') {
      window.showPushBanner('Home Screen App Required', 'iPhone Safari မှ Share > Add to Home Screen လုပ်ပြီး ဖွင့်မှ Lock Screen Noti ရပါမည်');
    }
    return;
  }

  let perm = Notification.permission;
  if (perm !== 'granted') perm = await Notification.requestPermission();
  if (typeof window.syncBellIndicator === 'function') window.syncBellIndicator();

  if (perm !== 'granted') {
    if (!silent && typeof window.showPushBanner === 'function') {
      window.showPushBanner('Permission Blocked', 'iPhone Settings > Notifications > 楊家 Family ထဲဝင်၍ Allow Notifications ကို ဖွင့်ပေးပါ');
    }
    return;
  }

  try {
    if (!messaging && await isSupported()) messaging = getMessaging(app);
    const reg = await navigator.serviceWorker.register('./firebase-messaging-sw.js?v=12', { updateViaCache: 'none' });
    await reg.update();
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
          reg.showNotification('🔔 楊家 Family Noti Connected!', {
            body: `${window.currentUser.nick} ၏ ဖုန်းတွင် Lock Screen Notification ချိတ်ဆက်ပြီးပါပြီ`,
            tag: 'yang-test-noti'
          });
          if (typeof window.showPushBanner === 'function') {
            window.showPushBanner('Lock Screen Noti Ready ✓', `${window.currentUser.nick} ၏ ဖုန်း Token သိမ်းဆည်းပြီးပါပြီ`);
          }
        }
      }
    }
  } catch (e) {
    if (!silent && typeof window.showPushBanner === 'function') {
      window.showPushBanner('Sync Warning', 'Token ချိတ်ဆက်မှု အနည်းငယ်နှောင့်နှေးနေပါသည် — ခေါင်းလောင်းကို ထပ်နှိပ်ကြည့်ပါ');
    }
  }
};
