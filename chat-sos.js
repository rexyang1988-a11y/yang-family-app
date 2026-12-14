let coverIndex = 0;
let pinBuffer = '';
let avatarTargetMemberId = null;
let mapInstance = null;
let mapMarkers = {};
window.liveLocations = {};
let locWatchId = null;
let locExpireTimer = null;
let mediaRecorder = null;
let audioChunks = [];
let recInterval = null;
let recSeconds = 0;
let pttActive = false;
let pttStartTime = 0;
let pttCancelled = false;
let gsiReady = false;

function escChatHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

if (typeof window.getYangLogoSvg !== 'function') {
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
}

if (typeof window.fixDriveUrl !== 'function') {
  window.fixDriveUrl = (url) => {
    if (!url || typeof url !== 'string') return url;
    if (url.startsWith('data:')) return url;
    let m = url.match(/lh3\.googleusercontent\.com\/d\/([^/?&#]+)/) || url.match(/[?&]id=([^&]+)/) || url.match(/\/file\/d\/([^/]+)/);
    if (m && m[1]) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000`;
    return url;
  };
}

// ==================== EMERGENCY SOS & MEDICAL CARD ====================
window.openSosModal = () => {
  const me = window.currentUser;
  const cardsHtml = (window.appState.members || []).map(m => `
    <div class="bg-gray-50 border border-gray-200 rounded-2xl p-2.5 flex items-center justify-between gap-2">
      <div>
        <p class="text-xs font-extrabold text-gray-900">${escChatHtml(m.name)} (@${escChatHtml(m.nick)}) <span class="text-gray-400">• ${escChatHtml(m.fam)}</span></p>
        <p class="text-[11px] text-gray-600">Allergy: <b>${escChatHtml(m.allergy || 'None')}</b> ${m.insurance ? `• Ins: ${escChatHtml(m.insurance)}` : ''}</p>
      </div>
      <span class="px-2.5 py-1 rounded-xl bg-red-600 text-white font-black text-xs shrink-0">${escChatHtml(m.blood || '?')}</span>
    </div>
  `).join('');

  window.openModal('🆘 Emergency SOS & Medical Card', `
    <div class="bg-red-50 border border-red-200 rounded-2xl p-3.5 text-center space-y-2.5">
      <p class="text-xs font-bold text-red-800 leading-relaxed">
        အရေးပေါ် အခြေအနေ ကြုံတွေ့ပါက အောက်ပါခလုတ်ကို နှိပ်ပါ — သင့်လက်ရှိ GPS တည်နေရာ၊ သွေးအမျိုးအစား (<b>${escChatHtml(me.blood || '-')}</b>) နှင့် မတည့်သည့်ဆေးစာရင်းကို မိသားစုဖုန်းအားလုံး၏ Lock Screen နှင့် Chat ထဲသို့ ချက်ချင်းပို့ပေးပါမည်။
      </p>
      <button onclick="triggerEmergencySos()" class="w-full py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-black text-sm shadow-lg shadow-red-200">
        🆘 SEND EMERGENCY SOS ALERT NOW
      </button>
    </div>
    <div class="pt-2 space-y-2">
      <p class="text-xs font-extrabold text-gray-800">🩺 Family Emergency Medical Cards (Blood & Allergy)</p>
      ${cardsHtml}
    </div>
  `);
};

window.triggerEmergencySos = async () => {
  const me = window.currentUser;
  if (!me) return;
  window.closeModal();
  const baseAlert = `🆘 EMERGENCY SOS: ${me.name} (@${me.nick}) အကူအညီ လိုအပ်နေပါသည်! Blood: ${me.blood || '-'} | Allergy: ${me.allergy || 'None'}`;
  window.broadcastFamilyPush('🆘 EMERGENCY SOS ALERT!', baseAlert);

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;

      window.broadcastFamilyPush('📍 SOS GPS LOCATION', `${me.nick} တည်နေရာ: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
      if (window._fbSendChat) {
        await window._fbSendChat({
          senderId: me.id,
          senderName: me.nick,
          kind: 'sos',
          text: baseAlert,
          mapsUrl,
          lat,
          lng,
          ts: Date.now()
        });
      }
      if (window._fbSaveLocation) {
        await window._fbSaveLocation(me.id, {
          memberId: me.id,
          name: me.nick,
          lat,
          lng,
          isSos: true,
          active: true,
          expiresAt: Date.now() + 720 * 60000
        });
      }
    }, async () => {
      if (window._fbSendChat) {
        await window._fbSendChat({ senderId: me.id, senderName: me.nick, kind: 'sos', text: baseAlert, ts: Date.now() });
      }
    }, { enableHighAccuracy: true, timeout: 7000 });
  } else if (window._fbSendChat) {
    await window._fbSendChat({ senderId: me.id, senderName: me.nick, kind: 'sos', text: baseAlert, ts: Date.now() });
  }
};

// ==================== GOOGLE SIGN-IN & PIN LOGIN ====================
function decodeJwtPayload(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(decodeURIComponent(atob(base64).split('').map(c =>
    '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
  ).join('')));
}

function handleGoogleCredentialResponse(response) {
  document.getElementById('loginError').classList.add('hidden');
  try {
    const profile = decodeJwtPayload(response.credential);
    const email = (profile.email || '').trim().toLowerCase();
    if (window._fbSignInCredential) window._fbSignInCredential(response.credential);

    const member = window.appState.members.find(m => m.role === 'adult' && m.email && m.email.trim().toLowerCase() === email);
    if (member) {
      if (!member.avatar && profile.picture) {
        member.avatar = profile.picture;
        window.saveState();
      }
      window.completeLogin(member);
    } else {
      const err = document.getElementById('loginError');
      err.textContent = `(${profile.email}) သည် မိသားစုစာရင်းထဲတွင် မရှိသေးပါ။ Admin (Rex) မှ ထည့်သွင်းပေးရန် လိုအပ်ပါသည်။`;
      err.classList.remove('hidden');
    }
  } catch (e) {
    window.openSlowNetEmailLogin();
  }
}

function initGoogleSignInButton() {
  if (window.google?.accounts?.id) {
    gsiReady = true;
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleCredentialResponse,
      auto_select: false
    });
    window.google.accounts.id.renderButton(
      document.getElementById("g_id_signin"),
      { theme: "filled_blue", size: "large", shape: "pill", width: 270, text: "signin_with" }
    );
  } else {
    setTimeout(initGoogleSignInButton, 600);
  }
}

window.loginWithFamilyGmailBtn = () => {
  if (gsiReady && window.google?.accounts?.id) {
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) window.openSlowNetEmailLogin();
    });
  } else {
    window.openSlowNetEmailLogin();
  }
};

window.openSlowNetEmailLogin = () => {
  window.openModal('Family Gmail ဖြင့် ဝင်ရောက်ရန်', `
    <p class="text-gray-600 leading-relaxed">သတ်မှတ်ထားသော မိသားစု Gmail လိပ်စာကို ရိုက်ထည့်ပါ-</p>
    <input id="inpSlowEmail" type="email" placeholder="example@gmail.com" class="w-full border border-gray-300 rounded-xl p-3 text-sm font-bold" onkeydown="if(event.key==='Enter') submitSlowNetGmail()" />
    <p id="slowEmailErr" class="text-red-600 font-bold hidden"></p>
    <button onclick="submitSlowNetGmail()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold text-sm">Sign In</button>
  `);
};

window.submitSlowNetGmail = () => {
  const email = (document.getElementById('inpSlowEmail').value || '').trim().toLowerCase();
  const err = document.getElementById('slowEmailErr');
  if (!email) {
    err.textContent = "Gmail လိပ်စာ ထည့်ပေးပါ";
    err.classList.remove('hidden');
    return;
  }
  const member = window.appState.members.find(m => m.role === 'adult' && m.email && m.email.trim().toLowerCase() === email);
  if (member) {
    window.closeModal();
    window.completeLogin(member);
  } else {
    err.textContent = `(${email}) သည် မိသားစုစာရင်းထဲတွင် မရှိသေးပါ။ Admin (Rex) ၏ Settings တွင် အရင်ထည့်ပေးပါ။`;
    err.classList.remove('hidden');
  }
};

