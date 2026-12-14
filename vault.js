let currentVaultTab = 'tree';
let applianceViewMode = 'space'; // 'space' or 'type'
let activePersonDocTab = 'ALL';

// ==================== VAULT SECURITY LOCK (FACE ID + 4-DIGIT PIN) ====================
window._vaultUnlockedUntil = 0;
let _vaultPinBuf = '';
let _pendingVaultAction = null;

window.isVaultUnlocked = () => Date.now() < (window._vaultUnlockedUntil || 0);

window.lockVaultNow = () => {
  window._vaultUnlockedUntil = 0;
  window.showPushBanner('🔒 Vault Locked', 'Family Vault ကို လုံခြုံရေးလော့ခ်ချလိုက်ပါပြီ');
  if (typeof window.navigate === 'function') window.navigate('home');
};

function _grantVaultAccess() {
  window._vaultUnlockedUntil = Date.now() + 10 * 60 * 1000;
  _vaultPinBuf = '';
  window.closeModal();
  const fn = _pendingVaultAction;
  _pendingVaultAction = null;
  if (typeof fn === 'function') fn();
}

function _bufToB64Url(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function _b64UrlToBuf(b64) {
  const pad = b64.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(pad);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr.buffer;
}

window.unlockVaultWithFaceId = async () => {
  const errEl = document.getElementById('vaultLockErr');
  if (!window.PublicKeyCredential) {
    if (errEl) { errEl.textContent = 'ဤ Browser တွင် Face ID မရနိုင်ပါ — ဂဏန်း ၄ လုံး PIN ဖြင့် ဖွင့်ပါ'; errEl.classList.remove('hidden'); }
    return;
  }
  const savedCredId = localStorage.getItem('yang_vault_faceid_cred');
  if (!savedCredId) {
    if (errEl) {
      errEl.textContent = 'Face ID မချိတ်ရသေးပါ — အောက်တွင် PIN အရင်ရိုက်ထည့်ပြီး Face ID ဖွင့်ထားနိုင်ပါသည်';
      errEl.classList.remove('hidden');
    }
    return;
  }
  try {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [{ id: _b64UrlToBuf(savedCredId), type: 'public-key', transports: ['internal'] }],
        userVerification: 'required',
        timeout: 60000
      }
    });
    _grantVaultAccess();
  } catch (e) {
    if (errEl) { errEl.textContent = 'Face ID မအောင်မြင်ပါ — PIN ဖြင့် ဖွင့်နိုင်ပါသည်'; errEl.classList.remove('hidden'); }
  }
};

window.registerVaultFaceId = async () => {
  try {
    if (!window.PublicKeyCredential) {
      window.showPushBanner('Not Supported', 'Safari Home Screen App မှ ဖွင့်မှ Face ID အသုံးပြုနိုင်ပါမည်');
      return;
    }
    const avail = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    if (!avail) {
      window.showPushBanner('Face ID Unavailable', 'ဖုန်း Settings ထဲတွင် Face ID ဖွင့်ထားကြောင်း စစ်ဆေးပါ');
      return;
    }
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const userId = new TextEncoder().encode(window.currentUser?.id || 'yang-vault-user');
    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: '楊家 Yang Family Vault', id: window.location.hostname },
        user: {
          id: userId,
          name: window.currentUser?.nick || 'Member',
          displayName: window.currentUser?.name || 'Yang Family Member'
        },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
        timeout: 60000
      }
    });
    if (cred && cred.rawId) {
      localStorage.setItem('yang_vault_faceid_cred', _bufToB64Url(cred.rawId));
      window.showPushBanner('👤 Face ID Enabled!', 'နောက်တစ်ကြိမ် Vault ဝင်လျှင် Face ID ဖြင့် တန်းဖွင့်နိုင်ပါပြီ');
      if (typeof window.renderVaultTab === 'function') window.renderVaultTab();
    }
  } catch (e) {
    window.showPushBanner('Face ID Cancelled', 'Face ID ချိတ်ဆက်မှု မပြီးမြောက်ပါ');
  }
};

window.openChangeVaultPinModal = () => {
  window.openModal('🔑 Change Vault PIN', `
    <p class="text-gray-600">Vault ဖွင့်ရန်နှင့် Download လုပ်ရန် ဂဏန်း ၄ လုံး PIN အသစ် သတ်မှတ်ပါ—</p>
    <input id="inpNewVaultPin" type="tel" maxlength="4" pattern="[0-9]*" placeholder="ဥပမာ - 8888" class="w-full border border-gray-300 rounded-xl p-3 text-center text-lg tracking-widest font-black" />
    <button onclick="saveNewVaultPin()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save New Vault PIN</button>
  `);
};

window.saveNewVaultPin = async () => {
  const val = (document.getElementById('inpNewVaultPin').value || '').trim();
  if (!/^\d{4}$/.test(val)) {
    window.showPushBanner('Invalid PIN', 'ဂဏန်း ၄ လုံး တိတိ ရိုက်ထည့်ပါ');
    return;
  }
  window.appState.vaultPin = val;
  await window.saveState();
  window.closeModal();
  window.showPushBanner('PIN Updated', 'Vault Security PIN အသစ် ပြောင်းလဲပြီးပါပြီ');
};

window.pressVaultPin = (d) => {
  if (_vaultPinBuf.length >= 4) return;
  _vaultPinBuf += d;
  document.querySelectorAll('.vpin-dot').forEach((dot, i) => dot.classList.toggle('bg-red-600', i < _vaultPinBuf.length));

  if (_vaultPinBuf.length === 4) {
    const correctPin = String(window.appState?.vaultPin || '8888');
    if (_vaultPinBuf === correctPin) {
      _grantVaultAccess();
    } else {
      const errEl = document.getElementById('vaultLockErr');
      if (errEl) {
        errEl.textContent = 'Vault PIN မှားယွင်းနေပါသည် (Default: 8888)';
        errEl.classList.remove('hidden');
      }
      setTimeout(() => {
        _vaultPinBuf = '';
        document.querySelectorAll('.vpin-dot').forEach(dot => dot.classList.remove('bg-red-600'));
      }, 450);
    }
  }
};
window.delVaultPin = () => {
  _vaultPinBuf = _vaultPinBuf.slice(0, -1);
  document.querySelectorAll('.vpin-dot').forEach((dot, i) => dot.classList.toggle('bg-red-600', i < _vaultPinBuf.length));
};
window.clearVaultPin = () => {
  _vaultPinBuf = '';
  document.querySelectorAll('.vpin-dot').forEach(dot => dot.classList.remove('bg-red-600'));
};

window.requireVaultUnlock = (onSuccess) => {
  if (window.isVaultUnlocked()) {
    if (typeof onSuccess === 'function') onSuccess();
    return;
  }
  _pendingVaultAction = onSuccess;
  _vaultPinBuf = '';
  const hasFaceId = Boolean(localStorage.getItem('yang_vault_faceid_cred'));

  window.openModal('🔐 Family Vault Security Lock', `
    <div class="text-center space-y-2">
      <div class="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-2xl mx-auto">🛡️</div>
      <p class="text-xs font-bold text-gray-800">Vault စာရွက်စာတမ်းများ ကြည့်ရှုရန် / Download လုပ်ရန် Face ID သို့မဟုတ် ဂဏန်း ၄ လုံး PIN ဖြင့် ဖွင့်ပါ</p>
    </div>

    ${hasFaceId ? `
      <button type="button" onclick="unlockVaultWithFaceId()" class="w-full py-3 rounded-2xl bg-gray-900 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm">
        <span>👤</span><span>Face ID ဖြင့် ဖွင့်မည်</span>
      </button>
    ` : ''}

    <div class="flex justify-center gap-3 py-1">
      <div class="vpin-dot w-3.5 h-3.5 rounded-full border-2 border-red-600"></div>
      <div class="vpin-dot w-3.5 h-3.5 rounded-full border-2 border-red-600"></div>
      <div class="vpin-dot w-3.5 h-3.5 rounded-full border-2 border-red-600"></div>
      <div class="vpin-dot w-3.5 h-3.5 rounded-full border-2 border-red-600"></div>
    </div>

    <div class="grid grid-cols-3 gap-2 max-w-[240px] mx-auto">
      <button type="button" onclick="pressVaultPin('1')" class="h-11 rounded-2xl bg-gray-50 font-bold text-base border border-gray-200">1</button>
      <button type="button" onclick="pressVaultPin('2')" class="h-11 rounded-2xl bg-gray-50 font-bold text-base border border-gray-200">2</button>
      <button type="button" onclick="pressVaultPin('3')" class="h-11 rounded-2xl bg-gray-50 font-bold text-base border border-gray-200">3</button>
      <button type="button" onclick="pressVaultPin('4')" class="h-11 rounded-2xl bg-gray-50 font-bold text-base border border-gray-200">4</button>
      <button type="button" onclick="pressVaultPin('5')" class="h-11 rounded-2xl bg-gray-50 font-bold text-base border border-gray-200">5</button>
      <button type="button" onclick="pressVaultPin('6')" class="h-11 rounded-2xl bg-gray-50 font-bold text-base border border-gray-200">6</button>
      <button type="button" onclick="pressVaultPin('7')" class="h-11 rounded-2xl bg-gray-50 font-bold text-base border border-gray-200">7</button>
      <button type="button" onclick="pressVaultPin('8')" class="h-11 rounded-2xl bg-gray-50 font-bold text-base border border-gray-200">8</button>
      <button type="button" onclick="pressVaultPin('9')" class="h-11 rounded-2xl bg-gray-50 font-bold text-base border border-gray-200">9</button>
      <button type="button" onclick="clearVaultPin()" class="h-11 rounded-2xl bg-red-50 font-bold text-[11px] text-red-600">Clear</button>
      <button type="button" onclick="pressVaultPin('0')" class="h-11 rounded-2xl bg-gray-50 font-bold text-base border border-gray-200">0</button>
      <button type="button" onclick="delVaultPin()" class="h-11 rounded-2xl bg-gray-100 font-bold text-sm text-gray-700">⌫</button>
    </div>

    <p id="vaultLockErr" class="text-[11px] text-red-600 font-bold text-center hidden"></p>
    <p class="text-[10px] text-gray-400 text-center">Default Vault PIN: 8888 (Vault ထဲရောက်လျှင် PIN ပြောင်းနိုင်ပြီး Face ID ဖွင့်နိုင်ပါသည်)</p>
  `);
};

