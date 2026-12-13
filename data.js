const GOOGLE_CLIENT_ID = "613539962300-tjr5ml93prsmr1c1v5s8jesumg4dloa5.apps.googleusercontent.com";

// Myanmar Public Holidays (Purple #7C3AED - Calendar Dots & Banner Only, No Ticker/Push Noti)
const MM_HOLIDAYS = [
  { date: "2026-12-09", title: "Kayin New Year (ကရင်နှစ်သစ်ကူးနေ့)" },
  { date: "2026-12-25", title: "Christmas Day (ခရစ္စမတ်နေ့)" },
  { date: "2026-12-31", title: "New Year's Eve (နှစ်သစ်ကူးအကြိုနေ့)" },
  { date: "2027-01-01", title: "International New Year's Day (နှစ်သစ်ကူးနေ့)" },
  { date: "2027-01-04", title: "Independence Day (လွတ်လပ်ရေးနေ့)" },
  { date: "2027-02-12", title: "Union Day (ပြည်ထောင်စုနေ့)" },
  { date: "2027-03-02", title: "Peasants' Day (တောင်သူလယ်သမားနေ့)" },
  { date: "2027-03-10", title: "Eid al-Fitr (အီဒွလ်ဖိသိရ်နေ့)" },
  { date: "2027-03-21", title: "Full Moon Day of Tabaung (တပေါင်းလပြည့်နေ့)" },
  { date: "2027-03-27", title: "Armed Forces Day (တပ်မတော်နေ့)" },
  { date: "2027-04-13", title: "Thingyan Eve (မဟာသင်္ကြန်အကြိုနေ့)" },
  { date: "2027-04-14", title: "Thingyan Festival (မဟာသင်္ကြန်အကျနေ့)" },
  { date: "2027-04-15", title: "Thingyan Festival (မဟာသင်္ကြန်အကြတ်နေ့)" },
  { date: "2027-04-16", title: "Thingyan Festival (မဟာသင်္ကြန်အတက်နေ့)" },
  { date: "2027-04-17", title: "Myanmar New Year Day (မြန်မာနှစ်ဆန်းတစ်ရက်နေ့)" },
  { date: "2027-05-01", title: "Labour Day (ကမ္ဘာ့အလုပ်သမားနေ့)" },
  { date: "2027-05-17", title: "Eid al-Adha (အီဒွလ်အဿွဟာနေ့)" },
  { date: "2027-05-20", title: "Full Moon Day of Kasone (ကဆုန်လပြည့်ဗုဒ္ဓနေ့)" },
  { date: "2027-07-18", title: "Full Moon Day of Waso (ဝါဆိုလပြည့်နေ့)" },
  { date: "2027-07-19", title: "Martyrs' Day (အာဇာနည်နေ့)" },
  { date: "2027-10-14", title: "Thadingyut Eve (သီတင်းကျွတ်အဖိတ်နေ့)" },
  { date: "2027-10-15", title: "Full Moon Day of Thadingyut (သီတင်းကျွတ်လပြည့်နေ့)" },
  { date: "2027-10-16", title: "Thadingyut Holiday (သီတင်းကျွတ်လပြည့်ကျော် ၁ ရက်)" },
  { date: "2027-10-29", title: "Deepavali Day (ဒီပါဝလီနေ့)" },
  { date: "2027-11-12", title: "Tazaungdaing Eve (တန်ဆောင်မုန်းအဖိတ်နေ့)" },
  { date: "2027-11-13", title: "Full Moon Day of Tazaungdaing (တန်ဆောင်မုန်းလပြည့်နေ့)" },
  { date: "2027-11-23", title: "Myanmar National Day (အမျိုးသားအောင်ပွဲနေ့)" },
  { date: "2027-12-25", title: "Christmas Day (ခရစ္စမတ်နေ့)" },
  { date: "2027-12-28", title: "Kayin New Year (ကရင်နှစ်သစ်ကူးနေ့)" },
  { date: "2027-12-31", title: "New Year's Eve (နှစ်သစ်ကူးအကြိုနေ့)" }
];