window.switchLoginMode = (mode) => {
  const aTab = document.getElementById('tabAdult');
  const kTab = document.getElementById('tabKid');
  if (mode === 'adult') {
    aTab.className = "py-2.5 text-xs font-bold rounded-xl bg-white text-red-600 shadow-sm";
    kTab.className = "py-2.5 text-xs font-bold rounded-xl text-gray-500";
    document.getElementById('adultLoginBox').classList.remove('hidden');
    document.getElementById('kidLoginBox').classList.add('hidden');
  } else {
    kTab.className = "py-2.5 text-xs font-bold rounded-xl bg-white text-red-600 shadow-sm";
    aTab.className = "py-2.5 text-xs font-bold rounded-xl text-gray-500";
    document.getElementById('kidLoginBox').classList.remove('hidden');
    document.getElementById('adultLoginBox').classList.add('hidden');
  }
};

window.pressPin = (d) => {
  if (pinBuffer.length >= 4) return;
  pinBuffer += d;
  updatePinDots();
  if (pinBuffer.length === 4) {
    const kid = window.appState.members.find(m => m.role === 'kid' && m.pin === pinBuffer);
    if (kid) {
      document.getElementById('kidError').classList.add('hidden');
      window.completeLogin(kid);
    } else {
      const err = document.getElementById('kidError');
      err.textContent = "PIN နံပါတ် မှားယွင်းနေပါသည်";
      err.classList.remove('hidden');
      setTimeout(() => { pinBuffer = ''; updatePinDots(); }, 500);
    }
  }
};
window.delPin = () => { pinBuffer = pinBuffer.slice(0, -1); updatePinDots(); };
window.clearPin = () => { pinBuffer = ''; updatePinDots(); };
function updatePinDots() {
  document.querySelectorAll('.pin-dot').forEach((dot, idx) => dot.classList.toggle('bg-red-600', idx < pinBuffer.length));
}

window.syncBellIndicator = () => {
  const dot = document.getElementById('notiDot');
  if (!dot) return;
  if ('Notification' in window && Notification.permission === 'granted') {
    dot.classList.remove('bg-red-600');
    dot.classList.add('bg-emerald-500');
  } else {
    dot.classList.remove('bg-emerald-500');
    dot.classList.add('bg-red-600');
  }
};

window.completeLogin = (member) => {
  window.currentUser = member;
  localStorage.setItem('yang_session_id', member.id);
  pinBuffer = '';
  updatePinDots();
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('mainShell').classList.remove('hidden');

  const isKid = member.role === 'kid';
  document.getElementById('card-list').classList.toggle('hidden', isKid);
  document.getElementById('card-vault').classList.toggle('hidden', isKid);
  document.getElementById('nav-list').classList.toggle('hidden', isKid);
  document.getElementById('nav-vault').classList.toggle('hidden', isKid);
  document.getElementById('editFamNameBtn').classList.toggle('hidden', isKid);
  document.getElementById('adminSettingsBtn').classList.toggle('hidden', isKid);
  document.getElementById('addEventBtn').classList.toggle('hidden', isKid);
  document.getElementById('kidCalNotice').classList.toggle('hidden', !isKid);

  window.syncBellIndicator();
  if ('Notification' in window && Notification.permission === 'granted' && window._fbEnablePush) {
    window._fbEnablePush(true);
  }

  window.refreshAllUI();
  if (window._fbSubscribeRealtime) window._fbSubscribeRealtime();
  window.navigate('home');
};

window.logoutUser = () => {
  window.currentUser = null;
  window._vaultUnlockedUntil = 0;
  localStorage.removeItem('yang_session_id');
  if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
  if (window._fbSignOut) window._fbSignOut();
  document.getElementById('mainShell').classList.add('hidden');
  document.getElementById('loginView').classList.remove('hidden');
};

// ==================== NAVIGATION & UI REFRESH ====================
function _performPageSwitch(page) {
  document.querySelectorAll('.page-view').forEach(p => p.classList.add('hidden'));
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.remove('hidden');
  document.querySelectorAll('.nav-btn').forEach(b => {
    const active = b.dataset.nav === page;
    b.classList.toggle('text-red-600', active);
    b.classList.toggle('text-gray-400', !active);
  });
  if (page === 'location') setTimeout(initOrRefreshMap, 120);
  if (page === 'vault' && typeof window.renderVaultTab === 'function') window.renderVaultTab();
  if (page === 'calendar' && typeof window.renderCalendarPage === 'function') window.renderCalendarPage();
  if (page === 'list' && typeof window.renderListPage === 'function') window.renderListPage();
  if (page === 'chat') {
    window.updateChatActionBtn();
    window.markVisibleChatAsSeen();
    const box = document.getElementById('chatMessages');
    if (box) box.scrollTop = box.scrollHeight;
  }
}

window.navigate = (page) => {
  if (window.currentUser?.role === 'kid' && (page === 'list' || page === 'vault')) return;
  if (page === 'vault' && typeof window.requireVaultUnlock === 'function') {
    window.requireVaultUnlock(() => _performPageSwitch('vault'));
    return;
  }
  _performPageSwitch(page);
};

window.refreshAllUI = () => {
  if (!window.currentUser) return;
  if (typeof window.sanitizeAppStateUrls === 'function') window.sanitizeAppStateUrls(window.appState);
  window.syncBellIndicator();

  const latestMe = (window.appState.members || []).find(m => m.id === window.currentUser.id) || window.currentUser;
  window.currentUser = latestMe;

  const famObj = window.appState.families[latestMe.fam] || { name: latestMe.fam };
  document.getElementById('headerFamilyName').textContent = famObj.name;
  document.getElementById('headerUserRole').textContent = `${latestMe.fam} • ${latestMe.nick}`;

  const avBtn = document.getElementById('headerAvatarBtn');
  if (latestMe.avatar) {
    const safeAv = escChatHtml(window.fixDriveUrl(latestMe.avatar));
    avBtn.innerHTML = `<img src="${safeAv}" referrerpolicy="no-referrer" onerror="this.parentElement.textContent='${escChatHtml((latestMe.nick || 'Y')[0])}'" class="w-full h-full object-cover" />`;
  } else {
    avBtn.textContent = (latestMe.nick || 'Y').charAt(0).toUpperCase();
  }

  window.renderCoverCarousel();
  if (typeof window.renderNewsTicker === 'function') window.renderNewsTicker();
  if (typeof window.renderListPage === 'function') window.renderListPage();
  if (typeof window.renderCalendarPage === 'function') window.renderCalendarPage();
  if (!document.getElementById('page-vault').classList.contains('hidden') && typeof window.renderVaultTab === 'function') {
    window.renderVaultTab();
  }
};

window.editFamilyName = () => {
  const cur = window.appState.families[window.currentUser.fam]?.name || '';
  window.openModal('Edit Family Name', `
    <input id="inpFamName" type="text" value="${escChatHtml(cur)}" class="w-full border border-gray-300 rounded-xl p-3 text-sm font-bold" />
    <button onclick="saveFamName()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save</button>
  `);
};
window.saveFamName = async () => {
  const val = document.getElementById('inpFamName').value.trim();
  if (val) { window.appState.families[window.currentUser.fam].name = val; await window.saveState(); }
  window.closeModal();
};