window.secureVaultDownload = (url, fileName = 'Yang_Family_File') => {
  if (!url || url === '#') return;
  window.requireVaultUnlock(() => {
    if (typeof window.triggerDirectDownload === 'function') {
      window.triggerDirectDownload(url, fileName);
    } else {
      window.open(url, '_blank');
    }
  });
};

// ==================== HELPERS ====================
function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function daysUntil(dateStr) {
  if (!dateStr) return 9999;
  const target = new Date(dateStr).getTime();
  if (isNaN(target)) return 9999;
  return Math.ceil((target - Date.now()) / 86400000);
}

function ensureVaultArrays() {
  if (!window.appState) window.appState = {};
  if (!Array.isArray(window.appState.sharedDocs)) {
    window.appState.sharedDocs = [
      { id: 'sd1', category: 'သန်းခေါင်စာရင်း (Household List)', files: [] },
      { id: 'sd2', category: 'လက်ထပ်စာချုပ်များ (Marriage Certificates)', files: [] }
    ];
  }
  if (!Array.isArray(window.appState.spaces)) {
    window.appState.spaces = ['Living Room', 'Master Bedroom', 'Kitchen'];
  }
  if (!Array.isArray(window.appState.members)) window.appState.members = [];
  if (!Array.isArray(window.appState.properties)) window.appState.properties = [];
  if (!Array.isArray(window.appState.vehicles)) window.appState.vehicles = [];
  if (!Array.isArray(window.appState.appliances)) window.appState.appliances = [];
}

function previewUrlSafe(url, title) {
  if (!url || url === '#') return;
  window.requireVaultUnlock(() => {
    if (typeof window.openFileViewer === 'function') {
      window.openFileViewer(url, title);
    } else {
      window.open(url, '_blank');
    }
  });
}

window.viewSharedDocFile = (sIdx, fIdx) => {
  const f = window.appState.sharedDocs?.[sIdx]?.files?.[fIdx];
  if (f) previewUrlSafe(f.url, f.name);
};
window.dlSharedDocFile = (sIdx, fIdx) => {
  const f = window.appState.sharedDocs?.[sIdx]?.files?.[fIdx];
  if (f) window.secureVaultDownload(f.url, f.name);
};
window.viewMemberDocFile = (mId, dIdx) => {
  const m = window.appState.members.find(x => x.id === mId);
  const d = m?.docs?.[dIdx];
  if (d) previewUrlSafe(d.url, `${d.category} - ${m.nick} (${d.name})`);
};
window.dlMemberDocFile = (mId, dIdx) => {
  const m = window.appState.members.find(x => x.id === mId);
  const d = m?.docs?.[dIdx];
  if (d) window.secureVaultDownload(d.url, d.name);
};
window.viewPropDocFile = (pIdx, dIdx) => {
  const d = window.appState.properties?.[pIdx]?.docs?.[dIdx];
  if (d) previewUrlSafe(d.url, d.name);
};
window.dlPropDocFile = (pIdx, dIdx) => {
  const d = window.appState.properties?.[pIdx]?.docs?.[dIdx];
  if (d) window.secureVaultDownload(d.url, d.name);
};
window.viewVehAsset = (vIdx, kind) => {
  const v = window.appState.vehicles?.[vIdx];
  if (!v) return;
  if (kind === 'photo') previewUrlSafe(v.photo, `${v.name} (${v.plate})`);
  else if (kind === 'wheel') previewUrlSafe(v.wheelTaxUrl, `Wheel Tax - ${v.plate}`);
  else if (kind === 'ins') previewUrlSafe(v.insuranceUrl, `Insurance - ${v.plate}`);
};
window.viewAppAsset = (aIdx, kind) => {
  const a = window.appState.appliances?.[aIdx];
  if (!a) return;
  if (kind === 'voucher') previewUrlSafe(a.voucherUrl, `Voucher - ${a.name}`);
  else if (kind === 'warranty') previewUrlSafe(a.warrantyCardUrl, `Warranty - ${a.name}`);
};

window.toggleAcc = (id) => {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('open');
};

// ==================== 1. LIST PAGE (URGENT REMINDERS) ====================
window.renderListPage = () => {
  ensureVaultArrays();
  const listAppEl = document.getElementById('list-app-items');
  const listVehEl = document.getElementById('list-veh-items');
  const listDocEl = document.getElementById('list-doc-items');
  if (!listAppEl || !listVehEl || !listDocEl) return;

  const acItems = window.appState.appliances
    .map((a, idx) => ({ ...a, idx, days: daysUntil(a.nextMaint) }))
    .filter(a => a.category === 'Air-Con' || /air|ac|daikin|gree|midea/i.test(a.name || ''))
    .map(a => ({ ...a, urgent: a.days <= 30 }));

  const urgentAppCount = acItems.filter(x => x.urgent).length;
  const badgeApp = document.getElementById('badge-app');
  if (badgeApp) badgeApp.textContent = urgentAppCount ? `Due (${urgentAppCount})` : `${acItems.length} OK`;

  listAppEl.innerHTML = `
    <button onclick="openBulkAirConModal()" class="w-full py-2.5 rounded-2xl bg-red-600 text-white font-bold text-xs shadow-xs">
      🔧 Air-Con Maintenance စစ်ဆေးရန် (${acItems.length} လုံး)
    </button>
    ${acItems.map(a => `
      <div class="bg-white border ${a.urgent ? 'border-red-300' : 'border-gray-200'} rounded-2xl p-3 flex items-center justify-between gap-2">
        <div>
          <p class="text-xs font-extrabold text-gray-900">${escHtml(a.name)} <span class="text-gray-400">(${escHtml(a.space || 'Living Room')})</span></p>
          <p class="text-[11px] ${a.urgent ? 'text-red-600 font-bold' : 'text-gray-500'}">Next Service: ${escHtml(a.nextMaint || 'Not set')} (${a.days < 9000 ? a.days + ' days' : '-'})</p>
        </div>
        <button onclick="editListDate(${a.idx})" class="px-2.5 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-[11px] font-bold shrink-0">Edit</button>
      </div>
    `).join('')}
  `;

  const vehDocs = [];
  window.appState.vehicles.forEach((v, vIdx) => {
    if (v.wheelTaxDue) {
      const d = daysUntil(v.wheelTaxDue);
      vehDocs.push({ vName: `${v.name} (${v.plate})`, vIdx, kind: 'wheel', name: 'Wheel Tax (ဝှီးတက်)', due: v.wheelTaxDue, days: d, urgent: d <= 90 });
    }
    if (v.insuranceDue) {
      const d = daysUntil(v.insuranceDue);
      vehDocs.push({ vName: `${v.name} (${v.plate})`, vIdx, kind: 'ins', name: 'Insurance (အာမခံ)', due: v.insuranceDue, days: d, urgent: d <= 30 });
    }
  });
  const urgentVehCount = vehDocs.filter(x => x.urgent).length;
  const badgeVeh = document.getElementById('badge-veh');
  if (badgeVeh) badgeVeh.textContent = urgentVehCount ? `Due (${urgentVehCount})` : `${vehDocs.length} OK`;

  listVehEl.innerHTML = vehDocs.map(vd => `
    <div class="bg-white border ${vd.urgent ? 'border-red-300' : 'border-gray-200'} rounded-2xl p-3 flex items-center justify-between gap-2">
      <div>
        <p class="text-xs font-extrabold text-gray-900">${escHtml(vd.vName)} • ${escHtml(vd.name)}</p>
        <p class="text-[11px] ${vd.urgent ? 'text-red-600 font-bold' : 'text-gray-500'}">Due: ${escHtml(vd.due)} (${vd.days} days left)</p>
      </div>
      <div class="flex gap-1.5 shrink-0">
        <button onclick="editVehListDate(${vd.vIdx}, '${vd.kind}')" class="px-2.5 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-[11px] font-bold">Edit</button>
        <button onclick="markVehListDone(${vd.vIdx}, '${vd.kind}')" class="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold">✓ Done</button>
      </div>
    </div>
  `).join('') || '<p class="text-xs text-gray-400 text-center py-2">No vehicle renewals</p>';

  const myFamCode = window.currentUser?.fam || 'FAM-04';
  const orderedMembers = [...window.appState.members].sort((a, b) => {
    const score = (m) => m.fam === myFamCode ? 1 : (m.fam === 'FAM-01' ? 2 : 3);
    return score(a) - score(b);
  });

  const docRows = [];
  orderedMembers.forEach(m => {
    if (m.passportExp) {
      const days = daysUntil(m.passportExp);
      const months = +(days / 30).toFixed(1);
      const warn7 = days <= 215;
      docRows.push({
        mId: m.id, kind: 'passport', label: `${m.nick} (${m.fam}) • Passport`,
        date: m.passportExp, urgent: warn7,
        note: warn7 ? `⚠️ ${months} လသာကျန် (၆ လကျန်လျှင် ခရီးသွားမရပါ)` : `${months} months remaining`
      });
    }
    if (m.licenseExp) {
      const days = daysUntil(m.licenseExp);
      const warn = days <= 90;
      docRows.push({
        mId: m.id, kind: 'license', label: `${m.nick} (${m.fam}) • Driving License`,
        date: m.licenseExp, urgent: warn,
        note: warn ? `⚠️ ${days} ရက်အတွင်း သက်တမ်းတိုးရန်` : `${days} days remaining`
      });
    }
  });

  const urgentDocCount = docRows.filter(x => x.urgent).length;
  const badgeDoc = document.getElementById('badge-doc');
  if (badgeDoc) badgeDoc.textContent = urgentDocCount ? `Renew (${urgentDocCount})` : `${docRows.length} OK`;

  listDocEl.innerHTML = docRows.map(r => `
    <div class="bg-white border ${r.urgent ? 'border-red-300' : 'border-gray-200'} rounded-2xl p-3 flex items-center justify-between gap-2">
      <div>
        <p class="text-xs font-extrabold text-gray-900">${escHtml(r.label)}</p>
        <p class="text-[11px] ${r.urgent ? 'text-red-600 font-bold' : 'text-gray-500'}">${escHtml(r.date)} • ${escHtml(r.note)}</p>
      </div>
      <button onclick="editMemberDocDate('${r.mId}', '${r.kind}', '${r.date}')" class="px-2.5 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-[11px] font-bold shrink-0">Edit</button>
    </div>
  `).join('');

  const homeBadge = document.getElementById('homeListBadge');
  if (homeBadge) homeBadge.textContent = urgentAppCount + urgentVehCount + urgentDocCount;
};

