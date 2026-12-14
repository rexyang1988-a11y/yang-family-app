const GOOGLE_CLIENT_ID = "613539962300-tjr5ml93prsmr1c1v5s8jesumg4dloa5.apps.googleusercontent.com";

window.getYangLogoSvg = (sizeClass = "w-9 h-9") => `
  <svg class="${sizeClass}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g fill="currentColor">
      <rect x="19" y="29" width="22" height="5" rx="1.5"/>
      <rect x="27.5" y="18" width="5" height="64" rx="1.5"/>
      <rect x="19.5" y="39" width="4.5" height="39" rx="1.5"/>
      <rect x="36" y="39" width="4.5" height="39" rx="1.5"/>
      <rect x="49" y="20" width="28" height="21" rx="3" fill="none" stroke="currentColor" stroke-width="5"/>
      <rect x="50" y="28.5" width="26" height="4.5"/>
      <rect x="47" y="47" width="32" height="5" rx="1.5"/>
      <path d="M56 51 L48 81 L53.5 81 L61.5 51 Z"/>
      <path d="M66 51 L58 81 L63.5 81 L71.5 51 Z"/>
      <path d="M73 49 L79 49 L79 75 C79 79.5 76.5 82 71.5 82 L68 82 L68 77 L71 77 C73.2 77 74 76 74 73.5 L74 49 Z"/>
    </g>
  </svg>
`;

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
  appsScriptUrl: localStorage.getItem('yang_apps_script_url') || "",
  vaultPin: "8888",
  families: {
    "FAM-01": { name: "Grandparents (U Tun Thein)" },
    "FAM-02": { name: "Eddie & Sandar" },
    "FAM-03": { name: "Chris & Kate" },
    "FAM-04": { name: "Rex & Mwee" }
  },
  sharedDocs: [
    { id: "sd1", category: "သန်းခေါင်စာရင်း (Household List)", files: [] },
    { id: "sd2", category: "လက်ထပ်စာချုပ်များ (Marriage Certificates)", files: [] }
  ],
  spaces: ["Living Room", "Master Bedroom", "Kitchen"],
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
    { img: "", caption: "Yang Family Heritage & Unity • 楊家", posX: 50, posY: 0, zoom: 100 },
    { img: "", caption: "Family Weekend Dinner", posX: 50, posY: 0, zoom: 100 }
  ],
  events: [
    { id: "e1", type: "event", title: "Family Dinner at Grandpa & Grandma's", date: "2026-12-20", time: "06:30 PM - 09:00 PM", locationName: "Bahan Family Residence", locationUrl: "", color: "#DC2626", fam: "ALL", assignee: "" },
    { id: "e2", type: "task", title: "Hao Hao & Hua Hua ကျောင်းကြိုရန်", date: "2026-12-16", time: "03:30 PM", locationName: "International School", locationUrl: "", color: "#2563EB", fam: "FAM-02", assignee: "" }
  ],
  properties: [
    { id: "p1", township: "Bahan (ဗဟန်း)", title: "Family Residence Grant (ဂရံ)", docs: [] },
    { id: "p2", township: "Pyin Oo Lwin", title: "Innyar Myaing Land Grant", docs: [] }
  ],
  vehicles: [
    {
      id: "v1", name: "GAC Aion V", plate: "YGN 9S/2971", fuelType: "EV", owner: "Rex", photo: "",
      wheelTaxDue: "2027-01-10", wheelTaxUrl: "",
      insuranceDue: "2027-02-15", insuranceUrl: "",
      docs: [],
      logs: [{ date: "2026-11-10", note: "10,000 km Check & Filter", cost: 85000 }]
    }
  ],
  appliances: [
    {
      id: "a1", space: "Living Room", category: "Air-Con", name: "Living Room Air-Con (Daikin)",
      buyDate: "2025-05-01", price: 1850000, voucherUrl: "",
      hasWarranty: true, warrantyEnd: "2028-05-01", warrantyCardUrl: "",
      lastMaint: "2026-06-15", nextMaint: "2026-12-25",
      repairs: [{ date: "2026-06-15", note: "Gas Refill & Coil Wash", cost: 45000 }]
    }
  ]
};