// ==================== COVER CAROUSEL & POSITION/ZOOM ADJUSTER ====================
window.renderCoverCarousel = () => {
  const covers = window.appState.covers?.length ? window.appState.covers : [{ img: '', caption: '楊家 Yang Family' }];
  if (coverIndex >= covers.length) coverIndex = 0;
  const item = covers[coverIndex];
  const box = document.getElementById('coverSlideImg');
  if (!box) return;
  box.classList.add('relative', 'overflow-hidden');

  const contentRow = box.querySelector('div:last-of-type');
  if (contentRow) {
    contentRow.classList.add('relative', 'z-10');
    const editBtn = contentRow.querySelector('button[onclick="openCoverManager()"]');
    if (editBtn) {
      let btnGroup = document.getElementById('coverBtnGroup');
      if (!btnGroup) {
        btnGroup = document.createElement('div');
        btnGroup.id = 'coverBtnGroup';
        btnGroup.className = 'flex items-center gap-1.5 shrink-0';
        editBtn.parentNode.insertBefore(btnGroup, editBtn);
        btnGroup.appendChild(editBtn);
      }
      let quickAdj = document.getElementById('quickAdjCoverBtn');
      if (!quickAdj) {
        quickAdj = document.createElement('button');
        quickAdj.id = 'quickAdjCoverBtn';
        quickAdj.onclick = () => window.openCoverAdjuster(coverIndex);
        quickAdj.className = 'bg-black/65 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-full shadow';
        quickAdj.textContent = '🎯 ချိန်မည်';
        btnGroup.insertBefore(quickAdj, editBtn);
      }
      quickAdj.style.display = item.img ? 'inline-block' : 'none';
    }
  }

  let bgImg = document.getElementById('coverBgImgTag');
  let bgGrad = document.getElementById('coverBgGradTag');
  if (!bgImg) {
    bgImg = document.createElement('img');
    bgImg.id = 'coverBgImgTag';
    bgImg.setAttribute('referrerpolicy', 'no-referrer');
    bgImg.className = 'absolute inset-0 w-full h-full object-cover pointer-events-none select-none transition-all duration-300';
    box.prepend(bgImg);
  }
  if (!bgGrad) {
    bgGrad = document.createElement('div');
    bgGrad.id = 'coverBgGradTag';
    bgGrad.className = 'absolute inset-0 pointer-events-none';
    box.insertBefore(bgGrad, bgImg.nextSibling);
  }

  const posX = item.posX !== undefined ? Number(item.posX) : 50;
  const posY = item.posY !== undefined ? Number(item.posY) : 0;
  const zoom = item.zoom !== undefined ? Number(item.zoom) : 100;

  if (item.img) {
    bgImg.src = window.fixDriveUrl(item.img);
    bgImg.style.display = 'block';
    bgImg.style.objectPosition = `${posX}% ${posY}%`;
    bgImg.style.transform = `scale(${zoom / 100})`;
    bgImg.style.transformOrigin = `${posX}% ${posY}%`;
    bgGrad.style.background = 'linear-gradient(to top, rgba(0,0,0,0.75), rgba(0,0,0,0.05))';
    box.style.backgroundImage = 'none';
  } else {
    bgImg.style.display = 'none';
    bgGrad.style.background = 'linear-gradient(135deg, #DC2626, #991B1B)';
    box.style.backgroundImage = 'none';
  }

  document.getElementById('coverCounter').textContent = `${coverIndex + 1} / ${covers.length}`;
  document.getElementById('coverCaption').textContent = item.caption || '楊家 Family';

  const dotsEl = document.getElementById('coverDots');
  dotsEl.className = 'absolute bottom-1.5 left-1/2 -translate-x-1/2 flex justify-center gap-1.5 z-10 pointer-events-none';
  dotsEl.innerHTML = covers.map((_, i) =>
    `<span class="h-1.5 rounded-full transition-all ${i === coverIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/45'}"></span>`
  ).join('');
};
window.prevCover = () => { coverIndex = (coverIndex - 1 + window.appState.covers.length) % window.appState.covers.length; window.renderCoverCarousel(); };
window.nextCover = () => { coverIndex = (coverIndex + 1) % window.appState.covers.length; window.renderCoverCarousel(); };

window.openCoverManager = () => {
  const rows = window.appState.covers.map((c, idx) => {
    const posX = c.posX !== undefined ? Number(c.posX) : 50;
    const posY = c.posY !== undefined ? Number(c.posY) : 0;
    return `
      <div class="flex items-center justify-between bg-gray-50 p-2.5 rounded-2xl border border-gray-200 gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <div class="w-11 h-11 rounded-xl bg-red-600 text-white font-bold flex items-center justify-center overflow-hidden shrink-0">
            ${c.img ? `<img src="${escChatHtml(window.fixDriveUrl(c.img))}" referrerpolicy="no-referrer" style="object-position:${posX}% ${posY}%" class="w-full h-full object-cover" />` : idx + 1}
          </div>
          <input type="text" value="${escChatHtml(c.caption)}" onchange="updateCoverCaption(${idx}, this.value)" class="text-xs font-semibold bg-white border border-gray-200 rounded-lg px-2 py-1.5 w-full min-w-0" />
        </div>
        <div class="flex items-center gap-1 shrink-0">
          ${c.img ? `<button onclick="openCoverAdjuster(${idx})" class="px-2 py-1.5 rounded-lg bg-amber-100 text-amber-800 font-extrabold text-[11px]">🎯 ချိန်မည်</button>` : ''}
          <label class="px-2 py-1.5 rounded-lg bg-red-50 text-red-600 font-bold cursor-pointer">📷
            <input type="file" accept="image/*" class="hidden" onchange="uploadCoverSlot(event, ${idx})" />
          </label>
          ${window.appState.covers.length > 1 ? `<button onclick="deleteCoverSlot(${idx})" class="px-2 py-1.5 rounded-lg bg-gray-200 text-gray-700 font-bold">✕</button>` : ''}
        </div>
      </div>
    `;
  }).join('');

  window.openModal('Cover Photos (Max 6)', `
    <p class="text-[11px] text-gray-500">ပုံဘေးရှိ <b>🎯 ချိန်မည်</b> ကို နှိပ်၍ ခေါင်းပိုင်းမြင်ရအောင် အပေါ်/အောက် ချိန်ညှိနိုင်ပါသည်။</p>
    <div class="space-y-2.5">${rows}</div>
    ${window.appState.covers.length < 6 ? `
      <label class="mt-3 w-full py-3 rounded-xl bg-red-600 text-white font-bold flex items-center justify-center gap-2 cursor-pointer">
        + Add Cover Photo (${window.appState.covers.length}/6)
        <input type="file" accept="image/*" class="hidden" onchange="addNewCoverPhoto(event)" />
      </label>
    ` : '<p class="text-center text-gray-500 font-semibold">ပုံ ၆ ပုံ ပြည့်ပါပြီ</p>'}
  `);
};