window.editListDate = (i1) => {
  const cur = window.appState.appliances[i1]?.nextMaint || '';
  window.openModal('Update Maintenance Date', `
    <input id="inpNewDue" type="date" value="${cur}" class="w-full border border-gray-300 rounded-xl p-3 text-sm font-bold" />
    <button onclick="saveListDate(${i1})" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Date</button>
  `);
};
window.saveListDate = async (i1) => {
  const val = document.getElementById('inpNewDue').value;
  if (val && window.appState.appliances[i1]) {
    window.appState.appliances[i1].nextMaint = val;
    await window.saveState();
  }
  window.closeModal();
};

window.editVehListDate = (vIdx, kind) => {
  const v = window.appState.vehicles[vIdx];
  if (!v) return;
  const cur = kind === 'wheel' ? v.wheelTaxDue : v.insuranceDue;
  window.openModal(`Update ${kind === 'wheel' ? 'Wheel Tax' : 'Insurance'} Due Date`, `
    <input id="inpVehNewDue" type="date" value="${cur || ''}" class="w-full border border-gray-300 rounded-xl p-3 text-sm font-bold" />
    <button onclick="saveVehListDate(${vIdx}, '${kind}')" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Date</button>
  `);
};
window.saveVehListDate = async (vIdx, kind) => {
  const val = document.getElementById('inpVehNewDue').value;
  if (val && window.appState.vehicles[vIdx]) {
    if (kind === 'wheel') window.appState.vehicles[vIdx].wheelTaxDue = val;
    else window.appState.vehicles[vIdx].insuranceDue = val;
    await window.saveState();
  }
  window.closeModal();
};
window.markVehListDone = async (vIdx, kind) => {
  const v = window.appState.vehicles[vIdx];
  if (!v) return;
  const base = new Date();
  base.setFullYear(base.getFullYear() + 1);
  const nextStr = base.toISOString().split('T')[0];
  if (kind === 'wheel') v.wheelTaxDue = nextStr;
  else v.insuranceDue = nextStr;
  if (typeof window.broadcastFamilyPush === 'function') {
    window.broadcastFamilyPush('Vehicle Renewed', `${v.name} (${v.plate}) ${kind === 'wheel' ? 'Wheel Tax' : 'Insurance'} သက်တမ်းတိုးပြီးပါပြီ`);
  }
  await window.saveState();
};

window.editMemberDocDate = (mId, kind, cur) => {
  window.openModal('Update Expiry Date', `
    <input id="inpMemDocDate" type="date" value="${cur}" class="w-full border border-gray-300 rounded-xl p-3 text-sm font-bold" />
    <button onclick="saveMemberDocDate('${mId}', '${kind}')" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save</button>
  `);
};
window.saveMemberDocDate = async (mId, kind) => {
  const val = document.getElementById('inpMemDocDate').value;
  const m = window.appState.members.find(x => x.id === mId);
  if (m && val) {
    if (kind === 'passport') m.passportExp = val;
    else m.licenseExp = val;
    await window.saveState();
  }
  window.closeModal();
};

// ==================== 2. FAMILY VAULT TABS ====================
window.setVaultTab = (tab) => {
  currentVaultTab = tab;
  document.querySelectorAll('.vtab-btn').forEach(b => {
    const active = b.dataset.vtab === tab;
    b.classList.toggle('bg-red-600', active);
    b.classList.toggle('text-white', active);
    b.classList.toggle('bg-gray-100', !active);
    b.classList.toggle('text-gray-700', !active);
  });
  window.renderVaultTab();
};