const DEFAULT_STATE = {
  appsScriptUrl: "",
  families: {
    "FAM-01": { name: "Grandparents (U Tun Thein)" },
    "FAM-02": { name: "Eddie & Sandar" },
    "FAM-03": { name: "Chris & Kate" },
    "FAM-04": { name: "Rex & Mwee" }
  },
  members: [
    { id: "m1", fam: "FAM-01", name: "U Tun Thein", nick: "Grandpa", role: "adult", email: "", avatar: "", blood: "O+", allergy: "None", insurance: "", passportExp: "2027-05-15", licenseExp: "2027-08-20", docs: [], checkups: [] },
    { id: "m2", fam: "FAM-01", name: "Daw Khin Khin Nwe", nick: "Grandma", role: "adult", email: "", avatar: "", blood: "A+", allergy: "None", insurance: "", passportExp: "2027-05-15", licenseExp: "", docs: [], checkups: [] },
    { id: "m3", fam: "FAM-02", name: "Aung Myo Hein", nick: "Eddie", role: "adult", email: "aungmyohein1983@gmail.com", avatar: "", blood: "B+", allergy: "None", insurance: "", passportExp: "2028-03-10", licenseExp: "2027-11-01", docs: [], checkups: [] },
    { id: "m4", fam: "FAM-02", name: "Sandar Htun", nick: "Sandar", role: "adult", email: "sandarlain@gmail.com", avatar: "", blood: "O+", allergy: "None", insurance: "", passportExp: "2027-06-20", licenseExp: "2028-01-15", docs: [], checkups: [] },
    { id: "m5", fam: "FAM-02", name: "Hein Htet Swan", nick: "Hao Hao", role: "kid", pin: "1111", avatar: "", blood: "B+", allergy: "None", insurance: "", passportExp: "2028-09-12", licenseExp: "", docs: [], checkups: [] },
    { id: "m6", fam: "FAM-02", name: "Hein Htet Ag", nick: "Hua Hua", role: "kid", pin: "2222", avatar: "", blood: "O+", allergy: "None", insurance: "", passportExp: "2028-09-12", licenseExp: "", docs: [], checkups: [] },
    { id: "m7", fam: "FAM-03", name: "Kyaw Tun Hein", nick: "Chris", role: "adult", email: "kyawtunhein@gmail.com", avatar: "", blood: "A+", allergy: "None", insurance: "", passportExp: "2028-07-18", licenseExp: "2027-09-30", docs: [], checkups: [] },
    { id: "m8", fam: "FAM-03", name: "Khin Soe Thwe", nick: "Kate", role: "adult", email: "khinsoethwe87@gmail.com", avatar: "", blood: "AB+", allergy: "None", insurance: "", passportExp: "2028-07-18", licenseExp: "2028-04-12", docs: [], checkups: [] },
    { id: "m9", fam: "FAM-03", name: "Kay Thari Htun", nick: "A ting", role: "kid", pin: "3333", avatar: "", blood: "A+", allergy: "None", insurance: "", passportExp: "2029-01-10", licenseExp: "", docs: [], checkups: [] },
    { id: "m10", fam: "FAM-04", name: "Aung Tun Hein", nick: "Rex", role: "adult", isAdmin: true, email: "rexyang1988@gmail.com", avatar: "", blood: "O+", allergy: "None", insurance: "", passportExp: "2029-08-07", licenseExp: "2028-08-07", docs: [], checkups: [] },
    { id: "m11", fam: "FAM-04", name: "Thet Htar Thuzar", nick: "Mwee", role: "adult", email: "thethtar.thuzar.8.09@gmail.com", avatar: "", blood: "B+", allergy: "None", insurance: "", passportExp: "2027-06-15", licenseExp: "2028-02-20", docs: [], checkups: [] }
  ],
  covers: [
    { img: "", caption: "Yang Family Heritage & Unity • 楊家" },
    { img: "", caption: "Family Weekend Dinner" }
  ],
  events: [
    { id: "e1", type: "event", title: "Family Dinner at Grandpa & Grandma's", date: "2026-12-20", time: "06:30 PM - 09:00 PM", color: "#DC2626", fam: "ALL", assignee: "" },
    { id: "e2", type: "task", title: "Hao Hao & Hua Hua ကျောင်းကြိုရန်", date: "2026-12-16", time: "03:30 PM", color: "#2563EB", fam: "FAM-02", assignee: "" }
  ],
  properties: [
    { id: "p1", township: "Bahan (ဗဟန်း)", title: "Family Residence Grant (ဂရံ)", docs: [] },
    { id: "p2", township: "Pyin Oo Lwin", title: "Innyar Myaing Land Grant", docs: [] }
  ],
  vehicles: [
    {
      id: "v1", name: "GAC Aion V (EV)", plate: "YGN-1A-8888",
      docs: [
        { id: "vd1", name: "Wheel Tax (ဝှီးတက်)", due: "2027-01-10", url: "" },
        { id: "vd2", name: "Vehicle Insurance", due: "2027-02-15", url: "" }
      ],
      logs: [{ date: "2026-11-10", note: "10,000 km Check & Filter", cost: 85000 }]
    }
  ],
  appliances: [
    {
      id: "a1", name: "Living Room Air-Con (Daikin)", buyDate: "2025-05-01", warrantyEnd: "2028-05-01",
      nextMaint: "2026-12-25", alarmOn: true,
      repairs: [{ date: "2026-06-15", note: "Gas Refill & Coil Wash", cost: 45000 }]
    }
  ]
};