window.openCoverAdjuster = (idx) => {
  const c = window.appState.covers[idx];
  if (!c || !c.img) return;
  const posX = c.posX !== undefined ? Number(c.posX) : 50;
  const posY = c.posY !== undefined ? Number(c.posY) : 0;
  const zoom = c.zoom !== undefined ? Number(c.zoom) : 100;

  window.openModal(`🎯 Adjust Cover Photo (${idx + 1})`, `
    <div id="adjPreviewBox" style="touch-action: none;" class="relative w-full h-44 rounded-3xl overflow-hidden bg-red-950 border-2 border-red-300 shadow-inner select-none">
      <img id="adjPreviewImg" src="${escChatHtml(window.fixDriveUrl(c.img))}" referrerpolicy="no-referrer" style="object-position: ${posX}% ${posY}%; transform: scale(${zoom / 100}); transform-origin: ${posX}% ${posY}%;" class="w-full h-full object-cover pointer-events-none" />
      <div class="absolute inset-0 pointer-events-none" style="background: linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0.05));"></div>
      <span class="absolute top-2.5 left-1/2 -translate-x-1/2 bg-black/60 text-white text-[10px] font-bold px-2.5 py-1 rounded-full pointer-events-none">✋ လက်ဖြင့် ဆွဲရွှေ့နိုင်ပါသည်</span>
    </div>
    <div class="grid grid-cols-3 gap-2">
      <button type="button" onclick="setCoverPreset(50, 0, 100)" class="py-2 rounded-xl bg-red-50 text-red-700 font-extrabold text-[11px]">⬆️ အပေါ်ဆုံး</button>
      <button type="button" onclick="setCoverPreset(50, 50, 100)" class="py-2 rounded-xl bg-gray-100 text-gray-800 font-extrabold text-[11px]">⏺ အလယ်</button>
      <button type="button" onclick="setCoverPreset(50, 100, 100)" class="py-2 rounded-xl bg-gray-100 text-gray-800 font-extrabold text-[11px]">⬇️ အောက်ဆုံး</button>
    </div>
    <div class="space-y-2 bg-gray-50 p-3 rounded-2xl border border-gray-200">
      <div>
        <div class="flex justify-between text-[11px] font-bold"><span>↕️ Vertical</span><span id="valPosY">${posY}%</span></div>
        <input id="adjPosY" type="range" min="0" max="100" value="${posY}" oninput="syncCoverPreview()" class="w-full accent-red-600" />
      </div>
      <div>
        <div class="flex justify-between text-[11px] font-bold"><span>↔️ Horizontal</span><span id="valPosX">${posX}%</span></div>
        <input id="adjPosX" type="range" min="0" max="100" value="${posX}" oninput="syncCoverPreview()" class="w-full accent-red-600" />
      </div>
      <div>
        <div class="flex justify-between text-[11px] font-bold"><span>🔍 Zoom</span><span id="valZoom">${zoom}%</span></div>
        <input id="adjZoom" type="range" min="100" max="160" value="${zoom}" oninput="syncCoverPreview()" class="w-full accent-red-600" />
      </div>
    </div>
    <button type="button" onclick="saveCoverAdjust(${idx})" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">✓ Save Position</button>
  `);

  const box = document.getElementById('adjPreviewBox');
  let dragging = false, startX = 0, startY = 0, origX = posX, origY = posY;
  const startDrag = (cx, cy) => { dragging = true; startX = cx; startY = cy; origX = Number(document.getElementById('adjPosX').value); origY = Number(document.getElementById('adjPosY').value); };
  const moveDrag = (cx, cy) => {
    if (!dragging) return;
    const rect = box.getBoundingClientRect();
    document.getElementById('adjPosX').value = Math.max(0, Math.min(100, Math.round(origX - ((cx - startX) / rect.width) * 100)));
    document.getElementById('adjPosY').value = Math.max(0, Math.min(100, Math.round(origY - ((cy - startY) / rect.height) * 100)));
    window.syncCoverPreview();
  };
  box.addEventListener('touchstart', (e) => { if (e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  box.addEventListener('touchmove', (e) => { if (dragging && e.touches[0]) { e.preventDefault(); moveDrag(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false });
  box.addEventListener('touchend', () => { dragging = false; });
};

window.setCoverPreset = (x, y, z) => {
  document.getElementById('adjPosX').value = x;
  document.getElementById('adjPosY').value = y;
  document.getElementById('adjZoom').value = z;
  window.syncCoverPreview();
};
window.syncCoverPreview = () => {
  const x = Number(document.getElementById('adjPosX').value);
  const y = Number(document.getElementById('adjPosY').value);
  const z = Number(document.getElementById('adjZoom').value);
  document.getElementById('valPosX').textContent = `${x}%`;
  document.getElementById('valPosY').textContent = `${y}%`;
  document.getElementById('valZoom').textContent = `${z}%`;
  const img = document.getElementById('adjPreviewImg');
  if (img) {
    img.style.objectPosition = `${x}% ${y}%`;
    img.style.transform = `scale(${z / 100})`;
    img.style.transformOrigin = `${x}% ${y}%`;
  }
};
window.saveCoverAdjust = async (idx) => {
  window.appState.covers[idx].posX = Number(document.getElementById('adjPosX').value);
  window.appState.covers[idx].posY = Number(document.getElementById('adjPosY').value);
  window.appState.covers[idx].zoom = Number(document.getElementById('adjZoom').value);
  coverIndex = idx;
  await window.saveState();
  window.closeModal();
};
window.updateCoverCaption = async (idx, val) => { window.appState.covers[idx].caption = val; await window.saveState(); };
window.deleteCoverSlot = async (idx) => { window.appState.covers.splice(idx, 1); await window.saveState(); window.openCoverManager(); };
window.uploadCoverSlot = async (e, idx) => {
  const file = e.target.files[0]; if (!file) return;
  window.appState.covers[idx].img = await window.uploadFileOrCompress(file, 'Covers');
  window.appState.covers[idx].posX = 50; window.appState.covers[idx].posY = 0; window.appState.covers[idx].zoom = 100;
  await window.saveState(); window.openCoverAdjuster(idx);
};
window.addNewCoverPhoto = async (e) => {
  const file = e.target.files[0]; if (!file || window.appState.covers.length >= 6) return;
  const url = await window.uploadFileOrCompress(file, 'Covers');
  window.appState.covers.push({ img: url, caption: '楊家 Family Moment', posX: 50, posY: 0, zoom: 100 });
  const newIdx = window.appState.covers.length - 1;
  await window.saveState(); window.openCoverAdjuster(newIdx);
};

// ==================== FAMILY CHAT (SEEN CHECKMARKS, DELETE ANY MSG, MEDIA & LINKS GALLERY) ====================
function formatChatMinute(ts) {
  if (!ts) return '';
  const ms = typeof ts === 'number' ? ts : (ts.toMillis ? ts.toMillis() : Number(ts));
  if (!ms || isNaN(ms)) return '';
  const d = new Date(ms);
  const now = new Date();
  const timeStr = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) return timeStr;
  return `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })} • ${timeStr}`;
}

function formatPhotoDateBadge(ts) {
  if (!ts) return '';
  const ms = typeof ts === 'number' ? ts : (ts.toMillis ? ts.toMillis() : Number(ts));
  if (!ms || isNaN(ms)) return '';
  const d = new Date(ms);
  return `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })} ${d.getFullYear()}`;
}

function linkifySafeText(rawText = '') {
  const safe = escChatHtml(rawText);
  return safe.replace(/(https?:\/\/[^\s<]+)/g, (url) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer" class="underline font-bold break-all">${url}</a>`
  );
}

window.markVisibleChatAsSeen = async () => {
  if (!window.currentUser?.id || !Array.isArray(window._lastChatList)) return;
  const myId = window.currentUser.id;
  const unseenIds = window._lastChatList
    .filter(m => m.id && m.senderId !== myId && (!Array.isArray(m.seenBy) || !m.seenBy.includes(myId)))
    .map(m => m.id);
  if (unseenIds.length && typeof window._fbMarkChatSeen === 'function') {
    await window._fbMarkChatSeen(unseenIds);
  }
};

// Shared Photos Gallery (iPhone Photos App Grid Style with Dates at Bottom)
window.openChatMediaGallery = () => {
  const photos = (window._lastChatList || [])
    .map((m, idx) => ({ ...m, origIdx: idx }))
    .filter(m => m.kind === 'photo' && m.mediaUrl)
    .reverse();

  if (!photos.length) {
    window.openModal('🖼️ Shared Photos', `<p class="text-gray-500 text-center py-6">Chat ထဲတွင် ပေးပို့ထားသော ပုံ မရှိသေးပါ</p>`);
    return;
  }

  window.openModal(`🖼️ Shared Photos (${photos.length})`, `
    <div class="grid grid-cols-3 gap-1.5">
      ${photos.map(p => {
        const imgUrl = escChatHtml(window.fixDriveUrl(p.mediaUrl));
        const dateStr = formatPhotoDateBadge(p.ts);
        return `
          <div onclick="viewChatPhoto(${p.origIdx})" class="relative aspect-square rounded-xl overflow-hidden bg-gray-900 cursor-pointer group">
            <img src="${imgUrl}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-1.5 py-1">
              <p class="text-[9px] font-bold text-white leading-tight truncate">${escChatHtml(dateStr)}</p>
              <p class="text-[8px] text-white/75 truncate">${escChatHtml(p.senderName || '')}</p>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `);
};

// Shared Links Drawer
window.openChatLinksModal = () => {
  const linkItems = [];
  (window._lastChatList || []).slice().reverse().forEach(m => {
    const dateStr = formatPhotoDateBadge(m.ts);
    if (m.mapsUrl) {
      linkItems.push({ url: m.mapsUrl, label: '📍 SOS / Google Maps Location', sender: m.senderName, date: dateStr });
    }
    if (m.text) {
      const matches = m.text.match(/https?:\/\/[^\s<]+/g) || [];
      matches.forEach(u => {
        if (u !== m.mapsUrl) linkItems.push({ url: u, label: u, sender: m.senderName, date: dateStr });
      });
    }
  });

  if (!linkItems.length) {
    window.openModal('🔗 Shared Links', `<p class="text-gray-500 text-center py-6">Chat ထဲတွင် ပေးပို့ထားသော Link မရှိသေးပါ</p>`);
    return;
  }

  window.openModal(`🔗 Shared Links (${linkItems.length})`, `
    <div class="space-y-2">
      ${linkItems.map(l => `
        <a href="${escChatHtml(l.url)}" target="_blank" rel="noopener noreferrer" class="block bg-gray-50 hover:bg-red-50 border border-gray-200 rounded-2xl p-3 transition">
          <p class="text-xs font-bold text-blue-600 underline break-all">${escChatHtml(l.label)}</p>
          <p class="text-[10px] text-gray-500 mt-1">Sent by <b>${escChatHtml(l.sender || 'Member')}</b> • ${escChatHtml(l.date)}</p>
        </a>
      `).join('')}
    </div>
  `);
};

// Delete ANY message (Text, Photo, Voice, SOS) for Everyone + Google Drive
window.deleteChatMessage = (idx) => {
  const m = window._lastChatList?.[idx];
  if (!m) return;
  if (m.senderId !== window.currentUser?.id && !window.currentUser?.isAdmin) return;

  window.openModal('🗑️ အားလုံးဆီမှ ဖျက်မည်', `
    <div class="bg-red-50 border border-red-200 rounded-2xl p-3.5 text-center space-y-2">
      <p class="text-xs font-extrabold text-red-800">ဤမက်ဆေ့ချ်/ပုံကို အားလုံးဆီမှ အပြီးတိုင် ဖျက်မည်လား?</p>
      <p class="text-[11px] text-red-600">မိမိ Chat Box နှင့် မိသားစုဝင်အားလုံး၏ ဖုန်း/Server ထဲမှပါ အပြီးတိုင် ပျက်သွားပါမည်။</p>
    </div>
    <div class="grid grid-cols-2 gap-2 pt-1">
      <button type="button" onclick="closeModal()" class="py-3 rounded-xl bg-gray-100 text-gray-800 font-bold">Cancel</button>
      <button type="button" onclick="executeDeleteChatMessage(${idx})" class="py-3 rounded-xl bg-red-600 text-white font-bold shadow-sm">🗑️ အပြီးဖျက်မည်</button>
    </div>
  `);
};

window.executeDeleteChatMessage = async (idx) => {
  const m = window._lastChatList?.[idx];
  window.closeModal();
  if (!m) return;

  window.showPushBanner('Deleting...', 'အားလုံးဆီမှ အပြီးတိုင် ဖျက်နေပါသည်...');

  if (m.mediaUrl && window.appState.appsScriptUrl && typeof window.extractDriveFileId === 'function') {
    const fileId = window.extractDriveFileId(m.mediaUrl);
    if (fileId) {
      try {
        fetch(window.appState.appsScriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'deleteFile', fileId })
        });
      } catch (e) {}
    }
  }

  // Optimistically remove from local UI immediately
  if (Array.isArray(window._lastChatList)) {
    window._lastChatList = window._lastChatList.filter((_, i) => i !== idx);
    window.renderChatMessagesList(window._lastChatList);
  }

  if (m.id && typeof window._fbDeleteChatMsg === 'function') {
    try {
      await window._fbDeleteChatMsg(m.id);
      window.showPushBanner('Deleted', 'အားလုံးဆီမှ အပြီးတိုင် ဖျက်ပြီးပါပြီ');
    } catch (e) {
      window.showPushBanner('Error', 'ဖျက်ရာတွင် အမှားဖြစ်နေပါသည်');
    }
  }
};

window.viewChatPhoto = (idx) => {
  const m = window._lastChatList?.[idx];
  if (!m || !m.mediaUrl) return;
  const fixedUrl = escChatHtml(window.fixDriveUrl(m.mediaUrl));
  const dlUrl = escChatHtml(typeof window.getDriveDownloadUrl === 'function' ? window.getDriveDownloadUrl(m.mediaUrl) : fixedUrl);
  const canDelete = m.senderId === window.currentUser?.id || window.currentUser?.isAdmin;
  const dateStr = formatPhotoDateBadge(m.ts);

  window.openModal(`${m.senderName || 'Family'} • ${dateStr}`, `
    <div class="bg-gray-900 rounded-2xl overflow-hidden flex items-center justify-center p-2">
      <img src="${fixedUrl}" referrerpolicy="no-referrer" class="max-h-[58dvh] w-auto object-contain rounded-xl" />
    </div>
    <div class="grid ${canDelete ? 'grid-cols-2' : 'grid-cols-1'} gap-2 pt-2">
      <a href="${dlUrl}" download="Yang_Family_Photo.jpg" target="_blank" class="py-2.5 rounded-xl bg-gray-100 text-gray-800 font-bold text-center">⬇ Download</a>
      ${canDelete ? `<button onclick="deleteChatMessage(${idx})" class="py-2.5 rounded-xl bg-red-600 text-white font-bold">🗑️ အားလုံးဆီမှ ဖျက်မည်</button>` : ''}
    </div>
  `);
};

window.renderChatMessagesList = (msgs) => {
  window._lastChatList = msgs || [];
  const box = document.getElementById('chatMessages');
  if (!box) return;
  box.innerHTML = '';
  let lastShownMinute = '';

  window._lastChatList.forEach((m, idx) => {
    const minuteLabel = formatChatMinute(m.ts);
    const showTimeHeader = Boolean(minuteLabel && minuteLabel !== lastShownMinute);
    if (showTimeHeader) lastShownMinute = minuteLabel;

    const isMe = m.senderId === window.currentUser?.id;
    const canDelete = isMe || window.currentUser?.isAdmin;
    const senderObj = (window.appState.members || []).find(x => x.id === m.senderId);
    const avHtml = senderObj?.avatar
      ? `<img src="${escChatHtml(window.fixDriveUrl(senderObj.avatar))}" referrerpolicy="no-referrer" onerror="this.style.display='none'" class="w-7 h-7 rounded-full object-cover shrink-0 bg-red-100" />`
      : `<div class="w-7 h-7 rounded-full bg-red-100 text-red-700 font-bold text-xs flex items-center justify-center shrink-0">${escChatHtml((m.senderName || 'Y')[0])}</div>`;

    let contentHtml = '';
    if (m.kind === 'photo') {
      const imgUrl = escChatHtml(window.fixDriveUrl(m.mediaUrl || ''));
      contentHtml = `<img src="${imgUrl}" referrerpolicy="no-referrer" onclick="viewChatPhoto(${idx})" onload="const b=document.getElementById('chatMessages');if(b)b.scrollTop=b.scrollHeight;" class="rounded-xl max-h-48 object-cover mt-1 cursor-pointer" />`;
    } else if (m.kind === 'voice') {
      contentHtml = `<audio controls src="${escChatHtml(m.mediaUrl || '')}" class="h-8 w-48 mt-1"></audio>`;
    } else if (m.kind === 'sos' || (m.text && m.text.includes('EMERGENCY SOS'))) {
      let mapHref = m.mapsUrl || (m.lat && m.lng ? `https://maps.google.com/?q=${m.lat},${m.lng}` : '');
      if (!mapHref && m.text) {
        const matchUrl = m.text.match(/https?:\/\/maps\.google\.com\/[^\s]+/);
        if (matchUrl) mapHref = matchUrl[0];
      }
      contentHtml = `
        <p class="text-xs font-bold leading-relaxed break-words">${linkifySafeText(m.text || '')}</p>
        ${mapHref ? `
          <a href="${escChatHtml(mapHref)}" target="_blank" rel="noopener noreferrer" class="mt-2 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl ${isMe ? 'bg-white text-red-600' : 'bg-red-600 text-white'} font-extrabold text-[11px] shadow-xs">
            📍 Open Location in Google Maps
          </a>
        ` : ''}
      `;
    } else {
      contentHtml = `<p class="text-xs leading-relaxed break-words">${linkifySafeText(m.text || '')}</p>`;
    }

    // Seen & Checkmark Footer for Sender's Messages
    let seenFooterHtml = '';
    if (isMe) {
      const readers = (Array.isArray(m.seenBy) ? m.seenBy : [])
        .filter(uid => uid !== m.senderId)
        .map(uid => (window.appState.members || []).find(x => x.id === uid)?.nick)
        .filter(Boolean);

      if (readers.length > 0) {
        seenFooterHtml = `<span class="text-[9px] font-bold text-emerald-600">✓✓ Seen by ${escChatHtml(readers.join(', '))}</span>`;
      } else {
        seenFooterHtml = `<span class="text-[9px] font-semibold text-gray-400">✓ Sent</span>`;
      }
    }

    const timeRowHtml = showTimeHeader
      ? `<div class="text-center my-1.5"><span class="text-[10px] text-gray-400/90 font-medium px-2.5 py-0.5 rounded-full bg-gray-200/60">${escChatHtml(minuteLabel)}</span></div>`
      : '';

    box.innerHTML += `
      ${timeRowHtml}
      <div class="flex items-end gap-2 ${isMe ? 'flex-row-reverse' : ''}">
        ${avHtml}
        <div class="max-w-[76%] flex flex-col ${isMe ? 'items-end' : 'items-start'}">
          <div class="rounded-2xl px-3.5 py-2 shadow-2xs ${isMe ? 'bg-red-600 text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-900 rounded-bl-none'}">
            ${!isMe ? `<p class="text-[10px] font-bold text-red-600 mb-0.5">${escChatHtml(m.senderName || 'Member')}</p>` : ''}
            ${contentHtml}
          </div>
          <div class="flex items-center gap-2 mt-0.5 px-1">
            ${seenFooterHtml}
            ${canDelete ? `<button onclick="deleteChatMessage(${idx})" class="text-[10px] text-gray-400 hover:text-red-600 font-bold" title="Delete for Everyone">🗑️ ဖျက်မည်</button>` : ''}
          </div>
        </div>
      </div>`;
  });
  box.scrollTop = box.scrollHeight;
};

window.updateChatActionBtn = () => {
  const inp = document.getElementById('chatInput');
  const micBtn = document.getElementById('chatMicBtn');
  const sendBtn = document.getElementById('chatSendBtn');
  if (!inp || !micBtn || !sendBtn) return;

  const isTyping = document.activeElement === inp || inp.value.trim().length > 0;
  if (isTyping) {
    micBtn.classList.add('hidden');
    sendBtn.classList.remove('hidden');
  } else {
    sendBtn.classList.add('hidden');
    micBtn.classList.remove('hidden');
  }
};

window.sendChatText = async () => {
  const inp = document.getElementById('chatInput');
  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';
  inp.blur();
  window.updateChatActionBtn();

  if (window._fbSendChat) {
    await window._fbSendChat({
      senderId: window.currentUser.id,
      senderName: window.currentUser.nick,
      kind: 'text',
      text,
      ts: Date.now()
    });
  }
  window.broadcastFamilyPush(`💬 ${window.currentUser.nick}`, text);
};

window.sendChatPhoto = async (e) => {
  const file = e.target.files[0]; if (!file) return;
  e.target.value = '';
  const url = await window.uploadFileOrCompress(file, 'Chat');
  if (window._fbSendChat) {
    await window._fbSendChat({
      senderId: window.currentUser.id,
      senderName: window.currentUser.nick,
      kind: 'photo',
      mediaUrl: url,
      ts: Date.now()
    });
  }
  window.broadcastFamilyPush(`📷 ${window.currentUser.nick}`, 'Sent a photo in Family Chat');
};

window.startPushToTalk = async (e) => {
  if (e && e.cancelable) e.preventDefault();
  if (pttActive) return;

  pttActive = true;
  pttCancelled = false;
  pttStartTime = Date.now();

  const micBtn = document.getElementById('chatMicBtn');
  if (micBtn) micBtn.classList.add('scale-110', 'ring-4', 'ring-red-200');

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (!pttActive) {
      stream.getTracks().forEach(t => t.stop());
      return;
    }

    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = ev => { if (ev.data.size > 0) audioChunks.push(ev.data); };
    mediaRecorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      const durationMs = Date.now() - pttStartTime;
      if (pttCancelled || !audioChunks.length || durationMs < 600) {
        if (!pttCancelled && durationMs < 600) {
          window.showPushBanner('Push to Talk', '🎤 Mic ခလုတ်ကို ဖိထားပြီး စကားပြောပါ (Hold to Talk)');
        }
        return;
      }
      const blob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/mp4' });
      const reader = new FileReader();
      reader.onloadend = async () => {
        if (window._fbSendChat) {
          await window._fbSendChat({
            senderId: window.currentUser.id,
            senderName: window.currentUser.nick,
            kind: 'voice',
            mediaUrl: reader.result,
            ts: Date.now()
          });
        }
        window.broadcastFamilyPush(`🎤 ${window.currentUser.nick}`, 'Sent a voice message');
      };
      reader.readAsDataURL(blob);
    };

    mediaRecorder.start();
    recSeconds = 0;
    document.getElementById('recTimer').textContent = '0:00';
    document.getElementById('recordingBar').classList.remove('hidden');
    recInterval = setInterval(() => {
      recSeconds++;
      document.getElementById('recTimer').textContent = `0:${recSeconds < 10 ? '0' + recSeconds : recSeconds}`;
      if (recSeconds >= 30) window.endPushToTalk();
    }, 1000);
  } catch (err) {
    pttActive = false;
    if (micBtn) micBtn.classList.remove('scale-110', 'ring-4', 'ring-red-200');
    window.showPushBanner('Microphone', 'Browser တွင် Mic Permission ခွင့်ပြုပေးပါ');
  }
};