window.renderVaultTab = () => {
  ensureVaultArrays();
  const box = document.getElementById('vaultContent');
  if (!box) return;
  const searchInput = document.getElementById('vaultSearch');
  const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
  const hasFaceId = Boolean(localStorage.getItem('yang_vault_faceid_cred'));

  const securityBar = `
    <div class="flex items-center justify-between bg-gray-900 text-white px-3 py-2 rounded-2xl text-[10px]">
      <span class="font-bold text-emerald-400">🔓 Vault Unlocked</span>
      <div class="flex items-center gap-1.5">
        <button onclick="registerVaultFaceId()" class="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">${hasFaceId ? '👤 Face ID Ready' : '+ Face ID'}</button>
        <button onclick="openChangeVaultPinModal()" class="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-bold">🔑 PIN</button>
        <button onclick="lockVaultNow()" class="px-2 py-1 rounded-lg bg-red-600 font-bold">🔒 Lock</button>
      </div>
    </div>
  `;

  // TAB 1: FAMILY TREE
  if (currentVaultTab === 'tree') {
    const sharedHtml = window.appState.sharedDocs.map((sd, sIdx) => `
      <div class="bg-white border border-red-200 rounded-2xl p-3 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs font-extrabold text-red-700">📂 ${escHtml(sd.category)}</p>
          <label class="px-2.5 py-1 rounded-xl bg-red-600 text-white text-[10px] font-bold cursor-pointer shrink-0">
            + Upload Photo / PDF
            <input type="file" accept="image/*,.pdf,application/pdf" class="hidden" onchange="uploadSharedDocFile(event, ${sIdx})" />
          </label>
        </div>
        <div class="space-y-1.5">
          ${(sd.files || []).map((f, fIdx) => `
            <div class="flex items-center justify-between bg-gray-50 px-2.5 py-2 rounded-xl border border-gray-100 gap-2">
              <button onclick="viewSharedDocFile(${sIdx}, ${fIdx})" class="text-[11px] font-bold text-gray-800 hover:text-red-600 truncate text-left flex-1">
                ${/\.pdf$/i.test(f.name) ? '📕' : '🖼️'} ${escHtml(f.name)}
              </button>
              <div class="flex items-center gap-1.5 shrink-0">
                <button onclick="viewSharedDocFile(${sIdx}, ${fIdx})" class="px-2 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-bold">View</button>
                <button onclick="dlSharedDocFile(${sIdx}, ${fIdx})" class="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold">⬇</button>
                <button onclick="deleteSharedDocFile(${sIdx}, ${fIdx})" class="px-1.5 py-1 rounded-lg bg-gray-200 text-gray-600 text-[10px] font-bold">✕</button>
              </div>
            </div>
          `).join('') || '<p class="text-[11px] text-gray-400">ဖိုင် မတင်ရသေးပါ (Photo သို့မဟုတ် PDF တင်နိုင်ပါသည်)</p>'}
        </div>
      </div>
    `).join('');

    const filteredMembers = window.appState.members.filter(m =>
      !q || (m.name || '').toLowerCase().includes(q) || (m.nick || '').toLowerCase().includes(q) || (m.fam || '').toLowerCase().includes(q)
    );

    box.innerHTML = securityBar + `
      <div class="bg-red-50/80 border border-red-200 rounded-3xl p-3.5 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h3 class="text-xs font-black text-red-800">👨‍👩‍👧‍👦 မိသားစုဘုံဖိုင်များ (Shared Family Docs)</h3>
            <p class="text-[10px] text-red-600/80">အားလုံးနှင့်သက်ဆိုင်သော ဖိုင်များ ဝင်ကြည့်/Download လုပ်နိုင်သည်</p>
          </div>
          <button onclick="openAddSharedCategoryModal()" class="px-2.5 py-1.5 rounded-xl bg-white text-red-600 border border-red-200 text-[10px] font-extrabold shrink-0">+ Add Folder</button>
        </div>
        ${sharedHtml}
      </div>

      <p class="text-xs font-extrabold text-gray-700 pt-1 px-1">👤 တစ်ဦးချင်းစီ၏ ကိုယ်ပိုင်စာရွက်စာတမ်းများ (Personal Vault)</p>
      ${filteredMembers.map(m => `
        <div class="bg-white border border-gray-200 rounded-3xl p-3.5 flex items-center justify-between shadow-2xs">
          <div class="flex items-center gap-3 min-w-0">
            <button onclick="triggerAvatarUpload('${m.id}')" class="w-11 h-11 rounded-full bg-red-100 text-red-700 font-extrabold flex items-center justify-center overflow-hidden shrink-0 border border-red-200">
              ${m.avatar ? `<img src="${escHtml(window.fixDriveUrl(m.avatar))}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />` : escHtml((m.nick || 'Y')[0])}
            </button>
            <div class="min-w-0">
              <p class="text-xs font-extrabold text-gray-900 truncate">${escHtml(m.name)} <span class="text-red-600">(@${escHtml(m.nick)})</span></p>
              <p class="text-[11px] text-gray-500">${escHtml(m.fam)} • ${m.role === 'kid' ? 'Kid (PIN)' : escHtml(m.email || 'Email not set')}</p>
            </div>
          </div>
          <button onclick="openMemberDocsModal('${m.id}', 'ALL')" class="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 font-bold text-[11px] shrink-0">Docs (${(m.docs || []).length})</button>
        </div>
      `).join('')}
    `;
  }

  // TAB 2: HEALTH
  else if (currentVaultTab === 'health') {
    const myFamCode = window.currentUser?.fam || 'FAM-04';
    const myFam = window.appState.members.filter(m => m.fam === myFamCode);
    const others = window.appState.members.filter(m => m.fam !== myFamCode);
    box.innerHTML = securityBar + `
      <div class="bg-red-50 border border-red-200 rounded-2xl p-3">
        <p class="text-xs font-extrabold text-red-700 mb-2">🩺 My Family Health (${escHtml(myFamCode)} — Editable)</p>
        <div class="space-y-2">
          ${myFam.map(m => `
            <div class="bg-white rounded-2xl p-3 border border-red-100">
              <div class="flex justify-between items-center">
                <p class="text-xs font-extrabold text-gray-900">${escHtml(m.name)} (@${escHtml(m.nick)})</p>
                <button onclick="openEditHealthModal('${m.id}')" class="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold">Edit Health</button>
              </div>
              <p class="text-[11px] text-gray-600 mt-1">Blood: <b>${escHtml(m.blood || '-')}</b> • Allergy: <b>${escHtml(m.allergy || 'None')}</b></p>
              ${m.insurance ? `<p class="text-[11px] text-emerald-700 font-semibold">Insurance: ${escHtml(m.insurance)}</p>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
      <p class="text-xs font-extrabold text-gray-700 pt-1">Other Family Members (View Only)</p>
      ${others.map(m => `
        <div class="bg-white border border-gray-200 rounded-2xl p-3">
          <p class="text-xs font-bold text-gray-900">${escHtml(m.name)} (@${escHtml(m.nick)}) <span class="text-gray-400">• ${escHtml(m.fam)}</span></p>
          <p class="text-[11px] text-gray-600 mt-0.5">Blood: <b>${escHtml(m.blood || '-')}</b> • Allergy: <b>${escHtml(m.allergy || 'None')}</b></p>
        </div>
      `).join('')}
    `;
  }

  // TAB 3: PROPERTIES
  else if (currentVaultTab === 'properties') {
    const filteredProps = window.appState.properties.filter(p =>
      !q || (p.township || '').toLowerCase().includes(q) || (p.title || '').toLowerCase().includes(q)
    );
    box.innerHTML = securityBar + `
      <button onclick="openAddPropertyModal()" class="w-full py-2.5 rounded-2xl bg-red-600 text-white font-bold text-xs">+ Add Property / Land Grant</button>
      ${filteredProps.map((p, idx) => `
        <div class="bg-white border border-gray-200 rounded-3xl p-3.5 space-y-2">
          <div class="flex justify-between items-start">
            <div>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-600">${escHtml(p.township)}</span>
              <h4 class="text-xs font-extrabold text-gray-900 mt-1">${escHtml(p.title)}</h4>
            </div>
            <button onclick="deleteProperty(${idx})" class="text-gray-400 hover:text-red-600 text-xs font-bold">Delete</button>
          </div>
          <div class="space-y-1.5">
            ${(p.docs || []).map((d, dIdx) => `
              <div class="flex items-center justify-between bg-gray-50 px-2.5 py-1.5 rounded-xl">
                <button onclick="viewPropDocFile(${idx}, ${dIdx})" class="text-[11px] text-blue-600 font-bold underline truncate text-left">📄 ${escHtml(d.name)}</button>
                <button onclick="dlPropDocFile(${idx}, ${dIdx})" class="text-[10px] font-bold text-emerald-700 px-2">⬇</button>
              </div>
            `).join('')}
          </div>
          <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 text-gray-800 text-[11px] font-bold cursor-pointer">
            + Upload Grant (Photo / PDF)
            <input type="file" accept="image/*,.pdf,application/pdf" class="hidden" onchange="uploadPropertyDoc(event, ${idx})" />
          </label>
        </div>
      `).join('')}
    `;
  }

  // TAB 4: VEHICLES
  else if (currentVaultTab === 'vehicles') {
    const filteredVehs = window.appState.vehicles
      .map((v, idx) => ({ v, idx }))
      .filter(({ v }) => !q || (v.name || '').toLowerCase().includes(q) || (v.plate || '').toLowerCase().includes(q) || (v.owner || '').toLowerCase().includes(q));

    box.innerHTML = securityBar + `
      <button onclick="openAddVehicleModal()" class="w-full py-3 rounded-2xl bg-red-600 text-white font-bold text-xs shadow-sm">+ Add Vehicle</button>
      ${filteredVehs.map(({ v, idx }) => {
        const totalCost = (v.logs || []).reduce((s, l) => s + Number(l.cost || 0), 0);
        const isEv = (v.fuelType || 'EV') === 'EV';
        return `
          <div class="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-xs">
            <div class="relative h-36 bg-gray-100 overflow-hidden rounded-t-3xl">
              ${v.photo
                ? `<img src="${escHtml(window.fixDriveUrl(v.photo))}" referrerpolicy="no-referrer" onclick="viewVehAsset(${idx}, 'photo')" class="w-full h-full object-cover cursor-pointer" />`
                : `<div class="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 text-white flex flex-col items-center justify-center">
                     <span class="text-3xl">🚘</span>
                     <span class="text-[11px] text-gray-300 mt-1">No Vehicle Photo</span>
                   </div>`
              }
              <div class="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                <span class="px-2.5 py-1 rounded-xl text-[10px] font-black text-white shadow ${isEv ? 'bg-emerald-600' : 'bg-amber-600'}">${escHtml(v.fuelType || 'ICE')}</span>
                <span class="px-2.5 py-1 rounded-xl text-[10px] font-extrabold bg-black/70 text-white">👤 ${escHtml(v.owner || 'Family')}</span>
              </div>
              <label class="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-xl bg-white/90 text-gray-900 text-[10px] font-extrabold shadow cursor-pointer">
                📷 Photo
                <input type="file" accept="image/*" class="hidden" onchange="updateVehiclePhoto(event, ${idx})" />
              </label>
            </div>

            <div class="p-3.5 space-y-2.5">
              <div class="flex justify-between items-start">
                <div>
                  <h4 class="text-sm font-black text-gray-900">${escHtml(v.name)} <span class="text-red-600">• ${escHtml(v.plate)}</span></h4>
                  <p class="text-[11px] text-gray-500">Maintenance Total: <b>${totalCost.toLocaleString()} Ks</b></p>
                </div>
                <button onclick="deleteVehicle(${idx})" class="text-gray-400 hover:text-red-600 text-xs font-bold">Delete</button>
              </div>

              <div class="grid grid-cols-1 gap-1.5 bg-gray-50 p-2.5 rounded-2xl border border-gray-100">
                <div class="flex items-center justify-between text-[11px]">
                  <span class="font-bold text-gray-700">🪪 Wheel Tax: <b class="text-red-600">${escHtml(v.wheelTaxDue || 'Not set')}</b></span>
                  <div class="flex items-center gap-1">
                    ${v.wheelTaxUrl ? `<button onclick="viewVehAsset(${idx}, 'wheel')" class="px-2 py-0.5 rounded-lg bg-blue-100 text-blue-700 font-bold text-[10px]">View</button>` : ''}
                    <label class="px-2 py-0.5 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold text-[10px] cursor-pointer">
                      ${v.wheelTaxUrl ? 'Update' : '+ Photo'}
                      <input type="file" accept="image/*,.pdf,application/pdf" class="hidden" onchange="uploadVehSingleDoc(event, ${idx}, 'wheel')" />
                    </label>
                  </div>
                </div>
                <div class="flex items-center justify-between text-[11px]">
                  <span class="font-bold text-gray-700">🛡️ Insurance: <b class="text-red-600">${escHtml(v.insuranceDue || 'Not set')}</b></span>
                  <div class="flex items-center gap-1">
                    ${v.insuranceUrl ? `<button onclick="viewVehAsset(${idx}, 'ins')" class="px-2 py-0.5 rounded-lg bg-blue-100 text-blue-700 font-bold text-[10px]">View</button>` : ''}
                    <label class="px-2 py-0.5 rounded-lg bg-white border border-gray-200 text-gray-700 font-bold text-[10px] cursor-pointer">
                      ${v.insuranceUrl ? 'Update' : '+ Photo'}
                      <input type="file" accept="image/*,.pdf,application/pdf" class="hidden" onchange="uploadVehSingleDoc(event, ${idx}, 'ins')" />
                    </label>
                  </div>
                </div>
              </div>

              <div class="flex gap-2">
                <button onclick="openEditVehicleModal(${idx})" class="flex-1 py-2 rounded-xl bg-gray-100 text-gray-800 text-[11px] font-bold">✏️ Edit Details</button>
                <button onclick="openAddVehLog(${idx})" class="flex-1 py-2 rounded-xl bg-red-50 text-red-600 text-[11px] font-bold">+ Service Log</button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }

  // TAB 5: APPLIANCES
  else if (currentVaultTab === 'appliances') {
    const acCount = window.appState.appliances.filter(a => a.category === 'Air-Con' || /air|ac/i.test(a.name || '')).length;

    const topControls = securityBar + `
      <div class="grid grid-cols-2 gap-2">
        <button onclick="openCreateSpaceModal()" class="py-2.5 rounded-2xl bg-gray-900 text-white font-bold text-xs">+ Create Space</button>
        <button onclick="openAddApplianceModal()" class="py-2.5 rounded-2xl bg-red-600 text-white font-bold text-xs">+ Add Appliance</button>
      </div>
      <button onclick="openBulkAirConModal()" class="w-full py-2.5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 font-extrabold text-xs flex items-center justify-center gap-1.5">
        🔧 Air-Con Maintenance (${acCount} လုံး စစ်ဆေးမှတ်သားရန်)
      </button>
      <div class="grid grid-cols-2 bg-gray-100 p-1 rounded-xl text-[11px] font-bold">
        <button onclick="setApplianceViewMode('space')" class="py-1.5 rounded-lg ${applianceViewMode === 'space' ? 'bg-white text-red-600 shadow-2xs' : 'text-gray-500'}">🏠 By Space (အခန်းအလိုက်)</button>
        <button onclick="setApplianceViewMode('type')" class="py-1.5 rounded-lg ${applianceViewMode === 'type' ? 'bg-white text-red-600 shadow-2xs' : 'text-gray-500'}">📦 By Type (အမျိုးအစားအလိုက်)</button>
      </div>
    `;

    const renderSingleApplianceCard = (a, idx) => {
      const totalRep = (a.repairs || []).reduce((s, r) => s + Number(r.cost || 0), 0);
      const clipart = window.getApplianceClipart(a.category || a.name);
      let warrantyHtml = `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">No Warranty</span>`;
      if (a.hasWarranty && a.warrantyEnd) {
        const left = daysUntil(a.warrantyEnd);
        warrantyHtml = left > 0
          ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">🛡️ Warranty: ${escHtml(a.warrantyEnd)} (${left}d)</span>`
          : `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-600">Warranty Expired</span>`;
      }

      return `
        <div class="bg-white border border-gray-200 rounded-3xl p-3.5 space-y-2.5 shadow-2xs">
          <div class="flex items-start justify-between gap-2.5">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                ${clipart}
              </div>
              <div class="min-w-0">
                <h4 class="text-xs font-extrabold text-gray-900 truncate">${escHtml(a.name)}</h4>
                <p class="text-[10px] text-gray-500 mt-0.5">${escHtml(a.space || 'Living Room')} • ${escHtml(a.category || 'General')} • Bought: ${escHtml(a.buyDate || '-')}</p>
                <div class="mt-1 flex flex-wrap items-center gap-1">
                  ${warrantyHtml}
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800">Repair: ${totalRep.toLocaleString()} Ks</span>
                </div>
              </div>
            </div>
            <button onclick="deleteAppliance(${idx})" class="text-gray-300 hover:text-red-600 text-xs font-bold shrink-0">✕</button>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-0.5">
            <button onclick="openApplianceInfoModal(${idx})" class="py-1.5 rounded-xl bg-gray-100 text-gray-800 text-[11px] font-bold">ℹ️ Info & Voucher</button>
            <button onclick="openAddRepairModal(${idx})" class="py-1.5 rounded-xl bg-red-50 text-red-600 text-[11px] font-bold">+ Repair (${(a.repairs || []).length})</button>
          </div>
        </div>
      `;
    };

    const allApps = window.appState.appliances
      .map((a, idx) => ({ a, idx }))
      .filter(({ a }) => !q || (a.name || '').toLowerCase().includes(q) || (a.space || '').toLowerCase().includes(q) || (a.category || '').toLowerCase().includes(q));

    let groupedHtml = '';
    if (applianceViewMode === 'space') {
      const spaceNames = [...new Set([...window.appState.spaces, ...allApps.map(x => x.a.space || 'Living Room')])];
      groupedHtml = spaceNames.map(sp => {
        const items = allApps.filter(x => (x.a.space || 'Living Room') === sp);
        return `
          <div class="space-y-2 pt-1">
            <div class="flex items-center justify-between px-1">
              <h3 class="text-xs font-black text-gray-800">🏠 ${escHtml(sp)} (${items.length})</h3>
              <button onclick="openAddApplianceModal('${escHtml(sp)}')" class="text-[11px] font-bold text-red-600">+ Add here</button>
            </div>
            ${items.map(x => renderSingleApplianceCard(x.a, x.idx)).join('') || '<p class="text-[11px] text-gray-400 bg-white rounded-2xl p-3 text-center border border-dashed border-gray-200">ဤအခန်းတွင် ပစ္စည်း မထည့်ရသေးပါ</p>'}
          </div>
        `;
      }).join('');
    } else {
      const types = [...new Set(allApps.map(x => x.a.category || 'General'))];
      groupedHtml = types.map(tp => {
        const items = allApps.filter(x => (x.a.category || 'General') === tp);
        return `
          <div class="space-y-2 pt-1">
            <h3 class="text-xs font-black text-gray-800 px-1">📦 ${escHtml(tp)} (${items.length})</h3>
            ${items.map(x => renderSingleApplianceCard(x.a, x.idx)).join('')}
          </div>
        `;
      }).join('') || '<p class="text-xs text-gray-400 text-center py-4">ပစ္စည်း မထည့်ရသေးပါ</p>';
    }

    box.innerHTML = topControls + groupedHtml;
  }
};

window.setApplianceViewMode = (mode) => {
  applianceViewMode = mode;
  window.renderVaultTab();
};

// ==================== 3. SHARED FAMILY DOCS HANDLERS ====================
window.openAddSharedCategoryModal = () => {
  window.openModal('Add Shared Family Folder', `
    <input id="inpSharedCat" type="text" placeholder="ဥပမာ - ကားစာချုပ်များ / အမွေစာချုပ်" class="w-full border border-gray-300 rounded-xl p-3 text-xs font-bold" />
    <button onclick="saveSharedCategory()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Create Folder</button>
  `);
};
window.saveSharedCategory = async () => {
  const cat = document.getElementById('inpSharedCat').value.trim();
  if (cat) {
    ensureVaultArrays();
    window.appState.sharedDocs.push({ id: 'sd' + Date.now(), category: cat, files: [] });
    await window.saveState();
  }
  window.closeModal();
};
window.uploadSharedDocFile = async (e, sIdx) => {
  const file = e.target.files[0]; if (!file) return;
  const url = await window.uploadFileOrCompress(file, 'Shared_Family_Docs');
  window.appState.sharedDocs[sIdx].files = window.appState.sharedDocs[sIdx].files || [];
  window.appState.sharedDocs[sIdx].files.push({ name: file.name, url, uploadedAt: new Date().toISOString().split('T')[0] });
  await window.saveState();
};
window.deleteSharedDocFile = async (sIdx, fIdx) => {
  window.appState.sharedDocs[sIdx].files.splice(fIdx, 1);
  await window.saveState();
};

// ==================== 4. INDIVIDUAL MEMBER VAULT ====================
window.openMemberDocsModal = (mId, filterTab = 'ALL') => {
  activePersonDocTab = filterTab;
  const m = window.appState.members.find(x => x.id === mId);
  if (!m) return;

  const tabs = [
    { id: 'ALL', label: 'All' },
    { id: 'NRC', label: 'NRC (မှတ်ပုံတင်)' },
    { id: 'Smart Card', label: 'Smart Card (UID)' },
    { id: 'Passport', label: 'Passport' },
    { id: 'License', label: 'License' }
  ];

  const filteredDocs = (m.docs || []).map((d, idx) => ({ ...d, idx })).filter(d => {
    if (filterTab === 'ALL') return true;
    return (d.category || '').toLowerCase().includes(filterTab.toLowerCase());
  });

  const defaultCat = filterTab === 'Smart Card' ? 'Smart Card (UID ဓာတ်ပုံ)'
    : (filterTab === 'NRC' ? 'NRC (မှတ်ပုံတင်)'
    : (filterTab === 'Passport' ? 'Passport'
    : (filterTab === 'License' ? 'Driving License' : 'NRC (မှတ်ပုံတင်)')));

  window.openModal(`${m.nick} — Personal Vault`, `
    <div class="flex gap-1 overflow-x-auto no-scrollbar pb-1">
      ${tabs.map(t => `
        <button onclick="openMemberDocsModal('${mId}', '${t.id}')" class="px-2.5 py-1.5 rounded-full text-[10px] font-extrabold shrink-0 ${filterTab === t.id ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600'}">
          ${t.label}
        </button>
      `).join('')}
    </div>

    <div class="space-y-2 max-h-56 overflow-y-auto">
      ${filteredDocs.map(d => `
        <div class="flex items-center justify-between bg-gray-50 p-2.5 rounded-xl border border-gray-100 gap-2">
          <button onclick="viewMemberDocFile('${mId}', ${d.idx})" class="text-xs font-bold text-gray-900 hover:text-red-600 truncate text-left flex-1">
            ${/\.pdf$/i.test(d.name) ? '📕' : '🖼️'} <b>${escHtml(d.category)}:</b> ${escHtml(d.name)}
          </button>
          <div class="flex items-center gap-1 shrink-0">
            <button onclick="viewMemberDocFile('${mId}', ${d.idx})" class="px-2 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-bold">View</button>
            <button onclick="dlMemberDocFile('${mId}', ${d.idx})" class="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold">⬇</button>
            <button onclick="deleteMemberDoc('${mId}', ${d.idx})" class="px-1.5 py-1 rounded-lg bg-gray-200 text-red-600 font-bold text-[10px]">✕</button>
          </div>
        </div>
      `).join('') || '<p class="text-gray-400 text-center py-3">ဤ Tab တွင် ဖိုင် မရှိသေးပါ</p>'}
    </div>

    <div class="border-t border-gray-100 pt-3 space-y-2">
      <select id="memDocCat" class="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold">
        <option value="NRC (မှတ်ပုံတင်)" ${defaultCat.includes('NRC') ? 'selected' : ''}>NRC (မှတ်ပုံတင်)</option>
        <option value="Smart Card (UID ဓာတ်ပုံ)" ${defaultCat.includes('Smart Card') ? 'selected' : ''}>Smart Card (UID ဓာတ်ပုံ)</option>
        <option value="Passport" ${defaultCat === 'Passport' ? 'selected' : ''}>Passport</option>
        <option value="Driving License" ${defaultCat === 'Driving License' ? 'selected' : ''}>Driving License</option>
        <option value="Birth Certificate">Birth Certificate</option>
        <option value="Medical Checkup">Medical Checkup</option>
      </select>
      <label class="w-full py-3 rounded-xl bg-red-600 text-white font-bold flex items-center justify-center cursor-pointer">
        + Upload Photo or PDF
        <input type="file" accept="image/*,.pdf,application/pdf" class="hidden" onchange="uploadMemberDoc(event, '${mId}')" />
      </label>
    </div>
  `);
};

window.uploadMemberDoc = async (e, mId) => {
  const file = e.target.files[0]; if (!file) return;
  const cat = document.getElementById('memDocCat').value;
  const url = await window.uploadFileOrCompress(file, 'Personal');
  const m = window.appState.members.find(x => x.id === mId);
  if (m) {
    m.docs = m.docs || [];
    m.docs.push({ category: cat, name: file.name, url });
    await window.saveState();
    window.openMemberDocsModal(mId, activePersonDocTab);
  }
};
window.deleteMemberDoc = async (mId, idx) => {
  const m = window.appState.members.find(x => x.id === mId);
  if (m && m.docs) {
    m.docs.splice(idx, 1);
    await window.saveState();
    window.openMemberDocsModal(mId, activePersonDocTab);
  }
};

// ==================== 5. HEALTH & PROPERTIES MODALS ====================
window.openEditHealthModal = (mId) => {
  const m = window.appState.members.find(x => x.id === mId);
  if (!m) return;
  window.openModal(`Edit Health — ${m.nick}`, `
    <input id="hBlood" type="text" value="${escHtml(m.blood || '')}" placeholder="Blood Type (e.g. O+)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="hAllergy" type="text" value="${escHtml(m.allergy || '')}" placeholder="Allergies (မတည့်သောဆေး)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="hIns" type="text" value="${escHtml(m.insurance || '')}" placeholder="Health Insurance (ရှိလျှင်ထည့်ပါ)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveHealth('${mId}')" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Health Info</button>
  `);
};
window.saveHealth = async (mId) => {
  const m = window.appState.members.find(x => x.id === mId);
  if (m) {
    m.blood = document.getElementById('hBlood').value.trim();
    m.allergy = document.getElementById('hAllergy').value.trim();
    m.insurance = document.getElementById('hIns').value.trim();
    await window.saveState();
  }
  window.closeModal();
};

window.openAddPropertyModal = () => {
  window.openModal('Add Property / Grant', `
    <input id="pTown" type="text" placeholder="မြို့နယ် (ဥပမာ - Bahan / Pyin Oo Lwin)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="pTitle" type="text" placeholder="ဂရံ / စာချုပ် အမည်" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveProperty()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Property</button>
  `);
};
window.saveProperty = async () => {
  const township = document.getElementById('pTown').value.trim();
  const title = document.getElementById('pTitle').value.trim();
  if (township && title) {
    window.appState.properties.push({ id: 'p' + Date.now(), township, title, docs: [] });
    await window.saveState();
  }
  window.closeModal();
};
window.deleteProperty = async (idx) => { window.appState.properties.splice(idx, 1); await window.saveState(); };
window.uploadPropertyDoc = async (e, idx) => {
  const file = e.target.files[0]; if (!file) return;
  const url = await window.uploadFileOrCompress(file, 'Properties');
  window.appState.properties[idx].docs = window.appState.properties[idx].docs || [];
  window.appState.properties[idx].docs.push({ name: file.name, url });
  await window.saveState();
};

// ==================== 6. VEHICLES FULL FORM & UPDATES (FIXED iOS FILE READ BEFORE MODAL CLOSE) ====================
window.openAddVehicleModal = () => {
  window.openModal('🚘 Add New Vehicle', `
    <div class="space-y-2.5">
      <div>
        <label class="block text-[11px] font-bold text-gray-600 mb-1">1. Vehicle Photo</label>
        <input id="vPhotoFile" type="file" accept="image/*" class="w-full text-xs bg-gray-50 border border-gray-200 rounded-xl p-2" />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="block text-[11px] font-bold text-gray-600 mb-1">2. Car Model</label>
          <input id="vName" type="text" placeholder="e.g. GAC Aion V" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
        </div>
        <div>
          <label class="block text-[11px] font-bold text-gray-600 mb-1">3. License Plate</label>
          <input id="vPlate" type="text" placeholder="YGN 9S/2971" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="block text-[11px] font-bold text-gray-600 mb-1">4. Type (EV / ICE)</label>
          <select id="vFuelType" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold">
            <option value="EV">⚡ EV (Electric)</option>
            <option value="ICE">⛽ ICE (Petrol/Diesel)</option>
          </select>
        </div>
        <div>
          <label class="block text-[11px] font-bold text-gray-600 mb-1">5. Owner Name</label>
          <input id="vOwner" type="text" placeholder="e.g. Rex" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
        </div>
      </div>

      <div class="bg-red-50/70 border border-red-100 rounded-2xl p-3 space-y-2">
        <p class="text-[11px] font-extrabold text-red-700">6. Wheel Tax (3m, 2m, 1m, 2w, 1w, 1d Noti)</p>
        <input id="vWheelDue" type="date" class="w-full bg-white border border-gray-300 rounded-xl p-2 text-xs font-bold" />
        <input id="vWheelFile" type="file" accept="image/*,.pdf,application/pdf" class="w-full text-[11px]" />
      </div>

      <div class="bg-blue-50/70 border border-blue-100 rounded-2xl p-3 space-y-2">
        <p class="text-[11px] font-extrabold text-blue-700">7. Insurance (1m, 2w, 1w, 1d Noti)</p>
        <input id="vInsDue" type="date" class="w-full bg-white border border-gray-300 rounded-xl p-2 text-xs font-bold" />
        <input id="vInsFile" type="file" accept="image/*,.pdf,application/pdf" class="w-full text-[11px]" />
      </div>

      <button id="btnSaveNewVeh" type="button" onclick="saveNewVehicleFull()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold text-sm shadow-md shadow-red-100">Save Vehicle</button>
    </div>
  `);
};

window.saveNewVehicleFull = async () => {
  const name = document.getElementById('vName').value.trim();
  const plate = document.getElementById('vPlate').value.trim();
  if (!name && !plate) {
    window.showPushBanner('Required', 'ကားအမည် သို့မဟုတ် နံပါတ်ပြား ထည့်ပါ');
    return;
  }

  const btn = document.getElementById('btnSaveNewVeh');
  if (btn) { btn.disabled = true; btn.textContent = 'Saving Vehicle & Photos...'; }

  const fuelType = document.getElementById('vFuelType').value;
  const owner = document.getElementById('vOwner').value.trim() || window.currentUser?.nick || 'Family';
  const wheelTaxDue = document.getElementById('vWheelDue').value || '';
  const insuranceDue = document.getElementById('vInsDue').value || '';

  const photoFile = document.getElementById('vPhotoFile')?.files?.[0] || null;
  const wheelFile = document.getElementById('vWheelFile')?.files?.[0] || null;
  const insFile = document.getElementById('vInsFile')?.files?.[0] || null;

  // Read & upload files BEFORE closing modal so iOS Safari does not destroy file references
  const photo = photoFile ? await window.uploadFileOrCompress(photoFile, 'Vehicles') : '';
  const wheelTaxUrl = wheelFile ? await window.uploadFileOrCompress(wheelFile, 'Vehicles') : '';
  const insuranceUrl = insFile ? await window.uploadFileOrCompress(insFile, 'Vehicles') : '';

  window.appState.vehicles.push({
    id: 'v' + Date.now(),
    name: name || plate,
    plate: plate || '-',
    fuelType,
    owner,
    photo,
    wheelTaxDue,
    wheelTaxUrl,
    insuranceDue,
    insuranceUrl,
    docs: [],
    logs: []
  });

  await window.saveState();
  window.closeModal();
  window.showPushBanner('Saved ✓', `${name || plate} ကားစာရင်း သိမ်းဆည်းပြီးပါပြီ`);
};

window.openEditVehicleModal = (idx) => {
  const v = window.appState.vehicles[idx];
  if (!v) return;
  window.openModal(`Edit Vehicle — ${v.plate}`, `
    <input id="evName" type="text" value="${escHtml(v.name)}" placeholder="Car Model" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="evPlate" type="text" value="${escHtml(v.plate)}" placeholder="License Plate" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <div class="grid grid-cols-2 gap-2">
      <select id="evFuel" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold">
        <option value="EV" ${v.fuelType === 'EV' ? 'selected' : ''}>⚡ EV</option>
        <option value="ICE" ${v.fuelType !== 'EV' ? 'selected' : ''}>⛽ ICE</option>
      </select>
      <input id="evOwner" type="text" value="${escHtml(v.owner || '')}" placeholder="Owner Name" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    </div>
    <label class="block text-[11px] font-bold text-gray-600">Wheel Tax Due Date</label>
    <input id="evWheelDue" type="date" value="${v.wheelTaxDue || ''}" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <label class="block text-[11px] font-bold text-gray-600">Insurance Due Date</label>
    <input id="evInsDue" type="date" value="${v.insuranceDue || ''}" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveEditedVehicle(${idx})" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Changes</button>
  `);
};
window.saveEditedVehicle = async (idx) => {
  const v = window.appState.vehicles[idx];
  if (!v) return;
  v.name = document.getElementById('evName').value.trim() || v.name;
  v.plate = document.getElementById('evPlate').value.trim() || v.plate;
  v.fuelType = document.getElementById('evFuel').value;
  v.owner = document.getElementById('evOwner').value.trim();
  v.wheelTaxDue = document.getElementById('evWheelDue').value;
  v.insuranceDue = document.getElementById('evInsDue').value;
  await window.saveState();
  window.closeModal();
};

window.updateVehiclePhoto = async (e, idx) => {
  const file = e.target.files?.[0];
  if (!file || !window.appState.vehicles[idx]) return;
  const url = await window.uploadFileOrCompress(file, 'Vehicles');
  e.target.value = '';
  if (url && url !== '#') {
    window.appState.vehicles[idx].photo = url;
    await window.saveState();
  }
};

window.uploadVehSingleDoc = async (e, idx, kind) => {
  const file = e.target.files?.[0];
  if (!file || !window.appState.vehicles[idx]) return;
  const url = await window.uploadFileOrCompress(file, 'Vehicles');
  e.target.value = '';
  if (url && url !== '#') {
    if (kind === 'wheel') window.appState.vehicles[idx].wheelTaxUrl = url;
    else window.appState.vehicles[idx].insuranceUrl = url;
    await window.saveState();
  }
};

window.deleteVehicle = async (idx) => { window.appState.vehicles.splice(idx, 1); await window.saveState(); };

window.openAddVehLog = (idx) => {
  const v = window.appState.vehicles[idx];
  if (!v) return;
  const history = (v.logs || []).map(l => `<div class="text-[11px] bg-gray-50 p-2 rounded-xl flex justify-between"><span>${escHtml(l.date)} • ${escHtml(l.note)}</span><b>${Number(l.cost || 0).toLocaleString()} Ks</b></div>`).join('');
  window.openModal(`${v.name} — Service Logs`, `
    <div class="space-y-1.5 max-h-40 overflow-y-auto">${history || '<p class="text-gray-400">No logs yet</p>'}</div>
    <input id="vlNote" type="text" placeholder="Service Details" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="vlCost" type="number" placeholder="Cost (Ks)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveVehLog(${idx})" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Add Service Log</button>
  `);
};
window.saveVehLog = async (idx) => {
  window.appState.vehicles[idx].logs = window.appState.vehicles[idx].logs || [];
  window.appState.vehicles[idx].logs.push({ date: new Date().toISOString().split('T')[0], note: document.getElementById('vlNote').value, cost: Number(document.getElementById('vlCost').value || 0) });
  await window.saveState(); window.closeModal();
};

// ==================== 7. APPLIANCES ====================
window.openCreateSpaceModal = () => {
  window.openModal('🏠 Create New Space', `
    <p class="text-gray-600">အခန်းအမည် အသစ်ထည့်ပါ (ဥပမာ - Living Room, Kitchen, Guest Room)</p>
    <input id="inpNewSpace" type="text" placeholder="Space Name..." class="w-full border border-gray-300 rounded-xl p-3 text-sm font-bold" />
    <button onclick="saveNewSpace()" class="w-full py-3 rounded-xl bg-gray-900 text-white font-bold">Create Space</button>
  `);
};
window.saveNewSpace = async () => {
  const sp = document.getElementById('inpNewSpace').value.trim();
  if (sp) {
    ensureVaultArrays();
    if (!window.appState.spaces.includes(sp)) window.appState.spaces.push(sp);
    await window.saveState();
  }
  window.closeModal();
};

window.openAddApplianceModal = (presetSpace = '') => {
  ensureVaultArrays();
  const spaces = window.appState.spaces;
  window.openModal('🔌 Add Home Appliance', `
    <div class="space-y-2.5">
      <div>
        <label class="block text-[11px] font-bold text-gray-600 mb-1">1. Space (အခန်းရွေးပါ)</label>
        <select id="aSpace" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold">
          ${spaces.map(s => `<option value="${escHtml(s)}" ${s === presetSpace ? 'selected' : ''}>🏠 ${escHtml(s)}</option>`).join('')}
        </select>
      </div>
      <div>
        <label class="block text-[11px] font-bold text-gray-600 mb-1">2. Appliance Name (Auto Clipart တွဲပေးပါမည်)</label>
        <input id="aName" type="text" oninput="previewApplianceClipart(this.value)" placeholder="ဥပမာ - Samsung ရေခဲသေတ္တာ / Daikin Air-Con" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
        <div id="aClipartPreview" class="mt-1.5 flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
          ${window.getApplianceClipart('General')}
          <span class="text-[11px] font-bold text-gray-600">Auto Clipart: <b id="aDetectedCat">General</b></span>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="block text-[11px] font-bold text-gray-600 mb-1">3. Purchase Date</label>
          <input id="aBuy" type="date" class="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold" />
        </div>
        <div>
          <label class="block text-[11px] font-bold text-gray-600 mb-1">4. Price (Reference Only)</label>
          <input id="aPrice" type="number" placeholder="Ks (အပြင်တွင်မပြပါ)" class="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold" />
        </div>
      </div>

      <div>
        <label class="block text-[11px] font-bold text-gray-600 mb-1">5. Voucher Upload (Optional - Photo / PDF)</label>
        <input id="aVoucherFile" type="file" accept="image/*,.pdf,application/pdf" class="w-full text-[11px] bg-gray-50 border border-gray-200 rounded-xl p-2" />
      </div>

      <div>
        <label class="block text-[11px] font-bold text-gray-600 mb-1">6. Warranty သက်တမ်း ရှိ / မရှိ</label>
        <select id="aHasWarranty" onchange="document.getElementById('aWarrantyFields').classList.toggle('hidden', this.value !== 'yes')" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold">
          <option value="yes">🛡️ Warranty ရှိသည်</option>
          <option value="no">မရှိပါ (No Warranty)</option>
        </select>
      </div>

      <div id="aWarrantyFields" class="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 space-y-2">
        <label class="block text-[11px] font-bold text-emerald-800">Warranty Expiry Date</label>
        <input id="aWarDate" type="date" class="w-full bg-white border border-gray-300 rounded-xl p-2 text-xs font-bold" />
        <label class="block text-[11px] font-bold text-emerald-800">Warranty Card Photo / PDF</label>
        <input id="aWarFile" type="file" accept="image/*,.pdf,application/pdf" class="w-full text-[11px]" />
      </div>

      <button id="btnSaveNewApp" type="button" onclick="saveNewApplianceFull()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold text-sm">Save Appliance</button>
    </div>
  `);
};

window.previewApplianceClipart = (val) => {
  const cat = window.detectApplianceCategory(val);
  document.getElementById('aDetectedCat').textContent = cat;
  document.getElementById('aClipartPreview').firstElementChild.outerHTML = window.getApplianceClipart(cat);
};

window.saveNewApplianceFull = async () => {
  const name = document.getElementById('aName').value.trim();
  if (!name) return;

  const btn = document.getElementById('btnSaveNewApp');
  if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }

  const space = document.getElementById('aSpace').value;
  const buyDate = document.getElementById('aBuy').value || new Date().toISOString().split('T')[0];
  const price = Number(document.getElementById('aPrice').value || 0);
  const hasWarranty = document.getElementById('aHasWarranty').value === 'yes';
  const warrantyEnd = hasWarranty ? (document.getElementById('aWarDate').value || '') : '';
  const category = window.detectApplianceCategory(name);

  const voucherFile = document.getElementById('aVoucherFile')?.files?.[0] || null;
  const warFile = document.getElementById('aWarFile')?.files?.[0] || null;

  const voucherUrl = voucherFile ? await window.uploadFileOrCompress(voucherFile, 'Appliances') : '';
  const warrantyCardUrl = (hasWarranty && warFile) ? await window.uploadFileOrCompress(warFile, 'Appliances') : '';

  const next6m = new Date();
  next6m.setMonth(next6m.getMonth() + 6);

  window.appState.appliances.push({
    id: 'a' + Date.now(),
    space,
    category,
    name,
    buyDate,
    price,
    voucherUrl,
    hasWarranty,
    warrantyEnd,
    warrantyCardUrl,
    nextMaint: category === 'Air-Con' ? next6m.toISOString().split('T')[0] : '',
    repairs: []
  });
  await window.saveState();
  window.closeModal();
};

