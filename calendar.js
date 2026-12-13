const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const HOLIDAY_COLOR = "#7C3AED"; // Dedicated Royal Purple for Myanmar Public Holidays

const _nowCal = new Date();
let calViewYear = _nowCal.getFullYear();
let calViewMonth = _nowCal.getMonth();
let selectedCalDate = null;

function pad2(n) { return n < 10 ? '0' + n : '' + n; }
function formatDateStr(y, mZero, d) { return `${y}-${pad2(mZero + 1)}-${pad2(d)}`; }
function formatHumanDate(dObj) {
  return `${dObj.getDate()} ${MONTH_NAMES[dObj.getMonth()].slice(0, 3)} ${dObj.getFullYear()}`;
}

window.shiftCalMonth = (delta) => {
  calViewMonth += delta;
  if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
  if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }
  window.renderCalendarPage();
};

window.resetCalToToday = () => {
  const now = new Date();
  calViewYear = now.getFullYear();
  calViewMonth = now.getMonth();
  selectedCalDate = null;
  window.renderCalendarPage();
};

window.selectCalDate = (dateStr) => {
  selectedCalDate = (selectedCalDate === dateStr) ? null : dateStr;
  window.renderCalendarPage();
};

window.clearSelectedCalDate = () => {
  selectedCalDate = null;
  window.renderCalendarPage();
};

// Top Red News Ticker (Excludes Myanmar Public Holidays as requested)
window.renderNewsTicker = () => {
  const items = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  (window.appState.events || []).forEach(ev => {
    if ((ev.type === 'birthday' || ev.type === 'anniversary') && ev.date) {
      const parts = ev.date.split('-').map(Number);
      const next = new Date(today.getFullYear(), parts[1] - 1, parts[2]);
      if (next < today) next.setFullYear(today.getFullYear() + 1);
      const diff = Math.round((next - today) / 86400000);
      if (diff >= 0 && diff <= 3 && (ev.fam === window.currentUser?.fam || ev.fam === 'ALL')) {
        items.push(`🎂 ${ev.title} (${diff === 0 ? 'Today!' : diff + ' ရက်အလို'})`);
      }
    } else if (ev.type === 'task' && ev.assignee) {
      items.push(`✅ ${ev.title} — ${ev.assignee} တာဝန်ယူထားသည်`);
    } else if (ev.type === 'event') {
      items.push(`📅 ${ev.title} (${ev.date})`);
    }
  });

  if (!items.length) items.push("楊家 Yang Family Digital Vault & Management • စာရွက်စာတမ်းနှင့် မိသားစုစီမံခန့်ခွဲမှု");
  document.getElementById('newsTickerText').textContent = items.join("   •   ") + "   •   ";
};

function getDotsForCalendarCell(y, mZero, d) {
  const cellStr = formatDateStr(y, mZero, d);
  const colors = [];

  (window.appState.events || []).forEach(ev => {
    if (!ev.date) return;
    const parts = ev.date.split('-').map(Number);
    const isExact = ev.date === cellStr;
    const isAnnual = (ev.type === 'birthday' || ev.type === 'anniversary') && (parts[1] - 1) === mZero && parts[2] === d;
    if (isExact || isAnnual) colors.push(ev.color || '#DC2626');
  });

  MM_HOLIDAYS.forEach(h => {
    if (h.date === cellStr) colors.push(HOLIDAY_COLOR);
  });

  return colors;
}

function getUpcomingTwoWeekItems() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const list = [];

  (window.appState.events || []).forEach((ev, idx) => {
    if (!ev.date) return;
    const parts = ev.date.split('-').map(Number);
    if (parts.length !== 3) return;
    let occ;
    if (ev.type === 'birthday' || ev.type === 'anniversary') {
      occ = new Date(today.getFullYear(), parts[1] - 1, parts[2]);
      if (occ < today) occ.setFullYear(today.getFullYear() + 1);
    } else {
      occ = new Date(parts[0], parts[1] - 1, parts[2]);
    }
    const diffDays = Math.round((occ - today) / 86400000);
    if (diffDays >= 0 && diffDays <= 14) {
      list.push({ isHoliday: false, ev, idx, occ, diffDays });
    }
  });

  MM_HOLIDAYS.forEach(h => {
    const parts = h.date.split('-').map(Number);
    const occ = new Date(parts[0], parts[1] - 1, parts[2]);
    const diffDays = Math.round((occ - today) / 86400000);
    if (diffDays >= 0 && diffDays <= 14) {
      list.push({
        isHoliday: true,
        ev: { type: 'holiday', title: h.title, date: h.date, color: HOLIDAY_COLOR, fam: 'ALL' },
        idx: -1,
        occ,
        diffDays
      });
    }
  });

  list.sort((a, b) => a.diffDays - b.diffDays);
  return list;
}