window.endPushToTalk = (e) => {
  if (e && e.cancelable) e.preventDefault();
  if (!pttActive) return;
  pttActive = false;

  const micBtn = document.getElementById('chatMicBtn');
  if (micBtn) micBtn.classList.remove('scale-110', 'ring-4', 'ring-red-200');

  clearInterval(recInterval);
  document.getElementById('recordingBar').classList.add('hidden');
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
  }
};

window.cancelVoiceRec = () => {
  pttCancelled = true;
  pttActive = false;
  const micBtn = document.getElementById('chatMicBtn');
  if (micBtn) micBtn.classList.remove('scale-110', 'ring-4', 'ring-red-200');
  clearInterval(recInterval);
  audioChunks = [];
  document.getElementById('recordingBar').classList.add('hidden');
  if (mediaRecorder && mediaRecorder.state === 'recording') mediaRecorder.stop();
};

// ==================== LIVE LOCATION SHARING (WITH REMOVE / STOP SOS BUTTON) ====================
function initOrRefreshMap() {
  if (!window.L) return;
  if (!mapInstance) {
    mapInstance = L.map('liveMap').setView([16.8409, 96.1735], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(mapInstance);
  }
  mapInstance.invalidateSize();
  window.updateMapPins();
}

window.updateMapPins = () => {
  if (!mapInstance || !window.L) return;
  Object.values(mapMarkers).forEach(m => mapInstance.removeLayer(m));
  mapMarkers = {};
  const entries = Object.values(window.liveLocations);
  entries.forEach(loc => {
    mapMarkers[loc.memberId] = L.marker([loc.lat, loc.lng]).addTo(mapInstance)
      .bindPopup(`<b>${escChatHtml(loc.name)}</b><br><a href="https://maps.google.com/?q=${loc.lat},${loc.lng}" target="_blank" style="color:#DC2626;font-weight:bold;">Open in Google Maps</a>`);
  });
  if (entries.length) mapInstance.setView([entries[0].lat, entries[0].lng], 13);
};

window.startMyLocation = (minutes) => {
  if (!navigator.geolocation) { window.showPushBanner('GPS Error', 'ဤဖုန်းတွင် GPS မရနိုင်ပါ'); return; }
  const expiresAt = Date.now() + minutes * 60000;
  document.getElementById('stopLocBtn').classList.remove('hidden');
  document.getElementById('myLocStatus').textContent = `● Sharing Live (${minutes} mins)`;
  document.getElementById('myLocStatus').className = "text-[11px] text-emerald-600 font-bold";

  if (locWatchId) navigator.geolocation.clearWatch(locWatchId);
  locWatchId = navigator.geolocation.watchPosition(async (pos) => {
    const payload = { memberId: window.currentUser.id, name: window.currentUser.nick, lat: pos.coords.latitude, lng: pos.coords.longitude, active: true, expiresAt };
    window.liveLocations[window.currentUser.id] = payload;
    window.renderActiveSharers();
    window.updateMapPins();
    if (window._fbSaveLocation) await window._fbSaveLocation(window.currentUser.id, payload);
  }, () => {}, { enableHighAccuracy: true });

  clearTimeout(locExpireTimer);
  locExpireTimer = setTimeout(() => window.stopMyLocation(), minutes * 60000);
  window.broadcastFamilyPush(`📍 ${window.currentUser.nick}`, `Live Location စတင်မျှဝေနေပါသည် (${minutes} mins)`);
};

window.stopMyLocation = async () => {
  await window.removeSharedLocation(window.currentUser.id);
};

window.removeSharedLocation = async (memberId) => {
  if (memberId === window.currentUser?.id) {
    if (locWatchId) navigator.geolocation.clearWatch(locWatchId);
    clearTimeout(locExpireTimer);
    document.getElementById('stopLocBtn').classList.add('hidden');
    document.getElementById('myLocStatus').textContent = "လက်ရှိ ပိတ်ထားပါသည် (Private)";
    document.getElementById('myLocStatus').className = "text-[11px] text-gray-500";
  }
  delete window.liveLocations[memberId];
  window.renderActiveSharers();
  window.updateMapPins();
  if (window._fbSaveLocation) {
    await window._fbSaveLocation(memberId, { active: false, isSos: false, expiresAt: 0 });
  }
  window.showPushBanner('Location Stopped', 'တည်နေရာမျှဝေမှုကို ပိတ်လိုက်ပါပြီ');
};

window.renderActiveSharers = () => {
  const list = Object.values(window.liveLocations);
  const badge = document.getElementById('homeLocBadge');
  if (badge) badge.textContent = `${list.length} Live`;
  const box = document.getElementById('activeSharersList');
  if (!box) return;
  box.innerHTML = list.map(l => {
    const canRemove = l.memberId === window.currentUser?.id || window.currentUser?.role === 'adult';
    return `
      <div class="bg-white border ${l.isSos ? 'border-red-300 bg-red-50/40' : 'border-emerald-200'} rounded-2xl p-3 flex items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="text-xs font-extrabold text-gray-900 truncate">${l.isSos ? '🆘' : '📍'} ${escChatHtml(l.name)} ${l.isSos ? '(SOS Alert)' : '(Sharing Live)'}</p>
          <p class="text-[11px] text-gray-500">${l.lat.toFixed(4)}, ${l.lng.toFixed(4)}</p>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <a href="https://maps.google.com/?q=${l.lat},${l.lng}" target="_blank" class="px-2.5 py-1.5 rounded-xl bg-red-600 text-white text-[11px] font-bold">Google Maps</a>
          ${canRemove ? `<button onclick="removeSharedLocation('${l.memberId}')" class="px-2.5 py-1.5 rounded-xl bg-gray-900 text-white text-[11px] font-bold" title="Stop / Remove">✕ ဖျက်မည်</button>` : ''}
        </div>
      </div>
    `;
  }).join('') || '<p class="text-xs text-gray-400 text-center py-2">လက်ရှိ Location Share ထားသူ မရှိသေးပါ</p>';
};

// ==================== ADMIN SETTINGS (DRIVE PULL OUT / PULL IN, EDIT EMAIL BUTTON & KIDS PIN) ====================
window.openAdminSettings = () => {
  const adultRows = window.appState.members.filter(m => m.role === 'adult').map(m => `
    <div class="bg-gray-50 p-2.5 rounded-xl border border-gray-200 space-y-1.5">
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="font-bold text-gray-900 truncate">${escChatHtml(m.name)} (@${escChatHtml(m.nick)}) <span class="text-gray-400">• ${escChatHtml(m.fam)}</span></p>
          <p id="lblEmail_${m.id}" class="text-[11px] text-gray-500 truncate">${escChatHtml(m.email || 'Email မထည့်ရသေးပါ')}</p>
        </div>
        <button type="button" onclick="toggleEditMemberEmail('${m.id}')" class="px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-800 text-[10px] font-extrabold shrink-0">✎ Edit</button>
      </div>
      <div id="boxEmail_${m.id}" class="hidden flex gap-1.5 pt-1">
        <input id="inpEmail_${m.id}" type="email" value="${escChatHtml(m.email || '')}" placeholder="Gmail လိပ်စာ ထည့်ပါ..." class="flex-1 bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold" />
        <button type="button" onclick="saveMemberEmailBtn('${m.id}')" class="px-3 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-bold">Save</button>
      </div>
    </div>
  `).join('');

  const kidRows = window.appState.members.filter(m => m.role === 'kid').map(k => `
    <div class="bg-gray-50 p-2.5 rounded-xl border border-gray-200 flex items-center justify-between gap-2">
      <div>
        <p class="font-bold text-gray-900">${escChatHtml(k.name)} (@${escChatHtml(k.nick)})</p>
        <p class="text-[10px] text-gray-500">${escChatHtml(k.fam)} • Current PIN: <b class="text-red-600">${escChatHtml(k.pin || '----')}</b></p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <input id="inpKidPin_${k.id}" type="tel" maxlength="4" pattern="[0-9]*" value="${escChatHtml(k.pin || '')}" class="w-16 text-center bg-white border border-gray-300 rounded-lg py-1.5 text-xs font-black tracking-widest" />
        <button type="button" onclick="saveKidPinBtn('${k.id}')" class="px-2.5 py-1.5 rounded-lg bg-gray-900 text-white text-[11px] font-bold">Save</button>
      </div>
    </div>
  `).join('');

  window.openModal('⚙️ Family Admin Settings', `
    <div class="space-y-2">
      <p class="font-extrabold text-red-600">1. Google Apps Script URL & Drive Sync</p>
      <input id="inpScriptUrl" type="url" value="${escChatHtml(window.appState.appsScriptUrl || '')}" placeholder="https://script.google.com/macros/s/.../exec" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-semibold" />
      <div class="grid grid-cols-2 gap-2">
        <button type="button" onclick="saveScriptUrl()" class="py-2 rounded-xl bg-gray-900 text-white font-bold">Save URL</button>
        <button type="button" onclick="triggerTestServerPush()" class="py-2 rounded-xl bg-red-600 text-white font-bold">🔔 Test Push Noti</button>
      </div>

      <div class="grid grid-cols-2 gap-2 pt-1">
        <button type="button" onclick="triggerDrivePullOut()" class="py-2.5 px-2 rounded-xl bg-emerald-600 text-white font-extrabold text-[11px] leading-tight">
          ⬆️ Pull Out (Backup)<br><span class="text-[9px] font-normal text-emerald-100">Drive သို့ သိမ်းဆည်းမည်</span>
        </button>
        <button type="button" onclick="triggerDrivePullIn()" class="py-2.5 px-2 rounded-xl bg-blue-600 text-white font-extrabold text-[11px] leading-tight">
          ⬇️ Pull In (Restore)<br><span class="text-[9px] font-normal text-blue-100">Drive မှ ပြန်ထည့်မည်</span>
        </button>
      </div>
    </div>

    <div class="space-y-2 pt-3 border-t border-gray-100">
      <p class="font-extrabold text-red-600">2. Adult Gmail Accounts (Edit နှိပ်၍ ပြင်ဆင်ပါ)</p>
      ${adultRows}
    </div>

    <div class="space-y-2 pt-3 border-t border-gray-100">
      <p class="font-extrabold text-red-600">3. Kids 4-Digit Login PINs (ကလေး ၃ ဦး PIN ပြင်ရန်)</p>
      ${kidRows}
    </div>
  `);
};

window.triggerTestServerPush = async () => {
  if (!window.appState.appsScriptUrl) {
    window.showPushBanner('URL Required', 'Google Apps Script URL အရင်ထည့်ပါ');
    return;
  }
  window.showPushBanner('Testing Push...', 'Server မှ မိသားစုဖုန်းများဆီ Push Noti စမ်းပို့နေပါသည်...');
  try {
    const res = await fetch(window.appState.appsScriptUrl, {
      method: 'POST',
      body: JSON.stringify({
        action: 'testNotify',
        title: '🔔 楊家 Family Push Test',
        body: `${window.currentUser?.nick || 'Admin'} မှ Push Notification စမ်းသပ်ပေးပို့လိုက်ပါသည်`
      })
    });
    const data = await res.json();
    if (data?.ok) {
      window.showPushBanner('Push Result', `Tokens: ${data.totalTokens || 0} ခုတွေ့ရှိပြီး ${data.sentCount || 0} ဖုန်းဆီ ပို့ပြီးပါပြီ ${data.error || data.lastErr || ''}`);
    } else {
      window.showPushBanner('Push Error', data?.error || 'Server Error');
    }
  } catch (e) {
    window.showPushBanner('Network Error', 'Apps Script URL သို့ ချိတ်ဆက်မရပါ (New Version Deploy ပြန်လုပ်ပါ)');
  }
};

window.toggleEditMemberEmail = (mId) => {
  const box = document.getElementById(`boxEmail_${mId}`);
  if (box) box.classList.toggle('hidden');
};

window.saveMemberEmailBtn = async (mId) => {
  const inp = document.getElementById(`inpEmail_${mId}`);
  const m = window.appState.members.find(x => x.id === mId);
  if (m && inp) {
    m.email = inp.value.trim();
    await window.saveState();
    const lbl = document.getElementById(`lblEmail_${mId}`);
    if (lbl) lbl.textContent = m.email || 'Email မထည့်ရသေးပါ';
    document.getElementById(`boxEmail_${mId}`)?.classList.add('hidden');
    window.showPushBanner('Saved', `${m.nick} ၏ Gmail ကို သိမ်းဆည်းပြီးပါပြီ`);
  }
};

window.saveKidPinBtn = async (kId) => {
  const inp = document.getElementById(`inpKidPin_${kId}`);
  const val = (inp?.value || '').trim();
  if (!/^\d{4}$/.test(val)) {
    window.showPushBanner('Invalid PIN', 'ဂဏန်း ၄ လုံး တိတိ ရိုက်ထည့်ပါ');
    return;
  }
  const k = window.appState.members.find(x => x.id === kId);
  if (k) {
    k.pin = val;
    await window.saveState();
    window.showPushBanner('PIN Updated', `${k.nick} ၏ PIN အသစ် (${val}) သိမ်းဆည်းပြီးပါပြီ`);
  }
};

window.saveScriptUrl = async () => {
  const url = document.getElementById('inpScriptUrl').value.trim();
  window.appState.appsScriptUrl = url;
  try { localStorage.setItem('yang_apps_script_url', url); } catch (e) {}
  await window.saveState();
  window.showPushBanner('Saved', 'Google Apps Script URL သိမ်းဆည်းပြီးပါပြီ');
};

// PULL OUT: Save complete appState snapshot to Google Drive before updating
window.triggerDrivePullOut = async () => {
  if (!window.appState.appsScriptUrl) {
    window.showPushBanner('URL Required', 'Google Apps Script URL အရင်ထည့်ပါ');
    return;
  }
  window.showPushBanner('Pulling Out...', 'ဒေတာအားလုံးကို Google Drive (Backups) သို့ သိမ်းဆည်းနေပါသည်...');
  try {
    await fetch(window.appState.appsScriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'backup', stateJson: JSON.stringify(window.appState) })
    });
    setTimeout(() => window.showPushBanner('Pull Out Complete ✓', 'Google Drive ထဲသို့ ဒေတာအားလုံး သိမ်းဆည်းပြီးပါပြီ'), 1500);
  } catch (e) {}
};