window.openApplianceInfoModal = (idx) => {
  const a = window.appState.appliances[idx];
  if (!a) return;
  window.openModal(`${a.name} — Info & Voucher`, `
    <div class="bg-gray-50 rounded-2xl p-3.5 space-y-2 border border-gray-200">
      <div class="flex justify-between"><span class="text-gray-500">Space:</span><b>${escHtml(a.space || '-')}</b></div>
      <div class="flex justify-between"><span class="text-gray-500">Type:</span><b>${escHtml(a.category || '-')}</b></div>
      <div class="flex justify-between"><span class="text-gray-500">Purchase Date:</span><b>${escHtml(a.buyDate || '-')}</b></div>
      <div class="flex justify-between"><span class="text-gray-500">Purchase Price (Ref Only):</span><b class="text-emerald-700">${a.price ? Number(a.price).toLocaleString() + ' Ks' : 'Not recorded'}</b></div>
      <div class="flex justify-between"><span class="text-gray-500">Warranty:</span><b>${a.hasWarranty ? escHtml(a.warrantyEnd || 'Yes') : 'No Warranty'}</b></div>
    </div>

    <div class="grid grid-cols-2 gap-2">
      ${a.voucherUrl
        ? `<button onclick="viewAppAsset(${idx}, 'voucher')" class="py-2.5 rounded-xl bg-blue-600 text-white font-bold">🧾 View Voucher</button>`
        : `<label class="py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold text-center cursor-pointer">+ Upload Voucher<input type="file" accept="image/*,.pdf,application/pdf" class="hidden" onchange="uploadApplianceDoc(event, ${idx}, 'voucher')" /></label>`
      }
      ${a.warrantyCardUrl
        ? `<button onclick="viewAppAsset(${idx}, 'warranty')" class="py-2.5 rounded-xl bg-emerald-600 text-white font-bold">🛡️ View Warranty</button>`
        : `<label class="py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold text-center cursor-pointer">+ Warranty Card<input type="file" accept="image/*,.pdf,application/pdf" class="hidden" onchange="uploadApplianceDoc(event, ${idx}, 'warranty')" /></label>`
      }
    </div>
  `);
};