function renderAvatarStack(famCode) {
  let pool = window.appState.members || [];
  if (famCode && famCode !== 'ALL') {
    const famMembers = pool.filter(m => m.fam === famCode);
    if (famMembers.length) pool = famMembers;
  }
  const shown = pool.slice(0, 3);
  const extra = pool.length - shown.length;
  const bgPalette = ['bg-amber-500', 'bg-emerald-500', 'bg-sky-500'];

  const circles = shown.map((m, i) => m.avatar
    ? `<img src="${m.avatar}" class="w-6 h-6 rounded-full object-cover ring-2 ring-white -ml-1.5 first:ml-0" />`
    : `<span class="w-6 h-6 rounded-full ${bgPalette[i % bgPalette.length]} text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white -ml-1.5 first:ml-0">${(m.nick || 'Y')[0]}</span>`
  ).join('');

  const plusBadge = extra > 0
    ? `<span class="w-6 h-6 rounded-full bg-red-600 text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white -ml-1.5">+${extra}</span>`
    : '';

  return `<div class="flex items-center justify-end">${circles}${plusBadge}</div>`;
}

window.renderCalendarPage = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = formatDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  const prevM = (calViewMonth + 11) % 12;
  const nextM = (calViewMonth + 1) % 12;
  document.getElementById('calPrevMonthBtn').textContent = MONTH_NAMES[prevM];
  document.getElementById('calCurrMonthLabel').textContent = MONTH_NAMES[calViewMonth];
  document.getElementById('calCurrYearLabel').textContent = calViewYear !== today.getFullYear() ? calViewYear : '';
  document.getElementById('calNextMonthBtn').textContent = MONTH_NAMES[nextM];

  const firstWeekday = new Date(calViewYear, calViewMonth, 1).getDay();
  const startOffset = (firstWeekday + 6) % 7;
  const daysInCurr = new Date(calViewYear, calViewMonth + 1, 0).getDate();
  const daysInPrev = new Date(calViewYear, calViewMonth, 0).getDate();

  let cellsHtml = '';
  for (let i = startOffset - 1; i >= 0; i--) {
    cellsHtml += `
      <div class="flex flex-col items-center justify-center py-1.5">
        <span class="h-3"></span>
        <span class="w-9 h-9 flex items-center justify-center text-xs font-semibold text-gray-300">${daysInPrev - i}</span>
        <span class="h-1.5"></span>
      </div>`;
  }

  for (let d = 1; d <= daysInCurr; d++) {
    const cellStr = formatDateStr(calViewYear, calViewMonth, d);
    const isToday = cellStr === todayStr;
    const isSelected = cellStr === selectedCalDate;
    const dotColors = getDotsForCalendarCell(calViewYear, calViewMonth, d);

    let boxClass = "w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold transition ";
    if (isToday) boxClass += "bg-red-600 text-white shadow-md shadow-red-200";
    else if (isSelected) boxClass += "bg-red-50 text-red-600 ring-2 ring-red-600";
    else boxClass += "text-gray-800 hover:bg-gray-100";

    const dotsHtml = dotColors.slice(0, 3).map(c =>
      `<span class="w-1.5 h-1.5 rounded-full" style="background-color:${c}"></span>`
    ).join('');

    cellsHtml += `
      <button onclick="selectCalDate('${cellStr}')" class="flex flex-col items-center justify-center py-1 focus:outline-none">
        <span class="h-3 text-[8px] font-extrabold text-red-600 leading-none">${isToday ? 'Today' : ''}</span>
        <span class="${boxClass}">${d}</span>
        <span class="h-1.5 flex items-center justify-center gap-0.5 mt-0.5">${dotsHtml}</span>
      </button>`;
  }

  const totalCells = startOffset + daysInCurr;
  const trailingCount = (7 - (totalCells % 7)) % 7;
  for (let t = 1; t <= trailingCount; t++) {
    cellsHtml += `
      <div class="flex flex-col items-center justify-center py-1.5">
        <span class="h-3"></span>
        <span class="w-9 h-9 flex items-center justify-center text-xs font-semibold text-gray-300">${t}</span>
        <span class="h-1.5"></span>
      </div>`;
  }
  document.getElementById('calendarGrid').innerHTML = cellsHtml;

  const upcoming2Weeks = getUpcomingTwoWeekItems();
  document.getElementById('homeCalBadge').textContent = upcoming2Weeks.length;

  let displayItems = [];
  const headerEl = document.getElementById('calBannerHeader');
  const resetBtn = document.getElementById('calResetFilterBtn');

  if (selectedCalDate) {
    const sp = selectedCalDate.split('-').map(Number);
    const selObj = new Date(sp[0], sp[1] - 1, sp[2]);
    headerEl.textContent = `📅 ${formatHumanDate(selObj)} အစီအစဉ်များ`;
    resetBtn.classList.remove('hidden');

    (window.appState.events || []).forEach((ev, idx) => {
      if (!ev.date) return;
      const parts = ev.date.split('-').map(Number);
      const matchExact = ev.date === selectedCalDate;
      const matchAnnual = (ev.type === 'birthday' || ev.type === 'anniversary') && (parts[1] - 1) === (sp[1] - 1) && parts[2] === sp[2];
      if (matchExact || matchAnnual) {
        displayItems.push({ isHoliday: false, ev, idx, occ: selObj, diffDays: Math.round((selObj - today) / 86400000) });
      }
    });
    MM_HOLIDAYS.forEach(h => {
      if (h.date === selectedCalDate) {
        displayItems.push({
          isHoliday: true,
          ev: { type: 'holiday', title: h.title, date: h.date, color: HOLIDAY_COLOR, fam: 'ALL' },
          idx: -1, occ: selObj, diffDays: Math.round((selObj - today) / 86400000)
        });
      }
    });
  } else {
    headerEl.textContent = `✨ နောက် ၂ ပတ်အတွင်း (${upcoming2Weeks.length})`;
    resetBtn.classList.add('hidden');
    displayItems = upcoming2Weeks;
  }

  const isKid = window.currentUser?.role === 'kid';
  document.getElementById('calendarBannerList').innerHTML = displayItems.map(({ isHoliday, ev, idx, occ, diffDays }) => {
    const typeMeta = {
      holiday: { icon: '🇲🇲', label: 'Myanmar Public Holiday', tint: '#F3E8FF' },
      birthday: { icon: '🎂', label: 'Birthday', tint: '#FEF2F2' },
      anniversary: { icon: '💍', label: 'Anniversary', tint: '#FDF2F8' },
      task: { icon: '✅', label: 'Family Task', tint: '#EFF6FF' },
      event: { icon: '📅', label: 'Family Event', tint: '#FEF2F2' }
    }[ev.type] || { icon: '📅', label: 'Event', tint: '#FEF2F2' };

    const pillColor = isHoliday ? HOLIDAY_COLOR : (ev.color || '#DC2626');
    let countdownText = formatHumanDate(occ);
    if (diffDays === 0) countdownText += ' • Today!';
    else if (diffDays === 1) countdownText += ' • မနက်ဖြန်';
    else if (diffDays > 1) countdownText += ` • ${diffDays} ရက်အလို`;
    if (ev.time) countdownText += ` • ${ev.time}`;

    const famLabel = isHoliday
      ? 'Official Public Holiday'
      : (ev.fam && ev.fam !== 'ALL' ? (window.appState.families[ev.fam]?.name || ev.fam) : 'All Families');

    return `
      <div class="bg-white rounded-3xl p-3.5 border ${isHoliday ? 'border-purple-100' : 'border-gray-100'} shadow-xs flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0" style="background-color:${typeMeta.tint}">
            ${typeMeta.icon}
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-1">
              <h4 class="text-sm font-extrabold text-gray-900 truncate">${ev.title}</h4>
              ${(!isKid && !isHoliday) ? `<button onclick="deleteEvent(${idx})" class="text-gray-300 hover:text-red-600 text-xs font-bold px-1 shrink-0">✕</button>` : ''}
            </div>
            <p class="text-[11px] text-gray-400 font-medium truncate mt-0.5">${typeMeta.label} • ${famLabel}</p>
            <div class="mt-2 flex flex-wrap items-center gap-1.5">
              <span class="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold text-white leading-none" style="background-color:${pillColor}">
                ${countdownText}
              </span>
              ${ev.assignee ? `<span class="inline-block px-2 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 leading-none">✓ ${ev.assignee}</span>` : ''}
            </div>
          </div>
        </div>
        ${!isHoliday ? `
          <div class="flex flex-col items-end justify-between gap-2 shrink-0">
            ${renderAvatarStack(ev.fam)}
            ${ev.type === 'task' ? `
              <button onclick="claimTask(${idx})" class="px-2.5 py-1 rounded-full ${ev.assignee === window.currentUser.nick ? 'bg-gray-200 text-gray-700' : 'bg-red-50 text-red-600'} text-[10px] font-extrabold">
                ${ev.assignee === window.currentUser.nick ? 'Undo' : '✓ ငါလုပ်မယ်'}
              </button>
            ` : ''}
          </div>
        ` : ''}
      </div>`;
  }).join('') || `
    <div class="bg-white rounded-3xl p-6 text-center border border-gray-100">
      <p class="text-xs font-bold text-gray-500">${selectedCalDate ? 'ဤနေ့တွင် အစီအစဉ် မရှိသေးပါ' : 'နောက် ၂ ပတ်အတွင်း Birthday, Anni, Holiday နှင့် Event မရှိသေးပါ'}</p>
      ${!isKid ? `<button onclick="openEventModal()" class="mt-2.5 px-4 py-1.5 rounded-full bg-red-50 text-red-600 text-[11px] font-extrabold">+ Add new Event</button>` : ''}
    </div>`;
};