// PULL IN: Restore latest backup JSON from Google Drive
window.triggerDrivePullIn = async () => {
  if (!window.appState.appsScriptUrl) {
    window.showPushBanner('URL Required', 'Google Apps Script URL အရင်ထည့်ပါ');
    return;
  }
  window.showPushBanner('Pulling In...', 'Google Drive မှ နောက်ဆုံးသိမ်းထားသော ဒေတာများကို ပြန်ဆွဲယူနေပါသည်...');
  try {
    const res = await fetch(window.appState.appsScriptUrl, {
      method: 'POST',
      body: JSON.stringify({ action: 'restore' })
    });
    const data = await res.json();
    if (data?.ok && data?.state) {
      const keepUrl = window.appState.appsScriptUrl;
      window.appState = window.sanitizeAppStateUrls({ ...window.appState, ...data.state, appsScriptUrl: keepUrl });
      await window.saveState();
      window.closeModal();
      window.showPushBanner('Pull In Complete ✓', `Google Drive (${data.fileName || 'Backup'}) မှ ဒေတာများ ပြန်ထည့်ပြီးပါပြီ`);
    } else {
      window.showPushBanner('Restore Info', data?.error || 'Google Drive ထဲတွင် Backup ဖိုင် မတွေ့သေးပါ');
    }
  } catch (e) {
    window.showPushBanner('Restore Error', 'Google Drive မှ ပြန်ဆွဲယူရာတွင် အမှားဖြစ်နေပါသည်');
  }
};