// Convert legacy Drive uc?export=view links into Safari-compatible lh3 image links
window.fixDriveUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  const m = url.match(/drive\.google\.com\/uc\?export=view&id=([^&]+)/);
  if (m && m[1]) return `https://lh3.googleusercontent.com/d/${m[1]}`;
  return url;
};

window.sanitizeAppStateUrls = (st) => {
  if (!st) return st;
  (st.members || []).forEach(m => {
    if (m.avatar) m.avatar = window.fixDriveUrl(m.avatar);
    (m.docs || []).forEach(d => { if (d.url) d.url = window.fixDriveUrl(d.url); });
  });
  (st.covers || []).forEach(c => {
    if (c.img) c.img = window.fixDriveUrl(c.img);
  });
  (st.properties || []).forEach(p => {
    (p.docs || []).forEach(d => { if (d.url) d.url = window.fixDriveUrl(d.url); });
  });
  return st;
};

function loadInitialState() {
  try {
    const cached = JSON.parse(localStorage.getItem('yang_cached_state') || 'null');
    if (cached && cached.members) return window.sanitizeAppStateUrls({ ...DEFAULT_STATE, ...cached });
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

window.appState = loadInitialState();
window.currentUser = null;
window.currentLang = localStorage.getItem('yang_lang') || 'my';

window._fbSaveState = null;
window._fbSubscribeRealtime = null;
window._fbSendChat = null;
window._fbSaveLocation = null;
window._fbEnablePush = null;
window._fbSignInCredential = null;
window._fbSignOut = null;

const I18N = {
  my: {
    appSub: "မိသားစု စာရွက်စာတမ်းနှင့် စီမံခန့်ခွဲမှုစနစ်",
    adultTab: "လူကြီး (Gmail)", kidTab: "ကလေး (PIN)",
    googleDesc: "မိသားစုဝင် လူကြီးများ သတ်မှတ်ထားသော Gmail ဖြင့် တစ်ချက်နှိပ် ဝင်ရောက်ပါ။",
    googleBtn: "Family Gmail ဖြင့် ဝင်ရောက်မည်",
    kidPrompt: "ကလေးများအတွက် ဂဏန်း ၄ လုံး PIN ရိုက်ထည့်ပါ",
    cardList: "List", cardListSub: "သက်တမ်းနှင့် ပြင်ဆင်ရန်",
    cardChat: "Family Chat", cardChatSub: "စာ၊ ပုံနှင့် အသံမက်ဆေ့ချ်",
    cardCal: "Calendar & Event", cardCalSub: "မွေးနေ့၊ အစီအစဉ်နှင့် Holidays",
    cardLoc: "Location Sharing", cardLocSub: "ခရီးသွားချိန် တည်နေရာ",
    cardVault: "Family Vault", cardVaultSub: "မှတ်ပုံတင်၊ ဂရံ၊ ကား၊ ကျန်းမာရေးနှင့် ပစ္စည်းမှတ်တမ်း",
    cardSos: "Emergency SOS & Medical Card", cardSosSub: "အရေးပေါ် GPS အချက်ပေးနှင့် သွေး/ဆေးမှတ်တမ်း",
    logout: "အကောင့်ပြောင်းရန် / ထွက်ရန်",
    tapExpand: "နှိပ်၍ အသေးစိတ်ကြည့်ရန်",
    appTitle: "Home Appliances", vehTitle: "Vehicles", docTitle: "Personal Docs"
  },
  en: {
    appSub: "Digital Vault & Family Management",
    adultTab: "Adult (Gmail)", kidTab: "Kids (PIN)",
    googleDesc: "Adults sign in with your authorized family Gmail account.",
    googleBtn: "Sign in with Family Gmail",
    kidPrompt: "Enter your 4-digit Kid PIN",
    cardList: "List", cardListSub: "Renewals & Maintenance",
    cardChat: "Family Chat", cardChatSub: "Text, Photos & Voice",
    cardCal: "Calendar & Event", cardCalSub: "Birthdays, Events & Holidays",
    cardLoc: "Location Sharing", cardLocSub: "Live Trip Location",
    cardVault: "Family Vault", cardVaultSub: "IDs, Grants, Vehicles, Health & Appliances",
    cardSos: "Emergency SOS & Medical Card", cardSosSub: "1-Tap GPS Alert, Blood Type & Allergies",
    logout: "Switch Member / Sign Out",
    tapExpand: "Tap card to expand",
    appTitle: "Home Appliances", vehTitle: "Vehicles", docTitle: "Personal Docs"
  },
  zh: {
    appSub: "杨家数字档案与家庭管理系统",
    adultTab: "成人 (Gmail)", kidTab: "儿童 (PIN)",
    googleDesc: "请使用已授权的家庭 Gmail 账号一键登录。",
    googleBtn: "使用家庭 Gmail 登录",
    kidPrompt: "请输入4位儿童专属 PIN 码",
    cardList: "提醒清单", cardListSub: "证件到期与设备保养",
    cardChat: "家庭聊天", cardChatSub: "文字、图片与语音消息",
    cardCal: "日历与假期", cardCalSub: "生日、活动与缅甸公共假期",
    cardLoc: "位置共享", cardLocSub: "出行实时定位",
    cardVault: "家庭保险箱", cardVaultSub: "证件、地契、车辆、健康与家电",
    cardSos: "紧急 SOS 与医疗急救卡", cardSosSub: "一键发送定位、血型与过敏信息",
    logout: "切换成员 / 退出登录",
    tapExpand: "点击展开详情",
    appTitle: "家用电器", vehTitle: "车辆记录", docTitle: "个人证件"
  }
};

window.setLang = (lang) => {
  window.currentLang = lang;
  localStorage.setItem('yang_lang', lang);
  document.querySelectorAll('.lang-btn').forEach(b => {
    if (b.dataset.lang === lang) {
      b.classList.add('bg-red-600', 'text-white');
      b.classList.remove('text-gray-600');
    } else {
      b.classList.remove('bg-red-600', 'text-white');
      b.classList.add('text-gray-600');
    }
  });
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (I18N[lang]?.[key]) el.textContent = I18N[lang][key];
  });
};