window.uploadApplianceDoc = async (e, idx, kind) => {
  const file = e.target.files?.[0]; if (!file) return;
  const url = await window.uploadFileOrCompress(file, 'Appliances');
  e.target.value = '';
  if (kind === 'voucher') window.appState.appliances[idx].voucherUrl = url;
  else {
    window.appState.appliances[idx].hasWarranty = true;
    window.appState.appliances[idx].warrantyCardUrl = url;
  }
  await window.saveState();
  window.openApplianceInfoModal(idx);
};

window.deleteAppliance = async (idx) => { window.appState.appliances.splice(idx, 1); await window.saveState(); };

window.openAddRepairModal = (idx) => {
  const a = window.appState.appliances[idx];
  if (!a) return;
  const logs = (a.repairs || []).map(r => `<div class="text-[11px] bg-gray-50 p-2 rounded-xl flex justify-between"><span>${escHtml(r.date)} • ${escHtml(r.note)}</span><b>${Number(r.cost || 0).toLocaleString()} Ks</b></div>`).join('');
  window.openModal(`${a.name} — Repairs`, `
    <div class="space-y-1.5 max-h-40 overflow-y-auto">${logs || '<p class="text-gray-400">No repair history</p>'}</div>
    <input id="rNote" type="text" placeholder="Repair Description" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="rCost" type="number" placeholder="Repair Cost (Ks)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveRepair(${idx})" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Add Repair Cost</button>
  `);
};
window.saveRepair = async (idx) => {
  window.appState.appliances[idx].repairs = window.appState.appliances[idx].repairs || [];
  window.appState.appliances[idx].repairs.push({ date: new Date().toISOString().split('T')[0], note: document.getElementById('rNote').value, cost: Number(document.getElementById('rCost').value || 0) });
  await window.saveState(); window.closeModal();
};

