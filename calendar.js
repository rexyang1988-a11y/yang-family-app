let calViewYear = new Date().getFullYear();
let calViewMonth = new Date().getMonth();
let calSelectedDate = null;

function escCalHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getLocalToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoDate(str) {
  const [y, m, d] = (str || '').split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

function formatShortDate(str) {
  const d = parseIsoDate(str);
  return `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}`;
}

function buildExpandedCalendarItems() {
  const today = getLocalToday();
  const list = [];

  (window.appState.events || []).forEach((ev, idx) => {
    if (ev.type === 'birthday' || ev.type === 'anniversary') {
      const base = parseIsoDate(ev.date);
      [today.getFullYear(), today.getFullYear() + 1].forEach(yr => {
        const occ = new Date(yr, base.getMonth(), base.getDate());
        const diffDays = Math.round((occ - today) / 86400000);
        list.push({
          ...ev,
          origIndex: idx,
          occDate: toIsoDate(occ),
          diffDays,
          isHoliday: false
        });
      });
    } else {
      const occ = parseIsoDate(ev.date);
      const diffDays = Math.round((occ - today) / 86400000);
      list.push({
        ...ev,
        origIndex: idx,
        occDate: ev.date,
        diffDays,
        isHoliday: false
      });
    }
  });

  (MM_HOLIDAYS || []).forEach(h => {
    const occ = parseIsoDate(h.date);
    const diffDays = Math.round((occ - today) / 86400000);
    list.push({
      id: 'mm-' + h.date,
      origIndex: -1,
      type: 'holiday',
      title: h.title,
      date: h.date,
      occDate: h.date,
      time: 'Myanmar Public Holiday',
      color: '#7C3AED',
      fam: 'ALL',
      assignee: '',
      diffDays,
      isHoliday: true
    });
  });

  return list;
}

window.shiftCalMonth = (delta) => {
  calViewMonth += delta;
  if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
  if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }
  calSelectedDate = null;
  window.renderCalendarPage();
};

window.resetCalToToday = () => {
  const now = new Date();
  calViewYear = now.getFullYear();
  calViewMonth = now.getMonth();
  calSelectedDate = null;
  window.renderCalendarPage();
};

window.selectCalDate = (iso) => {
  calSelectedDate = (calSelectedDate === iso) ? null : iso;
  window.renderCalendarPage();
};

window.clearSelectedCalDate = () => {
  calSelectedDate = null;
  window.renderCalendarPage();
};