window.saveState = async () => {
  window.sanitizeAppStateUrls(window.appState);
  try { localStorage.setItem('yang_cached_state', JSON.stringify(window.appState)); } catch (e) {}
  if (window.refreshAllUI) window.refreshAllUI();
  if (window._fbSaveState) await window._fbSaveState(window.appState);
};

window.openModal = (title, html) => {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalBackdrop').classList.remove('hidden');
};
window.closeModal = () => document.getElementById('modalBackdrop').classList.add('hidden');

window.showPushBanner = (title, body) => {
  document.getElementById('pushTitle').textContent = title;
  document.getElementById('pushBody').textContent = body;
  const el = document.getElementById('pushBanner');
  el.classList.add('show');
  clearTimeout(window._pushTimer);
  window._pushTimer = setTimeout(() => el.classList.remove('show'), 4500);
};
window.hidePushBanner = () => document.getElementById('pushBanner').classList.remove('show');

window.broadcastFamilyPush = (title, body) => {
  window.showPushBanner(title, body);
  if (!window.appState.appsScriptUrl) return;
  try {
    fetch(window.appState.appsScriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'notify', title, body, senderId: window.currentUser?.id || '' })
    });
  } catch (e) {}
};

function compressImageToDataUrl(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      const canvas = document.createElement('canvas');
      const max = 1200;
      let w = img.width, h = img.height;
      if (w > max) { h = Math.round(h * (max / w)); w = max; }
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => resolve(null);
    img.src = objUrl;
  });
}