window.triggerAvatarUpload = (mId) => { avatarTargetMemberId = mId; document.getElementById('avatarInput').click(); };
window.handleAvatarFile = async (e) => {
  const file = e.target.files[0]; if (!file || !avatarTargetMemberId) return;
  e.target.value = '';
  const url = await window.uploadFileOrCompress(file, 'Avatars');
  const m = window.appState.members.find(x => x.id === avatarTargetMemberId);
  if (m) {
    m.avatar = url;
    if (window.currentUser && window.currentUser.id === m.id) {
      window.currentUser.avatar = url;
    }
    await window.saveState();
    if (typeof window.renderChatMessagesList === 'function' && Array.isArray(window._lastChatList)) {
      window.renderChatMessagesList(window._lastChatList);
    }
  }
};

window.enablePushNotifications = () => {
  if (window._fbEnablePush) window._fbEnablePush(false);
  else window.showPushBanner('Notification Ready', 'In-App Alerts များ အဆင်သင့်ဖြစ်ပါပြီ');
};

function renderBrandLogos() {
  if (typeof window.getYangLogoSvg !== 'function') return;
  const pushLogo = document.getElementById('pushLogoBox');
  const loginLogo = document.getElementById('loginLogoBox');
  const headerLogo = document.getElementById('headerLogoBtn');
  if (pushLogo) pushLogo.innerHTML = window.getYangLogoSvg('w-6 h-6');
  if (loginLogo) loginLogo.innerHTML = window.getYangLogoSvg('w-12 h-12');
  if (headerLogo) headerLogo.innerHTML = window.getYangLogoSvg('w-6 h-6');
}

// INSTANT SYNCHRONOUS BOOTSTRAP
renderBrandLogos();
initGoogleSignInButton();
if (typeof window.setLang === 'function') window.setLang(window.currentLang);
window.syncBellIndicator();
const _savedSessionId = localStorage.getItem('yang_session_id');
if (_savedSessionId) {
  const _found = window.appState.members.find(m => m.id === _savedSessionId);
  if (_found) window.completeLogin(_found);
}
setTimeout(() => {
  const badge = document.getElementById('connStatus');
  if (badge && badge.textContent.includes('Syncing')) badge.textContent = "● Local Ready (Slow Net)";
}, 6000);