window.renderCalendarPage = () => {
  const today = getLocalToday();
  const todayIso = toIsoDate(today);
  const allItems = buildExpandedCalendarItems();

  const currLabel = new Date(calViewYear, calViewMonth, 1).toLocaleString('en-US', { month: 'long' });
  const prevLabel = new Date(calViewYear, calViewMonth - 1, 1).toLocaleString('en-US', { month: 'long' });
  const nextLabel = new Date(calViewYear, calViewMonth + 1, 1).toLocaleString('en-US', { month: 'long' });

  document.getElementById('calCurrMonthLabel').textContent = currLabel;
  document.getElementById('calCurrYearLabel').textContent = calViewYear;
  document.getElementById('calPrevMonthBtn').textContent = prevLabel;
  document.getElementById('calNextMonthBtn').textContent = nextLabel;

  const firstDay = new Date(calViewYear, calViewMonth, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();
  const prevMonthDays = new Date(calViewYear, calViewMonth, 0).getDate();

  let gridHtml = '';

  for (let i = startOffset - 1; i >= 0; i--) {
    gridHtml += `<div class="h-11 flex flex-col items-center justify-center text-gray-300 text-xs font-medium">${prevMonthDays - i}</div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${calViewYear}-${String(calViewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = iso === todayIso;
    const isSelected = iso === calSelectedDate;
    const dayItems = allItems.filter(it => it.occDate === iso);

    const dots = dayItems.slice(0, 3).map(it =>
      `<span class="w-1.5 h-1.5 rounded-full" style="background:${isToday ? '#FFFFFF' : (it.color || '#DC2626')}"></span>`
    ).join('');

    let circleCls = 'text-gray-800 hover:bg-gray-100';
    if (isToday) circleCls = 'bg-red-600 text-white font-black shadow-md shadow-red-200';
    else if (isSelected) circleCls = 'bg-red-50 text-red-600 font-black ring-2 ring-red-500';

    gridHtml += `
      <button onclick="selectCalDate('${iso}')" class="h-11 flex flex-col items-center justify-center rounded-2xl transition">
        <span class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${circleCls}">${day}</span>
        <div class="flex gap-0.5 h-1.5 mt-0.5">${dots}</div>
      </button>
    `;
  }

  const totalCells = startOffset + daysInMonth;
  const trailing = (7 - (totalCells % 7)) % 7;
  for (let t = 1; t <= trailing; t++) {
    gridHtml += `<div class="h-11 flex flex-col items-center justify-center text-gray-300 text-xs font-medium">${t}</div>`;
  }
  document.getElementById('calendarGrid').innerHTML = gridHtml;

  const headerEl = document.getElementById('calBannerHeader');
  const resetBtn = document.getElementById('calResetFilterBtn');
  let bannerItems = [];

  if (calSelectedDate) {
    headerEl.textContent = `📅 ${formatShortDate(calSelectedDate)} အစီအစဉ်များ`;
    resetBtn.classList.remove('hidden');
    bannerItems = allItems.filter(it => it.occDate === calSelectedDate);
  } else {
    headerEl.textContent = `✨ နောက် ၂ ပတ်အတွင်း (Next 14 Days)`;
    resetBtn.classList.add('hidden');
    bannerItems = allItems
      .filter(it => it.diffDays >= 0 && it.diffDays <= 14)
      .sort((a, b) => a.diffDays - b.diffDays);
  }

  const upcomingFamilyCount = allItems.filter(it => !it.isHoliday && it.diffDays >= 0 && it.diffDays <= 14).length;
  const homeCalBadge = document.getElementById('homeCalBadge');
  if (homeCalBadge) homeCalBadge.textContent = upcomingFamilyCount;

  const isKid = window.currentUser?.role === 'kid';
  window._lastBannerItems = bannerItems;

  document.getElementById('calendarBannerList').innerHTML = bannerItems.map((it, bIdx) => {
    const icon = it.type === 'holiday' ? '🇲🇲' : (it.type === 'birthday' ? '🎂' : (it.type === 'anniversary' ? '💍' : (it.type === 'task' ? '✅' : '📅')));
    const dayTag = it.diffDays === 0 ? 'Today' : (it.diffDays === 1 ? 'Tomorrow' : (it.diffDays > 1 ? `In ${it.diffDays} days` : formatShortDate(it.occDate)));
    const locLine = it.locationName ? ` • 📍 ${escCalHtml(it.locationName)}` : '';

    return `
      <div onclick="openCalendarItemDetails(${bIdx})" class="rounded-3xl p-4 text-white shadow-sm cursor-pointer active:scale-[0.99] transition" style="background:${it.color || '#DC2626'}">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-extrabold uppercase tracking-wider text-white/80">${formatShortDate(it.occDate)} • ${dayTag}</span>
            </div>
            <h4 class="font-extrabold text-sm mt-1 leading-snug">${icon} ${escCalHtml(it.title)}</h4>
            <p class="text-[11px] text-white/90 mt-1">${escCalHtml(it.time || 'All Day')}${it.fam && it.fam !== 'ALL' ? ` • ${escCalHtml(it.fam)}` : ''}${locLine}</p>
          </div>
          ${(!isKid && !it.isHoliday && it.origIndex >= 0)
            ? `<button onclick="event.stopPropagation(); deleteEvent(${it.origIndex})" class="w-7 h-7 rounded-full bg-black/20 hover:bg-black/35 text-white text-xs flex items-center justify-center shrink-0">✕</button>`
            : '<span class="text-white/75 text-xs font-bold shrink-0">›</span>'}
        </div>

        ${it.type === 'task' ? `
          <div class="mt-3 pt-2.5 border-t border-white/20 flex items-center justify-between" onclick="event.stopPropagation()">
            ${it.assignee
              ? `<span class="text-[11px] font-bold bg-black/25 px-3 py-1 rounded-full">✓ ငါကြိုမယ်: ${escCalHtml(it.assignee)}</span>`
              : `<span class="text-[11px] text-white/80">တာဝန်ယူမည့်သူ မရှိသေးပါ</span>`}
            ${!isKid ? `<button onclick="claimTask(${it.origIndex})" class="text-[11px] font-extrabold bg-white text-gray-900 px-3 py-1 rounded-full shadow-xs">${it.assignee ? 'Change' : '✓ ငါကြိုမယ်'}</button>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }).join('') || `
    <div class="bg-white border border-gray-200 rounded-3xl p-6 text-center">
      <p class="text-xs font-semibold text-gray-500">${calSelectedDate ? 'ဤရက်တွင် အစီအစဉ် မရှိပါ' : 'နောက် ၂ ပတ်အတွင်း ပွဲနှင့် မွေးနေ့ မရှိသေးပါ'}</p>
    </div>
  `;
};

window.openCalendarItemDetails = (bIdx) => {
  const it = window._lastBannerItems?.[bIdx];
  if (!it) return;
  const icon = it.type === 'holiday' ? '🇲🇲' : (it.type === 'birthday' ? '🎂' : (it.type === 'anniversary' ? '💍' : (it.type === 'task' ? '✅' : '📅')));
  const isKid = window.currentUser?.role === 'kid';
  const hasMap = Boolean(it.locationUrl && it.locationUrl.trim());
  const mapQueryUrl = hasMap ? it.locationUrl.trim() : (it.locationName ? `https://maps.google.com/?q=${encodeURIComponent(it.locationName)}` : '');

  window.openModal(`${icon} Event Details`, `
    <div class="rounded-2xl p-4 text-white space-y-1.5" style="background:${it.color || '#DC2626'}">
      <span class="text-[10px] font-bold uppercase tracking-wider text-white/80">${escCalHtml(it.type)}</span>
      <h4 class="text-base font-black leading-snug">${escCalHtml(it.title)}</h4>
      <p class="text-xs text-white/90">📅 ${formatShortDate(it.occDate)} (${escCalHtml(it.occDate)}) • ⏰ ${escCalHtml(it.time || 'All Day')}</p>
    </div>

    <div class="bg-gray-50 rounded-2xl p-3.5 space-y-2 border border-gray-200">
      <div class="flex justify-between"><span class="text-gray-500">Family:</span><b>${escCalHtml(it.fam || 'ALL')}</b></div>
      ${it.assignee ? `<div class="flex justify-between"><span class="text-gray-500">Assigned To:</span><b class="text-emerald-700">${escCalHtml(it.assignee)}</b></div>` : ''}
      ${it.locationName ? `<div class="flex justify-between"><span class="text-gray-500">📍 Location:</span><b>${escCalHtml(it.locationName)}</b></div>` : ''}
    </div>

    ${mapQueryUrl ? `
      <a href="${escCalHtml(mapQueryUrl)}" target="_blank" rel="noopener noreferrer" class="w-full py-3 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center gap-1.5 shadow-xs">
        📍 Open Location in Google Maps
      </a>
    ` : ''}

    ${(!isKid && !it.isHoliday && it.origIndex >= 0) ? `
      <button onclick="closeModal(); deleteEvent(${it.origIndex})" class="w-full py-2.5 rounded-xl bg-red-50 text-red-600 font-bold">🗑️ Delete Event</button>
    ` : ''}
  `);
};

window.renderNewsTicker = () => {
  const allItems = buildExpandedCalendarItems();
  const userFam = window.currentUser?.fam || 'FAM-04';
  const items = [];

  allItems.forEach(it => {
    if (it.isHoliday) return;
    if ((it.type === 'birthday' || it.type === 'anniversary') && (it.fam === userFam || it.fam === 'FAM-01' || it.fam === 'ALL')) {
      if (it.diffDays === 0) items.push(`🎂 ယနေ့သည် ${it.title} ဖြစ်ပါသည်!`);
      else if (it.diffDays > 0 && it.diffDays <= 3) items.push(`🎂 နောက် ${it.diffDays} ရက်ဆိုလျှင် ${it.title} ရောက်ပါမည်`);
    } else if ((it.type === 'event' || it.type === 'task') && it.diffDays >= 0 && it.diffDays <= 7) {
      items.push(`📅 ${it.title} (${it.occDate})${it.locationName ? ' @ ' + it.locationName : ''}${it.assignee ? ' • ငါကြိုမယ်: ' + it.assignee : ''}`);
    }
  });

  if (!items.length) items.push("楊家 Yang Family Digital Vault & Management • စာရွက်စာတမ်းနှင့် မိသားစုစီမံခန့်ခွဲမှု");
  document.getElementById('newsTickerText').textContent = items.join("   •   ") + "   •   ";
};

window.openEventModal = () => {
  if (window.currentUser?.role === 'kid') return;
  const defaultDate = calSelectedDate || toIsoDate(getLocalToday());
  window.openModal('Add Family Event / Birthday', `
    <div class="space-y-2.5">
      <select id="evType" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold">
        <option value="event">📅 Family Event (မိသားစုပွဲ)</option>
        <option value="birthday">🎂 Birthday (မွေးနေ့)</option>
        <option value="anniversary">💍 Anniversary (နှစ်ပတ်လည်)</option>
        <option value="task">✅ Task / Pickup (ငါကြိုမယ်)</option>
      </select>
      <input id="evTitle" type="text" placeholder="ခေါင်းစဉ် (ဥပမာ - Family Dinner / Grandma Birthday)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
      <div class="grid grid-cols-2 gap-2">
        <input id="evDate" type="date" value="${defaultDate}" class="border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
        <input id="evTime" type="text" placeholder="06:30 PM" class="border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
      </div>

      <div class="bg-blue-50/70 border border-blue-100 rounded-2xl p-3 space-y-2">
        <p class="text-[11px] font-extrabold text-blue-700">📍 Location (Optional)</p>
        <input id="evLocName" type="text" placeholder="Location Name (ဥပမာ - Bahan Home / Lotteria)" class="w-full bg-white border border-gray-300 rounded-xl p-2 text-xs font-bold" />
        <input id="evLocUrl" type="url" placeholder="Google Maps Link (https://maps.google.com/...)" class="w-full bg-white border border-gray-300 rounded-xl p-2 text-xs" />
      </div>

      <div class="grid grid-cols-2 gap-2">
        <select id="evFam" class="border border-gray-300 rounded-xl p-2.5 text-xs font-bold">
          <option value="ALL">All Families</option>
          <option value="FAM-01">FAM-01 (Grandparents)</option>
          <option value="FAM-02">FAM-02 (Eddie & Sandar)</option>
          <option value="FAM-03">FAM-03 (Chris & Kate)</option>
          <option value="FAM-04">FAM-04 (Rex & Mwee)</option>
        </select>
        <select id="evColor" class="border border-gray-300 rounded-xl p-2.5 text-xs font-bold">
          <option value="#DC2626">🔴 Red Card</option>
          <option value="#2563EB">🔵 Blue Card</option>
          <option value="#059669">🟢 Green Card</option>
          <option value="#D97706">🟠 Amber Card</option>
        </select>
      </div>
      <button onclick="saveNewEvent()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Event</button>
    </div>
  `);
};

window.saveNewEvent = async () => {
  const title = document.getElementById('evTitle').value.trim();
  const date = document.getElementById('evDate').value;
  if (!title || !date) return;
  const locationName = document.getElementById('evLocName').value.trim();
  const locationUrl = document.getElementById('evLocUrl').value.trim();

  window.appState.events.push({
    id: 'e' + Date.now(),
    type: document.getElementById('evType').value,
    title,
    date,
    time: document.getElementById('evTime').value.trim() || 'All Day',
    locationName,
    locationUrl,
    fam: document.getElementById('evFam').value,
    color: document.getElementById('evColor').value,
    assignee: ''
  });
  const d = parseIsoDate(date);
  calViewYear = d.getFullYear();
  calViewMonth = d.getMonth();
  await window.saveState();
  window.closeModal();
};

window.claimTask = async (idx) => {
  if (idx < 0 || !window.appState.events[idx]) return;
  window.appState.events[idx].assignee = window.currentUser.nick;
  window.broadcastFamilyPush('ငါကြိုမယ် (Task Claimed)', `${window.currentUser.nick} မှ "${window.appState.events[idx].title}" ကို တာဝန်ယူလိုက်ပါပြီ`);
  await window.saveState();
};

window.deleteEvent = async (idx) => {
  if (idx < 0) return;
  window.appState.events.splice(idx, 1);
  await window.saveState();
};