window.claimTask = async (idx) => {
  const ev = window.appState.events[idx];
  if (ev.assignee === window.currentUser.nick) ev.assignee = '';
  else {
    ev.assignee = window.currentUser.nick;
    window.broadcastFamilyPush('Task Claimed', `${ev.title} ကို ${window.currentUser.nick} မှ တာဝန်ယူလိုက်ပါပြီ`);
  }
  await window.saveState();
};

window.deleteEvent = async (idx) => {
  window.appState.events.splice(idx, 1);
  await window.saveState();
};

window.openEventModal = () => {
  const colors = ['#DC2626', '#2563EB', '#059669', '#D97706', '#DB2777'];
  const defaultDate = selectedCalDate || formatDateStr(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  window.openModal('Add new Event / Birthday / Anni', `
    <select id="evType" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold">
      <option value="birthday">🎂 Birthday (မွေးနေ့)</option>
      <option value="anniversary">💍 Wedding Anniversary</option>
      <option value="event">📅 Family Event</option>
      <option value="task">✅ Family Task (ကြိုပို့/တာဝန်)</option>
    </select>
    <input id="evTitle" type="text" placeholder="ဥပမာ - Rex's Birthday / Family Dinner" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-semibold" />
    <input id="evDate" type="date" value="${defaultDate}" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-semibold" />
    <input id="evTime" type="text" placeholder="အချိန် (Optional - ဥပမာ 06:00 PM - 08:00 PM)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-semibold" />
    <select id="evFam" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold">
      <option value="ALL">All Families (မိသားစုအားလုံး)</option>
      <option value="FAM-01">FAM-01 (Grandparents)</option>
      <option value="FAM-02">FAM-02 (Eddie & Sandar)</option>
      <option value="FAM-03">FAM-03 (Chris & Kate)</option>
      <option value="FAM-04">FAM-04 (Rex & Mwee)</option>
    </select>
    <div>
      <p class="text-[11px] font-bold text-gray-500 mb-1.5">Banner Pill Color:</p>
      <div class="flex gap-2">
        ${colors.map(c => `<button type="button" onclick="document.getElementById('evColor').value='${c}'" class="w-7 h-7 rounded-full border-2 border-white shadow" style="background:${c}"></button>`).join('')}
      </div>
      <input id="evColor" type="hidden" value="#DC2626" />
    </div>
    <button onclick="saveNewEvent()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save to Calendar</button>
  `);
};

window.saveNewEvent = async () => {
  const title = document.getElementById('evTitle').value.trim();
  const date = document.getElementById('evDate').value;
  if (!title || !date) return;
  window.appState.events.push({
    id: 'e' + Date.now(),
    type: document.getElementById('evType').value,
    title,
    date,
    time: (document.getElementById('evTime').value || '').trim(),
    fam: document.getElementById('evFam').value,
    color: document.getElementById('evColor').value,
    assignee: ''
  });
  await window.saveState();
  window.closeModal();
};
