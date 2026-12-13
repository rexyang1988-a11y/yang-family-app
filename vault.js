let currentVaultTab = 'tree';

function daysUntil(dateStr) {
  if (!dateStr) return 9999;
  return Math.ceil((new Date(dateStr) - new Date()) / 86400000);
}

window.toggleAcc = (id) => document.getElementById(id).classList.toggle('open');

window.renderListPage = () => {
  const appItems = (window.appState.appliances || []).map((a, idx) => {
    const d = daysUntil(a.nextMaint);
    return { ...a, idx, days: d, urgent: d <= 30 };
  });
  const urgentAppCount = appItems.filter(x => x.urgent).length;
  document.getElementById('badge-app').textContent = urgentAppCount ? `Maintenance (${urgentAppCount})` : `${appItems.length} OK`;
  document.getElementById('list-app-items').innerHTML = appItems.map(a => `
    <div class="bg-white border ${a.urgent ? 'border-red-300' : 'border-gray-200'} rounded-2xl p-3 flex items-center justify-between gap-2">
      <div>
        <p class="text-xs font-extrabold text-gray-900">${a.name}</p>
        <p class="text-[11px] ${a.urgent ? 'text-red-600 font-bold' : 'text-gray-500'}">Next Maintenance: ${a.nextMaint || 'Not set'} (${a.days < 9000 ? a.days + ' days' : '-'})</p>
      </div>
      <div class="flex gap-1.5 shrink-0">
        <button onclick="editListDate('app', ${a.idx})" class="px-2.5 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-[11px] font-bold">Edit</button>
        <button onclick="markListDone('app', ${a.idx})" class="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold">✓ Done</button>
      </div>
    </div>
  `).join('') || '<p class="text-xs text-gray-400 text-center py-2">No appliances</p>';

  const vehDocs = [];
  (window.appState.vehicles || []).forEach((v, vIdx) => {
    (v.docs || []).forEach((docItem, dIdx) => {
      const d = daysUntil(docItem.due);
      vehDocs.push({ vName: v.name, vIdx, dIdx, ...docItem, days: d, urgent: d <= 45 });
    });
  });
  const urgentVehCount = vehDocs.filter(x => x.urgent).length;
  document.getElementById('badge-veh').textContent = urgentVehCount ? `Due (${urgentVehCount})` : `${vehDocs.length} OK`;
  document.getElementById('list-veh-items').innerHTML = vehDocs.map(vd => `
    <div class="bg-white border ${vd.urgent ? 'border-red-300' : 'border-gray-200'} rounded-2xl p-3 flex items-center justify-between gap-2">
      <div>
        <p class="text-xs font-extrabold text-gray-900">${vd.vName} • ${vd.name}</p>
        <p class="text-[11px] ${vd.urgent ? 'text-red-600 font-bold' : 'text-gray-500'}">Due: ${vd.due} (${vd.days} days left)</p>
      </div>
      <div class="flex gap-1.5 shrink-0">
        <button onclick="editListDate('veh', ${vd.vIdx}, ${vd.dIdx})" class="px-2.5 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-[11px] font-bold">Edit</button>
        <button onclick="markListDone('veh', ${vd.vIdx}, ${vd.dIdx})" class="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold">✓ Done</button>
      </div>
    </div>
  `).join('') || '<p class="text-xs text-gray-400 text-center py-2">No vehicle docs</p>';

  const orderedMembers = [...(window.appState.members || [])].sort((a, b) => {
    const score = (m) => m.fam === window.currentUser?.fam ? 1 : (m.fam === 'FAM-01' ? 2 : 3);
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
  document.getElementById('badge-doc').textContent = urgentDocCount ? `Renew (${urgentDocCount})` : `${docRows.length} OK`;
  document.getElementById('list-doc-items').innerHTML = docRows.map(r => `
    <div class="bg-white border ${r.urgent ? 'border-red-300' : 'border-gray-200'} rounded-2xl p-3 flex items-center justify-between gap-2">
      <div>
        <p class="text-xs font-extrabold text-gray-900">${r.label}</p>
        <p class="text-[11px] ${r.urgent ? 'text-red-600 font-bold' : 'text-gray-500'}">${r.date} • ${r.note}</p>
      </div>
      <button onclick="editMemberDocDate('${r.mId}', '${r.kind}', '${r.date}')" class="px-2.5 py-1.5 rounded-xl bg-gray-100 text-gray-700 text-[11px] font-bold shrink-0">Edit</button>
    </div>
  `).join('');

  document.getElementById('homeListBadge').textContent = urgentAppCount + urgentVehCount + urgentDocCount;
};

window.editListDate = (type, i1, i2) => {
  const cur = type === 'app' ? window.appState.appliances[i1].nextMaint : window.appState.vehicles[i1].docs[i2].due;
  window.openModal('Update Due Date', `
    <input id="inpNewDue" type="date" value="${cur}" class="w-full border border-gray-300 rounded-xl p-3 text-sm font-bold" />
    <button onclick="saveListDate('${type}', ${i1}, ${i2 ?? 0})" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Date</button>
  `);
};
window.saveListDate = async (type, i1, i2) => {
  const val = document.getElementById('inpNewDue').value;
  if (val) {
    if (type === 'app') window.appState.appliances[i1].nextMaint = val;
    else window.appState.vehicles[i1].docs[i2].due = val;
    await window.saveState();
  }
  window.closeModal();
};
window.markListDone = async (type, i1, i2) => {
  const base = new Date();
  if (type === 'app') {
    base.setMonth(base.getMonth() + 6);
    window.appState.appliances[i1].nextMaint = base.toISOString().split('T')[0];
    window.broadcastFamilyPush('Maintenance Completed', `${window.appState.appliances[i1].name} ကို ${window.currentUser.nick} မှ ပြုပြင်ပြီးပါပြီ`);
  } else {
    base.setFullYear(base.getFullYear() + 1);
    window.appState.vehicles[i1].docs[i2].due = base.toISOString().split('T')[0];
    window.broadcastFamilyPush('Document Renewed', `${window.appState.vehicles[i1].name} (${window.appState.vehicles[i1].docs[i2].name}) သက်တမ်းတိုးပြီးပါပြီ`);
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

// FAMILY VAULT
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
  const q = (document.getElementById('vaultSearch').value || '').trim().toLowerCase();
  const box = document.getElementById('vaultContent');

  if (currentVaultTab === 'tree') {
    const filtered = window.appState.members.filter(m =>
      !q || m.name.toLowerCase().includes(q) || m.nick.toLowerCase().includes(q) || m.fam.toLowerCase().includes(q)
    );
    box.innerHTML = filtered.map(m => `
      <div class="bg-white border border-gray-200 rounded-3xl p-3.5 flex items-center justify-between shadow-2xs">
        <div class="flex items-center gap-3 min-w-0">
          <button onclick="triggerAvatarUpload('${m.id}')" class="w-11 h-11 rounded-full bg-red-100 text-red-700 font-extrabold flex items-center justify-center overflow-hidden shrink-0 border border-red-200">
            ${m.avatar ? `<img src="${m.avatar}" class="w-full h-full object-cover" />` : m.nick[0]}
          </button>
          <div class="min-w-0">
            <p class="text-xs font-extrabold text-gray-900 truncate">${m.name} <span class="text-red-600">(@${m.nick})</span></p>
            <p class="text-[11px] text-gray-500">${m.fam} • ${m.role === 'kid' ? 'Kid (PIN)' : (m.email || 'Email not set')}</p>
          </div>
        </div>
        <button onclick="openMemberDocsModal('${m.id}')" class="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 font-bold text-[11px] shrink-0">Docs (${(m.docs || []).length})</button>
      </div>
    `).join('');
  } else if (currentVaultTab === 'health') {
    const myFam = window.appState.members.filter(m => m.fam === window.currentUser.fam);
    const others = window.appState.members.filter(m => m.fam !== window.currentUser.fam);
    box.innerHTML = `
      <div class="bg-red-50 border border-red-200 rounded-2xl p-3">
        <p class="text-xs font-extrabold text-red-700 mb-2">🩺 My Family Health (${window.currentUser.fam} — Editable)</p>
        <div class="space-y-2">
          ${myFam.map(m => `
            <div class="bg-white rounded-2xl p-3 border border-red-100">
              <div class="flex justify-between items-center">
                <p class="text-xs font-extrabold text-gray-900">${m.name} (@${m.nick})</p>
                <button onclick="openEditHealthModal('${m.id}')" class="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold">Edit Health</button>
              </div>
              <p class="text-[11px] text-gray-600 mt-1">Blood: <b>${m.blood || '-'}</b> • Allergy: <b>${m.allergy || 'None'}</b></p>
              ${m.insurance ? `<p class="text-[11px] text-emerald-700 font-semibold">Insurance: ${m.insurance}</p>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
      <p class="text-xs font-extrabold text-gray-700 pt-1">Other Family Members (View Only)</p>
      ${others.map(m => `
        <div class="bg-white border border-gray-200 rounded-2xl p-3">
          <p class="text-xs font-bold text-gray-900">${m.name} (@${m.nick}) <span class="text-gray-400">• ${m.fam}</span></p>
          <p class="text-[11px] text-gray-600 mt-0.5">Blood: <b>${m.blood || '-'}</b> • Allergy: <b>${m.allergy || 'None'}</b></p>
        </div>
      `).join('')}
    `;
  } else if (currentVaultTab === 'properties') {
    box.innerHTML = `
      <button onclick="openAddPropertyModal()" class="w-full py-2.5 rounded-2xl bg-red-600 text-white font-bold text-xs">+ Add Property / Land Grant</button>
      ${window.appState.properties.map((p, idx) => `
        <div class="bg-white border border-gray-200 rounded-3xl p-3.5 space-y-2">
          <div class="flex justify-between items-start">
            <div>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-600">${p.township}</span>
              <h4 class="text-xs font-extrabold text-gray-900 mt-1">${p.title}</h4>
            </div>
            <button onclick="deleteProperty(${idx})" class="text-gray-400 hover:text-red-600 text-xs font-bold">Delete</button>
          </div>
          <div class="space-y-1">
            ${(p.docs || []).map(d => `<a href="${d.url}" target="_blank" class="block text-[11px] text-blue-600 underline truncate">📄 ${d.name}</a>`).join('')}
          </div>
          <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 text-gray-800 text-[11px] font-bold cursor-pointer">
            + Upload Grant / Scan to Drive
            <input type="file" class="hidden" onchange="uploadPropertyDoc(event, ${idx})" />
          </label>
        </div>
      `).join('')}
    `;
  } else if (currentVaultTab === 'vehicles') {
    box.innerHTML = `
      <button onclick="openAddVehicleModal()" class="w-full py-2.5 rounded-2xl bg-red-600 text-white font-bold text-xs">+ Add Vehicle</button>
      ${window.appState.vehicles.map((v, idx) => {
        const totalCost = (v.logs || []).reduce((s, l) => s + Number(l.cost || 0), 0);
        return `
          <div class="bg-white border border-gray-200 rounded-3xl p-3.5 space-y-2">
            <div class="flex justify-between items-start">
              <div>
                <h4 class="text-xs font-extrabold text-gray-900">${v.name} (${v.plate})</h4>
                <p class="text-[11px] text-gray-500">Total Maintenance: <b>${totalCost.toLocaleString()} Ks</b></p>
              </div>
              <button onclick="deleteVehicle(${idx})" class="text-gray-400 hover:text-red-600 text-xs font-bold">Delete</button>
            </div>
            <div class="space-y-1">
              ${(v.docs || []).map(d => `<div class="text-[11px] text-gray-700 flex justify-between"><span>📄 ${d.name}</span><span class="font-bold text-red-600">${d.due}</span></div>`).join('')}
            </div>
            <div class="flex gap-2 pt-1">
              <button onclick="openAddVehLog(${idx})" class="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-[11px] font-bold">+ Service Log</button>
              <button onclick="openAddVehDoc(${idx})" class="px-3 py-1.5 rounded-xl bg-gray-100 text-gray-800 text-[11px] font-bold">+ Add Doc</button>
            </div>
          </div>
        `;
      }).join('')}
    `;
  } else if (currentVaultTab === 'appliances') {
    box.innerHTML = `
      <button onclick="openAddApplianceModal()" class="w-full py-2.5 rounded-2xl bg-red-600 text-white font-bold text-xs">+ Add Home Appliance</button>
      ${window.appState.appliances.map((a, idx) => {
        const totalRep = (a.repairs || []).reduce((s, r) => s + Number(r.cost || 0), 0);
        const totalDays = Math.max(1, (new Date(a.warrantyEnd) - new Date(a.buyDate)) / 86400000);
        const leftDays = Math.max(0, daysUntil(a.warrantyEnd));
        const pct = Math.min(100, Math.round((leftDays / totalDays) * 100));
        const barColor = pct > 30 ? 'bg-emerald-500' : (pct > 10 ? 'bg-amber-500' : 'bg-red-600');
        return `
          <div class="bg-white border border-gray-200 rounded-3xl p-3.5 space-y-2">
            <div class="flex justify-between items-start">
              <div>
                <h4 class="text-xs font-extrabold text-gray-900">${a.name}</h4>
                <p class="text-[11px] text-gray-500">Warranty Ends: ${a.warrantyEnd} • Repair Total: <b>${totalRep.toLocaleString()} Ks</b></p>
              </div>
              <button onclick="deleteAppliance(${idx})" class="text-gray-400 hover:text-red-600 text-xs font-bold">Delete</button>
            </div>
            <div class="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div class="h-full ${barColor}" style="width:${pct}%"></div>
            </div>
            <div class="flex items-center justify-between pt-1">
              <span class="text-[11px] font-semibold text-gray-600">Maintenance: ${a.nextMaint || '-'}</span>
              <button onclick="openAddRepairModal(${idx})" class="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-[11px] font-bold">+ Repair Cost</button>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }
};

window.openMemberDocsModal = (mId) => {
  const m = window.appState.members.find(x => x.id === mId);
  window.openModal(`${m.nick} — Personal Vault`, `
    <div class="space-y-2">
      ${(m.docs || []).map((d, idx) => `
        <div class="flex items-center justify-between bg-gray-50 p-2.5 rounded-xl">
          <a href="${d.url}" target="_blank" class="text-xs font-bold text-blue-600 underline truncate">📄 ${d.category}: ${d.name}</a>
          <button onclick="deleteMemberDoc('${mId}', ${idx})" class="text-red-600 font-bold text-xs">✕</button>
        </div>
      `).join('') || '<p class="text-gray-400 text-center py-2">No scanned files yet</p>'}
    </div>
    <div class="border-t border-gray-100 pt-3 space-y-2">
      <select id="memDocCat" class="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold">
        <option value="NRC (မှတ်ပုံတင်)">NRC (မှတ်ပုံတင်)</option>
        <option value="Household List (သန်းခေါင်စာရင်း)">Household List (သန်းခေါင်စာရင်း)</option>
        <option value="Passport">Passport</option>
        <option value="Driving License">Driving License</option>
        <option value="Marriage Certificate">Marriage Certificate</option>
        <option value="Birth Certificate">Birth Certificate</option>
        <option value="Medical Checkup">Medical Checkup</option>
      </select>
      <label class="w-full py-3 rounded-xl bg-red-600 text-white font-bold flex items-center justify-center cursor-pointer">
        + Upload Scan to Google Drive
        <input type="file" class="hidden" onchange="uploadMemberDoc(event, '${mId}')" />
      </label>
    </div>
  `);
};

window.uploadMemberDoc = async (e, mId) => {
  const file = e.target.files[0]; if (!file) return;
  const cat = document.getElementById('memDocCat').value;
  const url = await window.uploadFileOrCompress(file, 'Personal');
  const m = window.appState.members.find(x => x.id === mId);
  m.docs = m.docs || [];
  m.docs.push({ category: cat, name: file.name, url });
  await window.saveState();
  window.openMemberDocsModal(mId);
};
window.deleteMemberDoc = async (mId, idx) => {
  const m = window.appState.members.find(x => x.id === mId);
  m.docs.splice(idx, 1);
  await window.saveState();
  window.openMemberDocsModal(mId);
};

window.openEditHealthModal = (mId) => {
  const m = window.appState.members.find(x => x.id === mId);
  window.openModal(`Edit Health — ${m.nick}`, `
    <input id="hBlood" type="text" value="${m.blood || ''}" placeholder="Blood Type (e.g. O+)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="hAllergy" type="text" value="${m.allergy || ''}" placeholder="Allergies (မတည့်သောဆေး)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="hIns" type="text" value="${m.insurance || ''}" placeholder="Health Insurance (ရှိလျှင်ထည့်ပါ)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveHealth('${mId}')" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Health Info</button>
  `);
};
window.saveHealth = async (mId) => {
  const m = window.appState.members.find(x => x.id === mId);
  m.blood = document.getElementById('hBlood').value.trim();
  m.allergy = document.getElementById('hAllergy').value.trim();
  m.insurance = document.getElementById('hIns').value.trim();
  await window.saveState();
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

window.openAddVehicleModal = () => {
  window.openModal('Add Vehicle', `
    <input id="vName" type="text" placeholder="Car Model (e.g. GAC Aion V)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="vPlate" type="text" placeholder="License Plate" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveVehicle()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Vehicle</button>
  `);
};
window.saveVehicle = async () => {
  const name = document.getElementById('vName').value.trim();
  if (name) {
    window.appState.vehicles.push({ id: 'v' + Date.now(), name, plate: document.getElementById('vPlate').value.trim(), docs: [], logs: [] });
    await window.saveState();
  }
  window.closeModal();
};
window.deleteVehicle = async (idx) => { window.appState.vehicles.splice(idx, 1); await window.saveState(); };
window.openAddVehLog = (idx) => {
  window.openModal('Add Maintenance Log', `
    <input id="vlNote" type="text" placeholder="Service Details" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="vlCost" type="number" placeholder="Cost (Ks)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveVehLog(${idx})" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Log</button>
  `);
};
window.saveVehLog = async (idx) => {
  window.appState.vehicles[idx].logs.push({ date: new Date().toISOString().split('T')[0], note: document.getElementById('vlNote').value, cost: Number(document.getElementById('vlCost').value || 0) });
  await window.saveState(); window.closeModal();
};
window.openAddVehDoc = (idx) => {
  window.openModal('Add Vehicle Document', `
    <input id="vdName" type="text" placeholder="Doc Name (e.g. Wheel Tax / Insurance)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="vdDue" type="date" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveVehDoc(${idx})" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Document</button>
  `);
};
window.saveVehDoc = async (idx) => {
  window.appState.vehicles[idx].docs.push({ id: 'vd' + Date.now(), name: document.getElementById('vdName').value, due: document.getElementById('vdDue').value, url: '' });
  await window.saveState(); window.closeModal();
};

window.openAddApplianceModal = () => {
  window.openModal('Add Home Appliance', `
    <input id="aName" type="text" placeholder="Appliance Name (e.g. Bedroom Air-Con)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <label class="block text-[11px] font-bold text-gray-500">Purchase Date</label>
    <input id="aBuy" type="date" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <label class="block text-[11px] font-bold text-gray-500">Warranty Expiry</label>
    <input id="aWar" type="date" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <label class="block text-[11px] font-bold text-gray-500">Next Maintenance Date</label>
    <input id="aMaint" type="date" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveAppliance()" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Save Appliance</button>
  `);
};
window.saveAppliance = async () => {
  const name = document.getElementById('aName').value.trim();
  if (name) {
    window.appState.appliances.push({
      id: 'a' + Date.now(), name,
      buyDate: document.getElementById('aBuy').value || '2026-01-01',
      warrantyEnd: document.getElementById('aWar').value || '2028-01-01',
      nextMaint: document.getElementById('aMaint').value || '',
      alarmOn: true, repairs: []
    });
    await window.saveState();
  }
  window.closeModal();
};
window.deleteAppliance = async (idx) => { window.appState.appliances.splice(idx, 1); await window.saveState(); };
window.openAddRepairModal = (idx) => {
  window.openModal('Add Repair Cost', `
    <input id="rNote" type="text" placeholder="Repair Description" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <input id="rCost" type="number" placeholder="Cost (Ks)" class="w-full border border-gray-300 rounded-xl p-2.5 text-xs font-bold" />
    <button onclick="saveRepair(${idx})" class="w-full py-3 rounded-xl bg-red-600 text-white font-bold">Add Cost</button>
  `);
};
window.saveRepair = async (idx) => {
  window.appState.appliances[idx].repairs.push({ date: new Date().toISOString().split('T')[0], note: document.getElementById('rNote').value, cost: Number(document.getElementById('rCost').value || 0) });
  await window.saveState(); window.closeModal();
};
