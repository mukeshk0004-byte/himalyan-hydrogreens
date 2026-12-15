'use strict';

(function() {
  const KEY = 'HHG_V19_DB';
  const ROLEKEY = 'HHG_V19_ROLE';
  const CROPS = [
    'Garlic (Lahsun)', 'Garden Peas (Matar)', 'Wild Rocket', 'Coltivata (Arugula)',
    'Cherry Tomato', 'Tomato', 'Colour Capsicum (Red)', 'Colour Capsicum (Yellow)',
    'Green Capsicum', 'Coriander (Dhaniya)', 'Lettuce', 'Spinach (Palak)',
    'Kale', 'Broccoli', 'Cauliflower', 'Pole Beans', 'Radish (Mooli)',
    'Carrot (Gajar)', 'Cucumber', 'Other'
  ];
  const VARS = {
    'Garlic (Lahsun)': ['Desi Hill Garlic', 'G-282', 'Yamuna Safed', 'Local Variety'],
    'Garden Peas (Matar)': ['GS-10', 'Early Pea', 'Azad Pea', 'Local Hill'],
    'Wild Rocket': ['Standard Wild Rocket', 'Organic Selection'],
    'Coltivata (Arugula)': ['Standard Coltivata', 'Broad Leaf'],
    'Cherry Tomato': ['Red Cherry', 'Yellow Cherry', 'Sweet Round'],
    'Tomato': ['Roma', 'Beefsteak', 'Local Hybrid'],
    'Colour Capsicum (Red)': ['Red Wonder', 'Inspiration (Red)'],
    'Colour Capsicum (Yellow)': ['Yellow Bell', 'Pasarella (Yellow)'],
    'Green Capsicum': ['Indra Green', 'Bharat Green', 'Local'],
    'Coriander (Dhaniya)': ['Multi-cut', 'Desi Sugandh'],
    'Lettuce': ['Romaine', 'Lollorosso', 'Lollo Bionda', 'Pokchoy', 'Butterhead', 'Iceberg', 'Oakleaf'],
    'Spinach (Palak)': ['All Green', 'Baby Spinach', 'Desi'],
    'Kale': ['Curly Kale', 'American Kale', 'Green Kale'],
    'Broccoli': ['Green Broccoli', 'Calabrese'],
    'Cauliflower': ['Seed-purpose Cauliflower', 'Curd (White)', 'Purple'],
    'Pole Beans': ['Hill Pole Bean', 'Kentucky Wonder'],
    'Radish (Mooli)': ['Hybrid Mooli', 'Japanese White'],
    'Carrot (Gajar)': ['Red Kuroda', 'Nantes'],
    'Cucumber': ['English Cucumber', 'Parthenocarpic', 'Local'],
    'Other': ['General']
  };
  const DEFAULT_CROP_FORMULAS = {
    'Wild Rocket': { days: 35, window: 60, yieldVal: 1.5, basis: 'per_gm' },
    'Coltivata (Arugula)': { days: 35, window: 60, yieldVal: 1.5, basis: 'per_gm' },
    'Garlic (Lahsun)': { days: 155, window: 20, yieldVal: 10.0, basis: 'per_kg' },
    'Garden Peas (Matar)': { days: 80, window: 25, yieldVal: 150.0, basis: 'per_kg' },
    'Cherry Tomato': { days: 60, window: 70, yieldVal: 1.5, basis: 'per_plant' },
    'Colour Capsicum (Red)': { days: 75, window: 75, yieldVal: 3.0, basis: 'per_plant' },
    'Colour Capsicum (Yellow)': { days: 75, window: 75, yieldVal: 3.0, basis: 'per_plant' },
    'Green Capsicum': { days: 60, window: 70, yieldVal: 1.0, basis: 'per_plant' },
    'Coriander (Dhaniya)': { days: 45, window: 15, yieldVal: 100.0, basis: 'per_kg' },
    'Pole Beans': { days: 65, window: 30, yieldVal: 500.0, basis: 'per_kg' },
    'Radish (Mooli)': { days: 45, window: 15, yieldVal: 35.0, basis: 'per_kg' }
  };
  const TUNNELS = Array.from({ length: 15 }, (_, i) => 'Tunnel ' + (i + 1));
  const FERT_LIST = ['19:19:19', '13:00:45', '12:61:00', '00:52:34', '00:00:50', '12:32:16', '20:20:20', '16:16:16', 'Calcium nitrate', 'Magnesium Sulphate', 'Boron', 'Humic Acid', 'Sagarika Seaweed', 'Urea', 'Nano Urea', 'DAP', 'Bio fertilizer', 'Other'];
  const TABLES = ['nursery', 'nurseryMortality', 'nurseryActivities', 'fieldTransplants', 'fieldHarvests', 'fieldActivities', 'hydroTransplants', 'hydroHarvests', 'hydroActivities', 'rainEvents', 'labour', 'labourProfiles', 'labourPayments', 'stock', 'water', 'harvestReports', 'finance', 'disease', 'gallery'];

  function makeEmptyDB() {
    const base = { version: 26, ownerPin: '2580', cropConfigs: Object.assign({}, DEFAULT_CROP_FORMULAS) };
    TABLES.forEach(t => base[t] = []);
    return base;
  }

  if (typeof window.db === 'undefined' || !window.db) {
    try {
      const saved = localStorage.getItem(KEY);
      window.db = saved ? Object.assign(makeEmptyDB(), JSON.parse(saved)) : makeEmptyDB();
    } catch (e) {
      window.db = makeEmptyDB();
    }
  }
  TABLES.forEach(t => { if (!Array.isArray(window.db[t])) window.db[t] = []; });

  window.role = window.role || localStorage.getItem(ROLEKEY) || sessionStorage.getItem(ROLEKEY) || '';
  let currentPanel = 'login';

  const v = (id) => (document.getElementById(id)?.value || '').trim();
  const n = (id) => Number(document.getElementById(id)?.value) || 0;
  const esc = (x) => String(x ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const today = () => new Date().toISOString().slice(0, 10);
  const month = () => today().slice(0, 7);
  const uid = () => Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);

  window.toast = function(msg) {
    const t = document.getElementById('toast');
    if (!t) return alert(msg);
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(window._toastT);
    window._toastT = setTimeout(() => t.style.display = 'none', 2500);
  };

  function saveDB() {
    try {
      localStorage.setItem(KEY, JSON.stringify(window.db));
    } catch (e) {}
    if (typeof window.cloudSyncNow === 'function' && window.cloudReady) {
      window.cloudSyncNow();
    }
  }

  function addRow(table, obj) {
    if (!window.db[table]) window.db[table] = [];
    obj.id = obj.id || uid();
    obj.createdAt = Date.now();
    obj.updatedAt = Date.now();
    window.db[table].push(obj);
    saveDB();
    return true;
  }

  window.drawer = function(open) {
    const d = document.getElementById('drawer');
    const s = document.getElementById('shade');
    if (d) d.classList.toggle('open', !!open);
    if (s) s.classList.toggle('open', !!open);
  };

  window.go = function(targetId) {
    window.drawer(false);
    if (targetId === 'login') {
      window.logout();
      return;
    }
    if (!window.role) {
      window.role = localStorage.getItem(ROLEKEY) || 'supervisor';
    }
    if ((targetId === 'finance' || targetId === 'formulaMgr') && window.role !== 'owner') {
      window.toast('Owner only access');
      return;
    }
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    const el = document.getElementById(targetId);
    if (el) {
      el.classList.add('active');
      currentPanel = targetId;
    }
    const bNav = document.getElementById('bottom');
    if (bNav) {
      bNav.classList.toggle('hidden', targetId === 'login');
      document.querySelectorAll('#bottom button').forEach(btn => {
        const oc = btn.getAttribute('onclick') || '';
        btn.classList.toggle('active', oc.includes("'" + targetId + "'"));
      });
    }
    window.render();
    window.scrollTo(0, 0);
  };

  window.login = function() {
    const r = v('loginRole') || 'supervisor';
    const pin = v('loginPin');
    const savedPin = String(window.db.ownerPin || '2580');
    if (r === 'owner' && pin !== savedPin) {
      window.toast('Wrong Owner PIN (Default: 2580)');
      return;
    }
    window.role = r;
    try {
      localStorage.setItem(ROLEKEY, r);
      sessionStorage.setItem(ROLEKEY, r);
    } catch (e) {}
    const rb = document.getElementById('roleBadge');
    if (rb) rb.textContent = 'Role: ' + r;
    window.go('dashboard');
    window.toast('Login successful');
  };

  window.logout = function() {
    window.role = '';
    try {
      localStorage.removeItem(ROLEKEY);
      sessionStorage.removeItem(ROLEKEY);
    } catch (e) {}
    window.drawer(false);
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    const lp = document.getElementById('login');
    if (lp) lp.classList.add('active');
    const bn = document.getElementById('bottom');
    if (bn) bn.classList.add('hidden');
    const rb = document.getElementById('roleBadge');
    if (rb) rb.textContent = 'Not logged in';
    currentPanel = 'login';
  };

  window.updateVarieties = function(id, crop) {
    const s = document.getElementById(id);
    if (!s) return;
    s.innerHTML = (VARS[crop] || ['General']).map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
  };

  window.nurTab = function(t) {
    ['seed', 'mort', 'act'].forEach(x => {
      const box = document.getElementById('nur' + x[0].toUpperCase() + x.slice(1));
      if (box) box.classList.toggle('hidden', x !== t);
      const btn = document.getElementById('nt' + (x === 'seed' ? 'Seed' : x === 'mort' ? 'Mort' : 'Act'));
      if (btn) btn.classList.toggle('active', x === t);
    });
    window.render();
  };

  window.fieldTab = function(x) {
    ['t', 'h', 'a'].forEach(z => {
      const box = document.getElementById('field' + z.toUpperCase());
      if (box) box.classList.toggle('hidden', x !== z);
    });
    ['ft1', 'ft2', 'ft3'].forEach((id, i) => {
      const btn = document.getElementById(id);
      if (btn) btn.classList.toggle('active', ['t', 'h', 'a'][i] === x);
    });
    window.render();
  };

  window.hydroTab = function(x) {
    ['t', 'h', 'a'].forEach(z => {
      const box = document.getElementById('hydro' + z.toUpperCase());
      if (box) box.classList.toggle('hidden', x !== z);
    });
    ['ht1', 'ht2', 'ht3'].forEach((id, i) => {
      const btn = document.getElementById(id);
      if (btn) btn.classList.toggle('active', ['t', 'h', 'a'][i] === x);
    });
    window.render();
  };

  window.labTab = function(x) {
    const map = { att: 'labAtt', pay: 'labPay', data: 'labData' };
    Object.entries(map).forEach(([k, id]) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', k !== x);
    });
    const bmap = { att: 'lt1', pay: 'ltPay', data: 'lt2' };
    Object.entries(bmap).forEach(([k, id]) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('active', k === x);
    });
    window.render();
  };

  window.fieldMethodChange = function() {
    const m = v('fTMethod');
    const isDirect = m === 'direct';
    const vBox = document.getElementById('fTVendor');
    if (vBox) vBox.classList.toggle('hidden', m !== 'purchased');
    const uRow = document.getElementById('fTUnitRow');
    if (uRow) uRow.classList.toggle('hidden', !isDirect);
    const sDiv = document.getElementById('fTStandardQtyDiv');
    if (sDiv) sDiv.classList.toggle('hidden', isDirect);
  };

  window.hydroMethodChange = function() {
    const m = v('hTMethod');
    const isDirect = m === 'direct';
    const vBox = document.getElementById('hTVendor');
    if (vBox) vBox.classList.toggle('hidden', m !== 'purchased');
    const uRow = document.getElementById('hTUnitRow');
    if (uRow) uRow.classList.toggle('hidden', !isDirect);
    const sDiv = document.getElementById('hTStandardQtyDiv');
    if (sDiv) sDiv.classList.toggle('hidden', isDirect);
  };

  window.fieldActivityTypeChange = function() {
    const t = v('faType');
    const f1 = document.getElementById('faFertFields');
    const f2 = document.getElementById('faIrrFields');
    const f3 = document.getElementById('faPestFields');
    const f4 = document.getElementById('faOtherFields');
    if (f1) f1.classList.toggle('hidden', t !== 'Fertigation');
    if (f2) f2.classList.toggle('hidden', t !== 'Irrigation');
    if (f3) f3.classList.toggle('hidden', t !== 'Pest Activity');
    if (f4) f4.classList.toggle('hidden', ['Fertigation', 'Irrigation', 'Pest Activity'].includes(t));
  };

  window.hydroActivityTypeChange = function() {
    const el = document.getElementById('haNutFields');
    if (el) el.classList.toggle('hidden', v('haType') !== 'Nutrition Management');
  };

  window.openRainModal = function() {
    const d = document.getElementById('rainDate');
    if (d) d.value = today();
    const m = document.getElementById('rainModal');
    if (m) m.classList.remove('hidden');
  };

  window.closeRainModal = function() {
    const m = document.getElementById('rainModal');
    if (m) m.classList.add('hidden');
  };

  window.saveRainEvent = function() {
    const rDate = v('rainDate') || today();
    const rSite = v('rainSite') || 'ALL';
    const rInt = v('rainIntensity') || 'Moderate Rain';
    const rDur = v('rainDuration') || '';
    addRow('rainEvents', { date: rDate, site: rSite, intensity: rInt, notes: rDur });
    window.closeRainModal();
    window.toast('🌧️ Rain logged for Open Field crops!');
    window.render();
  };

  window.openDirectSownModal = function() {
    const m = document.getElementById('directSownModal');
    const c = document.getElementById('directSownModalContent');
    const list = [...(window.db.fieldTransplants || []), ...(window.db.hydroTransplants || [])].filter(x => x.method === 'direct').reverse();
    if (c) {
      c.innerHTML = list.length
        ? '<table class="table"><tr><th>Date</th><th>Site</th><th>Crop</th><th>Qty</th></tr>' +
          list.map(b => `<tr><td>${b.date}</td><td>${esc(b.site || 'Site 1')}</td><td>${esc(b.crop)} (${esc(b.variety)})</td><td>${b.plants}</td></tr>`).join('') +
          '</table>'
        : '<p class="muted">No direct sown crops logged yet.</p>';
    }
    if (m) m.classList.remove('hidden');
  };

  window.closeDirectSownModal = function() {
    const m = document.getElementById('directSownModal');
    if (m) m.classList.add('hidden');
  };

  window.saveObj = function(table, obj, msg) {
    if (!obj.date) obj.date = today();
    addRow(table, obj);
    window.toast(msg || 'Saved');
    window.render();
  };

  window.saveSeed = function() {
    const qty = n('nQty');
    if (!qty || qty <= 0) return window.toast('Seedling quantity required');
    addRow('nursery', {
      date: v('nDate') || today(),
      crop: v('nCrop') || 'Lettuce',
      variety: v('nVar') || 'General',
      brand: v('nBrand'),
      site: v('nSite') || 'General',
      qty: qty,
      locked: false
    });
    document.getElementById('nQty').value = '';
    window.toast('Seedling saved!');
    window.render();
  };

  window.saveFieldT = function() {
    const m = v('fTMethod') || 'nursery';
    const q = m === 'direct' ? n('fTQty') : n('fTStandardQty');
    if (!q || q <= 0) return window.toast('Valid quantity required');
    addRow('fieldTransplants', {
      date: v('fTDate') || today(),
      site: v('fTSite') || 'Site 1',
      field: v('fTField') || 'Field 1',
      crop: v('fTCrop'),
      variety: v('fTVar'),
      plants: q,
      unitMode: m === 'direct' ? (v('fTUnitMode') || 'weight_kg') : 'count',
      method: m,
      vendor: v('fTVendor')
    });
    window.toast('Open field entry saved!');
    window.render();
  };

  window.saveFieldH = function() {
    const q = n('fHQty');
    if (!q) return window.toast('Harvest units required');
    addRow('fieldHarvests', {
      batchId: v('fHBatch'),
      date: v('fHDate') || today(),
      site: v('fHSite') || 'Site 1',
      field: v('fHField'),
      crop: v('fHCrop'),
      variety: v('fHVar'),
      plants: q,
      kg: n('fHKg')
    });
    window.toast('Harvest saved!');
    window.render();
  };

  window.saveFieldActivityNew = function() {
    const t = v('faType');
    let note = v('faOtherNote') || v('faFertDetails') || v('faPestDetails') || '';
    if (t === 'Irrigation') note = `${v('faIrrMethod')}: ${n('faIrrTime')} min`;
    addRow('fieldActivities', {
      batchId: v('faBatch'),
      date: v('faDate') || today(),
      site: v('faSite') || 'Site 1',
      field: v('faField'),
      type: t,
      note: note
    });
    window.toast('Field activity saved!');
    window.render();
  };

  window.saveHydroT = function() {
    const m = v('hTMethod') || 'nursery';
    const q = m === 'direct' ? n('hTQty') : n('hTStandardQty');
    if (!q || q <= 0) return window.toast('Valid quantity required');
    addRow('hydroTransplants', {
      date: v('hTDate') || today(),
      site: v('hTSite') || 'Site 1',
      tunnel: v('hTTunnel'),
      crop: v('hTCrop'),
      variety: v('hTVar'),
      plants: q,
      unitMode: m === 'direct' ? (v('hTUnitMode') || 'weight_kg') : 'count',
      method: m
    });
    window.toast('Hydroponic transplant saved!');
    window.render();
  };

  window.saveHydroH = function() {
    const q = n('hHQty');
    if (!q) return window.toast('Harvest units required');
    addRow('hydroHarvests', {
      batchId: v('hHBatch'),
      date: v('hHDate') || today(),
      site: v('hHSite') || 'Site 1',
      tunnel: v('hHTunnel'),
      crop: v('hHCrop'),
      variety: v('hHVar'),
      plants: q,
      kg: n('hHKg')
    });
    window.toast('Hydro harvest saved!');
    window.render();
  };

  window.saveHydroActivityNew = function() {
    addRow('hydroActivities', {
      batchId: v('haBatch'),
      date: v('haDate') || today(),
      site: v('haSite') || 'Site 1',
      section: v('haSection'),
      type: v('haType'),
      note: v('haNote')
    });
    window.toast('Hydro activity saved!');
    window.render();
  };

  window.saveLabour = function() {
    const name = v('lName');
    if (!name) return window.toast('Labour name required');
    addRow('labour', {
      date: v('lDate') || today(),
      name: name,
      type: v('lType'),
      wage: n('lWage'),
      monthlyWage: n('lMonthly'),
      advance: n('lAdvance'),
      hours: n('lHours'),
      site: v('lSite') || 'Site 1'
    });
    window.toast('Attendance saved!');
    window.render();
  };

  window.saveStock = function() {
    const item = v('sItem'), unit = v('sUnit'), qty = n('sQty');
    if (!item || !unit || qty <= 0) return window.toast('Item, unit & quantity required');
    addRow('stock', {
      date: v('sDate') || today(),
      item: item,
      category: v('sCat'),
      type: v('sType'),
      unit: unit,
      qty: qty,
      rate: n('sRate'),
      from: v('sFrom'),
      to: v('sTo'),
      running: v('sRun') === 'yes'
    });
    window.toast('Stock saved!');
    window.render();
  };

  window.render = function() {
    const isOwner = window.role === 'owner';
    document.querySelectorAll('.owner-only').forEach(el => {
      el.style.display = isOwner ? '' : 'none';
    });

    const transplants = [...(window.db.fieldTransplants || []), ...(window.db.hydroTransplants || [])].filter(x => x.method !== 'direct');
    const direct = [...(window.db.fieldTransplants || []), ...(window.db.hydroTransplants || [])].filter(x => x.method === 'direct');
    const totalPlants = transplants.reduce((a, x) => a + (Number(x.plants) || 0), 0);
    const totalNursery = (window.db.nursery || []).reduce((a, x) => a + (Number(x.qty) || 0), 0);
    const monthHarv = [...(window.db.fieldHarvests || []), ...(window.db.hydroHarvests || [])]
      .filter(x => (x.date || '').startsWith(month()))
      .reduce((a, x) => a + (Number(x.kg) || 0), 0);

    if (document.getElementById('dAvail')) document.getElementById('dAvail').textContent = totalPlants;
    if (document.getElementById('dDirectCount')) document.getElementById('dDirectCount').textContent = direct.length + ' Batches';
    if (document.getElementById('dNursery')) document.getElementById('dNursery').textContent = totalNursery;
    if (document.getElementById('dHarvest')) document.getElementById('dHarvest').textContent = monthHarv.toFixed(1) + ' kg';
  };

  function setupUI() {
    ['nCrop', 'fTCrop', 'fHCrop', 'hTCrop', 'hHCrop', 'hrCrop', 'dCropSelect', 'cfgCropSelect'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.options.length) {
        el.innerHTML = CROPS.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
        if (!['dCropSelect', 'cfgCropSelect'].includes(id)) {
          window.updateVarieties(id.replace('Crop', 'Var'), CROPS[0]);
        }
      }
    });
    ['hTTunnel', 'hHTunnel'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.options.length) {
        el.innerHTML = TUNNELS.map(t => `<option>${t}</option>`).join('');
      }
    });
    ['faFert1', 'faFert2', 'faFert3'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.options.length) {
        el.innerHTML = '<option value="">None</option>' + FERT_LIST.map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('');
      }
    });
    document.querySelectorAll('input[type=date]').forEach(inp => {
      if (!inp.value) inp.value = today();
    });
    if (window.role) {
      const rb = document.getElementById('roleBadge');
      if (rb) rb.textContent = 'Role: ' + window.role;
      window.go('dashboard');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupUI);
  } else {
    setupUI();
  }
})();