window.openBulkAirConModal = () => {
  ensureVaultArrays();
  const acList = window.appState.appliances
    .map((a, idx) => ({ a, idx }))
    .filter(x => x.a.category === 'Air-Con' || /air|ac|daikin|gree|midea/i.test(x.a.name || ''));

  if (!acList.length) {
    window.openModal('❄️ Air-Con Maintenance', `<p class="text-gray-500 text-center py-4">Air-Con စာရင်း မထည့်ရသေးပါ။ + Add Appliance မှ အရင်ထည့်ပါ။</p>`);
    return;
  }

  window.openModal('❄️ Air-Con Maintenance Checklist', `
    <p class="text-gray-600">ဆေးကြော/ပြုပြင်ပြီးသည့် Air-Con အလုံးများကို အမှန်ခြစ် (✓) ရွေးချယ်ပြီး Save နှိပ်ပါ—</p>
    <div class="space-y-2 max-h-60 overflow-y-auto">
      ${acList.map(({ a, idx }) => `
        <label class="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-2xl p-3 cursor-pointer">
          <div>
            <p class="text-xs font-extrabold text-gray-900">${escHtml(a.name)}</p>
            <p class="text-[10px] text-gray-500">🏠 ${escHtml(a.space || 'Living Room')} • Due: ${escHtml(a.nextMaint || 'Not set')}</p>
          </div>
          <input type="checkbox" value="${idx}" class="ac-maint-chk w-5 h-5 accent-red-600 rounded" />
        </label>
      `).join('')}
    </div>
    <div>
      <label class="block text-[11px] font-bold text-gray-600 mb-1">နောက်တစ်ကြိမ် Maintenance သတ်မှတ်ရန်</label>
      <select id="acNextInterval" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold">
        <option value="3">နောက် ၃ လအကြာ (+3 Months)</option>
        <option value="4">နောက် ၄ လအကြာ (+4 Months)</option>
        <option value="6" selected>နောက် ၆ လအကြာ (+6 Months)</option>
      </select>
    </div>
    <button onclick="saveBulkAirConMaintenance()" class="w-full py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm">✓ Save Checked Air-Cons</button>
  `);
};

window.saveBulkAirConMaintenance = async () => {
  const checked = [...document.querySelectorAll('.ac-maint-chk:checked')].map(el => Number(el.value));
  if (!checked.length) { window.closeModal(); return; }

  const months = Number(document.getElementById('acNextInterval').value || 6);
  const todayStr = new Date().toISOString().split('T')[0];
  const nextDate = new Date();
  nextDate.setMonth(nextDate.getMonth() + months);
  const nextStr = nextDate.toISOString().split('T')[0];

  const names = [];
  checked.forEach(idx => {
    const a = window.appState.appliances[idx];
    if (a) {
      a.lastMaint = todayStr;
      a.nextMaint = nextStr;
      names.push(a.name);
    }
  });

  if (typeof window.broadcastFamilyPush === 'function') {
    window.broadcastFamilyPush('❄️ Air-Con Maintenance Done', `${names.join(', ')} ကို ${window.currentUser?.nick || 'Admin'} မှ ဆေးကြောပြီးပါပြီ (Next: ${nextStr})`);
  }
  await window.saveState();
  window.closeModal();
};