window.uploadFileOrCompress = async (file, folder) => {
  const isImage = file.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);
  window.showPushBanner('Uploading...', `${file.name} ကို သိမ်းဆည်းနေပါသည်...`);

  if (isImage) {
    const compressedDataUrl = await compressImageToDataUrl(file);
    if (compressedDataUrl && window.appState.appsScriptUrl) {
      try {
        const cleanName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
        const res = await fetch(window.appState.appsScriptUrl, {
          method: 'POST',
          body: JSON.stringify({
            action: 'upload',
            folder,
            fileName: cleanName,
            mimeType: 'image/jpeg',
            base64: compressedDataUrl.split(',')[1]
          })
        });
        const data = await res.json();
        if (data?.url) {
          window.showPushBanner('Uploaded', 'Google Drive သို့ ပုံတင်ပြီးပါပြီ');
          return window.fixDriveUrl(data.url);
        }
      } catch (e) {}
    }
    if (compressedDataUrl) {
      window.showPushBanner('Saved', 'ပုံသိမ်းဆည်းပြီးပါပြီ');
      return compressedDataUrl;
    }
  }

  // Non-image documents (PDF, etc.)
  if (window.appState.appsScriptUrl) {
    try {
      const base64 = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(r.result.split(',')[1]);
        r.onerror = reject;
        r.readAsDataURL(file);
      });
      const res = await fetch(window.appState.appsScriptUrl, {
        method: 'POST',
        body: JSON.stringify({ action: 'upload', folder, fileName: file.name, mimeType: file.type, base64 })
      });
      const data = await res.json();
      if (data?.url) {
        window.showPushBanner('Uploaded', 'Google Drive သို့ ဖိုင်တင်ပြီးပါပြီ');
        return window.fixDriveUrl(data.url);
      }
    } catch (e) {}
  }

  window.showPushBanner('Apps Script Needed', 'PDF/Document ဖိုင်တင်ရန် Admin Settings ထဲတွင် Google Apps Script URL အရင်ထည့်ပါ');
  return '#';
};

// Automatically sanitize legacy Drive URLs whenever UI refreshes
window.addEventListener('DOMContentLoaded', () => {
  if (typeof window.refreshAllUI === 'function') {
    const _origRefresh = window.refreshAllUI;
    window.refreshAllUI = () => {
      window.sanitizeAppStateUrls(window.appState);
      if (window.currentUser?.avatar) window.currentUser.avatar = window.fixDriveUrl(window.currentUser.avatar);
      _origRefresh();
    };
    window.refreshAllUI();
  }
});