window.extractDriveFileId = (url) => {
  if (!url || typeof url !== 'string') return '';
  let m = url.match(/lh3\.googleusercontent\.com\/d\/([^/?&#]+)/);
  if (m && m[1]) return m[1];
  m = url.match(/[?&]id=([^&]+)/);
  if (m && m[1]) return m[1];
  m = url.match(/\/file\/d\/([^/]+)/);
  if (m && m[1]) return m[1];
  return '';
};

window.fixDriveUrl = (url, isPdf = false) => {
  if (!url || typeof url !== 'string') return url;
  if (url.startsWith('data:')) return url;
  const id = window.extractDriveFileId(url);
  if (!id) return url;
  if (isPdf) return `https://drive.google.com/file/d/${id}/view`;
  return `https://drive.google.com/thumbnail?id=${id}&sz=w1000`;
};

window.getDriveDownloadUrl = (url) => {
  if (!url || typeof url !== 'string') return '#';
  if (url.startsWith('data:')) return url;
  const id = window.extractDriveFileId(url);
  if (id) return `https://drive.google.com/uc?export=download&id=${id}`;
  return url;
};

window.sanitizeAppStateUrls = (st) => {
  if (!st) return st;
  const savedUrl = localStorage.getItem('yang_apps_script_url') || '';
  if (st.appsScriptUrl && st.appsScriptUrl.trim()) {
    try { localStorage.setItem('yang_apps_script_url', st.appsScriptUrl.trim()); } catch (e) {}
  } else if (savedUrl) {
    st.appsScriptUrl = savedUrl;
  }

  if (!st.vaultPin) st.vaultPin = "8888";
  if (!Array.isArray(st.sharedDocs)) st.sharedDocs = JSON.parse(JSON.stringify(DEFAULT_STATE.sharedDocs));
  if (!Array.isArray(st.spaces)) st.spaces = ["Living Room", "Master Bedroom", "Kitchen"];

  (st.sharedDocs || []).forEach(sd => {
    (sd.files || []).forEach(f => {
      if (f.url) f.url = window.fixDriveUrl(f.url, /\.pdf$/i.test(f.name || ''));
    });
  });
  (st.members || []).forEach(m => {
    if (m.avatar) m.avatar = window.fixDriveUrl(m.avatar, false);
    (m.docs || []).forEach(d => {
      if (d.url) d.url = window.fixDriveUrl(d.url, /\.pdf$/i.test(d.name || ''));
    });
  });
  (st.covers || []).forEach(c => {
    if (c.img) c.img = window.fixDriveUrl(c.img, false);
  });
  (st.properties || []).forEach(p => {
    (p.docs || []).forEach(d => {
      if (d.url) d.url = window.fixDriveUrl(d.url, /\.pdf$/i.test(d.name || ''));
    });
  });
  (st.vehicles || []).forEach(v => {
    if (v.photo) v.photo = window.fixDriveUrl(v.photo, false);
    if (v.wheelTaxUrl) v.wheelTaxUrl = window.fixDriveUrl(v.wheelTaxUrl, /\.pdf$/i.test(v.wheelTaxUrl));
    if (v.insuranceUrl) v.insuranceUrl = window.fixDriveUrl(v.insuranceUrl, /\.pdf$/i.test(v.insuranceUrl));
  });
  (st.appliances || []).forEach(a => {
    if (!a.space) a.space = "Living Room";
    if (!a.category) a.category = window.detectApplianceCategory(a.name);
    if (a.hasWarranty === undefined) a.hasWarranty = Boolean(a.warrantyEnd);
    if (a.voucherUrl) a.voucherUrl = window.fixDriveUrl(a.voucherUrl, false);
    if (a.warrantyCardUrl) a.warrantyCardUrl = window.fixDriveUrl(a.warrantyCardUrl, false);
  });
  return st;
};

window.detectApplianceCategory = (name = '') => {
  const s = String(name).toLowerCase();
  if (/air|ac|daikin|gree|midea|chigo|split|cooler/.test(s)) return "Air-Con";
  if (/fridge|refrigerator|freezer|ရေခဲ/.test(s)) return "Refrigerator";
  if (/wash|laundry|dryer|အဝတ်လျှော်/.test(s)) return "Washing Machine";
  if (/tv|television|oled|qled|တီဗီ/.test(s)) return "TV";
  if (/water|heater|geyser|pump|purifier|ရေပူ|ရေစစ်/.test(s)) return "Water System";
  if (/rice|oven|microwave|stove|hood|induction|ထမင်း|မီးဖို/.test(s)) return "Kitchen";
  if (/solar|inverter|battery|ups|မီးစက်/.test(s)) return "Power & Solar";
  return "General";
};

window.getApplianceClipart = (categoryOrName = '') => {
  const cat = window.detectApplianceCategory(categoryOrName);
  const map = {
    "Air-Con": `<svg viewBox="0 0 64 64" class="w-9 h-9"><rect x="6" y="14" width="52" height="24" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="3"/><line x1="14" y1="31" x2="50" y2="31" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/><circle cx="48" cy="21" r="2.5" fill="#10B981"/><path d="M20 43 Q17 49 20 54 M32 43 Q29 49 32 54 M44 43 Q41 49 44 54" stroke="#60A5FA" stroke-width="2.5" stroke-linecap="round" fill="none"/></svg>`,
    "Refrigerator": `<svg viewBox="0 0 64 64" class="w-9 h-9"><rect x="16" y="6" width="32" height="52" rx="6" fill="#ECFDF5" stroke="#059669" stroke-width="3"/><line x1="16" y1="26" x2="48" y2="26" stroke="#059669" stroke-width="3"/><line x1="22" y1="13" x2="22" y2="21" stroke="#059669" stroke-width="3" stroke-linecap="round"/><line x1="22" y1="32" x2="22" y2="44" stroke="#059669" stroke-width="3" stroke-linecap="round"/></svg>`,
    "Washing Machine": `<svg viewBox="0 0 64 64" class="w-9 h-9"><rect x="12" y="8" width="40" height="48" rx="6" fill="#F0F9FF" stroke="#0284C7" stroke-width="3"/><line x1="12" y1="19" x2="52" y2="19" stroke="#0284C7" stroke-width="2.5"/><circle cx="20" cy="13.5" r="2" fill="#0284C7"/><circle cx="27" cy="13.5" r="2" fill="#0284C7"/><circle cx="32" cy="37" r="11" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/></svg>`,
    "TV": `<svg viewBox="0 0 64 64" class="w-9 h-9"><rect x="8" y="12" width="48" height="32" rx="5" fill="#F5F3FF" stroke="#7C3AED" stroke-width="3"/><line x1="22" y1="52" x2="42" y2="52" stroke="#7C3AED" stroke-width="3" stroke-linecap="round"/><line x1="32" y1="44" x2="32" y2="52" stroke="#7C3AED" stroke-width="3"/></svg>`,
    "Water System": `<svg viewBox="0 0 64 64" class="w-9 h-9"><path d="M32 10 C32 10 16 28 16 40 C16 49 23 56 32 56 C41 56 48 49 48 40 C48 28 32 10 32 10 Z" fill="#ECFEFF" stroke="#0891B2" stroke-width="3"/></svg>`,
    "Kitchen": `<svg viewBox="0 0 64 64" class="w-9 h-9"><rect x="12" y="20" width="40" height="32" rx="6" fill="#FFFBEB" stroke="#D97706" stroke-width="3"/><circle cx="24" cy="36" r="6" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/><line x1="38" y1="30" x2="46" y2="30" stroke="#D97706" stroke-width="3" stroke-linecap="round"/><line x1="38" y1="38" x2="46" y2="38" stroke="#D97706" stroke-width="3" stroke-linecap="round"/></svg>`,
    "Power & Solar": `<svg viewBox="0 0 64 64" class="w-9 h-9"><rect x="14" y="14" width="36" height="40" rx="6" fill="#FEF2F2" stroke="#DC2626" stroke-width="3"/><path d="M34 22 L25 35 H33 L30 46 L39 33 H31 Z" fill="#DC2626"/></svg>`,
    "General": `<svg viewBox="0 0 64 64" class="w-9 h-9"><rect x="14" y="14" width="36" height="36" rx="8" fill="#FEF2F2" stroke="#DC2626" stroke-width="3"/><circle cx="32" cy="32" r="7" fill="#FCA5A5" stroke="#DC2626" stroke-width="2.5"/></svg>`
  };
  return map[cat] || map["General"];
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
window._fbDeleteChatMsg = null;
window._fbMarkChatSeen = null;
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
  if (typeof window.refreshAllUI === 'function') window.refreshAllUI();
  if (typeof window._fbSaveState === 'function') await window._fbSaveState(window.appState);
};

window.openModal = (title, html) => {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalBackdrop').classList.remove('hidden');
};
window.closeModal = () => document.getElementById('modalBackdrop').classList.add('hidden');

// ==================== iOS SAFARI COMPATIBLE PDF & PHOTO VIEWER + DOWNLOAD ====================
window.triggerDirectDownload = (url, fileName = 'Yang_Family_File') => {
  if (!url || url === '#') return;
  const driveId = window.extractDriveFileId(url);
  if (url.startsWith('data:')) {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }
  const dlUrl = driveId ? `https://drive.google.com/uc?export=download&id=${driveId}` : url;
  window.open(dlUrl, '_blank', 'noopener,noreferrer');
};

window.openFileViewer = (url, title = 'Document / Photo') => {
  if (!url || url === '#') return;
  const driveId = window.extractDriveFileId(url);
  const isPdf = /\.pdf$/i.test(title) || /\.pdf$/i.test(url) || url.startsWith('data:application/pdf') || /\/file\/d\//.test(url);

  if (isPdf) {
    // Use Google Docs gview + Drive preview so iPhone Safari PWA renders PDF reliably
    const rawDriveFile = driveId ? `https://drive.google.com/uc?export=download&id=${driveId}` : url;
    const gviewSrc = driveId
      ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(rawDriveFile)}`
      : url;
    const driveViewUrl = driveId ? `https://drive.google.com/file/d/${driveId}/view` : url;
    const dlUrl = driveId ? `https://drive.google.com/uc?export=download&id=${driveId}` : url;

    window.openModal(`📕 ${title}`, `
      <div class="bg-gray-100 rounded-2xl overflow-hidden border border-gray-200 h-[56dvh] relative">
        <iframe src="${gviewSrc}" class="w-full h-full border-0"></iframe>
      </div>
      <p class="text-[10px] text-gray-500 text-center">PDF စာမျက်နှာ မပေါ်ပါက အောက်ပါ <b>Open PDF</b> သို့မဟုတ် <b>Download PDF</b> ကို နှိပ်ဖွင့်ပါ</p>
      <div class="grid grid-cols-2 gap-2 pt-1">
        <a href="${driveViewUrl}" target="_blank" rel="noopener noreferrer" class="py-2.5 rounded-xl bg-gray-900 text-white font-bold text-center">↗ Open PDF</a>
        <a href="${dlUrl}" target="_blank" rel="noopener noreferrer" class="py-2.5 rounded-xl bg-red-600 text-white font-bold text-center">⬇ Download PDF</a>
      </div>
    `);
  } else {
    const fixedUrl = window.fixDriveUrl(url, false);
    const dlUrl = window.getDriveDownloadUrl(url);
    window.openModal(`🖼️ ${title}`, `
      <div class="bg-gray-900 rounded-2xl overflow-hidden flex items-center justify-center p-2">
        <img src="${fixedUrl}" referrerpolicy="no-referrer" class="max-h-[60dvh] w-auto object-contain rounded-xl" />
      </div>
      <div class="grid grid-cols-2 gap-2 pt-2">
        <a href="${fixedUrl}" target="_blank" rel="noopener noreferrer" class="py-2.5 rounded-xl bg-gray-100 text-gray-800 font-bold text-center">Open Full</a>
        <a href="${dlUrl}" download="${title.replace(/[^a-z0-9.]/gi, '_')}.jpg" target="_blank" rel="noopener noreferrer" class="py-2.5 rounded-xl bg-red-600 text-white font-bold text-center">⬇ Download</a>
      </div>
    `);
  }
};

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

function compressImageToDataUrl(file, maxDim = 640, quality = 0.68) {
  return new Promise((resolve) => {
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      const canvas = document.createElement('canvas');
      let w = img.width, h = img.height;
      if (w > h && w > maxDim) { h = Math.round(h * (maxDim / w)); w = maxDim; }
      else if (h >= w && h > maxDim) { w = Math.round(w * (maxDim / h)); h = maxDim; }
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(null);
    img.src = objUrl;
  });
}

window.uploadFileOrCompress = async (file, folder) => {
  if (!file) return '';
  const isImage = file.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);
  const isAvatar = folder === 'Avatars';
  window.showPushBanner('Uploading...', `${file.name} ကို သိမ်းဆည်းနေပါသည်...`);

  if (isImage && isAvatar) {
    const avatarDataUrl = await compressImageToDataUrl(file, 200, 0.72);
    if (avatarDataUrl) {
      window.showPushBanner('Profile Updated', 'Profile ပုံ အသစ်ပြောင်းလဲပြီးပါပြီ');
      return avatarDataUrl;
    }
  }

  if (isImage) {
    // Compact 640px (~40KB) so it NEVER exceeds Firestore size limits even when saved directly
    const compressedDataUrl = await compressImageToDataUrl(file, 640, 0.68);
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
          window.showPushBanner('Uploaded ✓', 'Google Drive သို့ ပုံတင်ပြီးပါပြီ');
          return window.fixDriveUrl(data.url, false);
        }
      } catch (e) {}
    }
    if (compressedDataUrl) {
      window.showPushBanner('Saved ✓', 'ပုံသိမ်းဆည်းပြီးပါပြီ');
      return compressedDataUrl;
    }
  }

  // PDF & Documents -> Upload to Google Drive via Apps Script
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
        body: JSON.stringify({
          action: 'upload',
          folder,
          fileName: file.name,
          mimeType: file.type || 'application/pdf',
          base64
        })
      });
      const data = await res.json();
      if (data?.url) {
        window.showPushBanner('Uploaded ✓', 'Google Drive သို့ PDF တင်ပြီးပါပြီ');
        return window.fixDriveUrl(data.url, true);
      }
    } catch (e) {}
  }

  window.showPushBanner('Apps Script Needed', 'PDF ဖိုင်တင်ရန် Admin Settings ထဲတွင် Google Apps Script URL အရင်ထည့်ပါ');
  return '#';
};
