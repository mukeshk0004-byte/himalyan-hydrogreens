'use strict';

(function() {
  /* 0. BRANDED 4.5-SECOND SPLASH SCREEN ON APP OPEN */
  (function showBrandSplash() {
    if (document.getElementById('hhgSplashScreen')) return;
    const splash = document.createElement('div');
    splash.id = 'hhgSplashScreen';
    splash.style.cssText = [
      'position:fixed',
      'inset:0',
      'z-index:9999999',
      'background:linear-gradient(160deg,#0f3d29 0%,#176b45 55%,#1f8557 100%)',
      'display:flex',
      'flex-direction:column',
      'align-items:center',
      'justify-content:center',
      'padding:24px',
      'text-align:center',
      'transition:opacity 0.6s ease',
      'opacity:1'
    ].join(';');

    splash.innerHTML = `
      <div style="background:#ffffff;padding:18px;border-radius:28px;box-shadow:0 18px 45px rgba(0,0,0,0.35);margin-bottom:20px;animation:hhgPulse 1.8s ease-in-out infinite">
        <img src="logo.png" alt="Himalyan Hydrogreens" style="width:130px;height:130px;object-fit:contain;display:block">
      </div>
      <div style="color:#ffffff;font-size:26px;font-weight:800;letter-spacing:0.5px;margin-bottom:6px">
        Himalyan Hydrogreens
      </div>
      <div style="color:#a7f3d0;font-size:13px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase">
        Smart Farm Management
      </div>
      <style>
        @keyframes hhgPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.04); }
        }
      </style>
    `;

    const attachSplash = () => {
      if (document.body && !document.getElementById('hhgSplashScreen')) {
        document.body.appendChild(splash);
        setTimeout(() => {
          splash.style.opacity = '0';
          setTimeout(() => {
            if (splash.parentNode) splash.parentNode.removeChild(splash);
          }, 600);
        }, 4500);
      }
    };

    if (document.body) attachSplash();
    else document.addEventListener('DOMContentLoaded', attachSplash);
  })();

  /* STORAGE KEYS FOR SEPARATE LIVE vs TRIAL SANDBOX */
  const LIVE_KEY = 'HHG_V19_DB';
  const TRIAL_KEY = 'HHG_TRIAL_SANDBOX_DB';
  const MODE_KEY = 'HHG_APP_MODE';
  const ROLEKEY = 'HHG_V19_ROLE';
  const IDB_NAME = 'HHG_PERMANENT_VAULT';
  const IDB_STORE = 'farm_state';

  const DEFAULT_CROPS = [
    'Garlic (Lahsun)', 'Garden Peas (Matar)', 'Wild Rocket', 'Coltivata (Arugula)',
    'Cherry Tomato', 'Tomato', 'Colour Capsicum (Red)', 'Colour Capsicum (Yellow)',
    'Green Capsicum', 'Coriander (Dhaniya)', 'Lettuce', 'Spinach (Palak)',
    'Kale', 'Broccoli', 'Cauliflower', 'Pole Beans', 'Radish (Mooli)',
    'Carrot (Gajar)', 'Cucumber', 'Other'
  ];

  const DEFAULT_VARS = {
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

  const DEFAULT_SITES = ['Site 1', 'Site 2', 'Site 3', 'Site 4', 'Site 5'];
  const TUNNELS = Array.from({ length: 15 }, (_, i) => 'Tunnel ' + (i + 1));
  const FERT_LIST = ['19:19:19', '13:00:45', '12:61:00', '00:52:34', '00:00:50', '12:32:16', '20:20:20', '16:16:16', 'Calcium nitrate', 'Magnesium Sulphate', 'Boron', 'Humic Acid', 'Sagarika Seaweed', 'Urea', 'Nano Urea', 'DAP', 'Bio fertilizer', 'Other'];
  const TABLES = ['nursery', 'nurseryMortality', 'nurseryActivities', 'fieldTransplants', 'fieldHarvests', 'fieldActivities', 'hydroTransplants', 'hydroHarvests', 'hydroActivities', 'rainEvents', 'labour', 'labourProfiles', 'labourPayments', 'stock', 'water', 'harvestReports', 'finance', 'disease', 'gallery'];

  let appMode = localStorage.getItem(MODE_KEY) || 'live'; // 'live' or 'trial'
  function activeStorageKey() {
    return appMode === 'trial' ? TRIAL_KEY : LIVE_KEY;
  }

  function makeEmptyDB() {
    const base = {
      version: 31,
      ownerPin: '2580',
      sites: [...DEFAULT_SITES],
      customCrops: [...DEFAULT_CROPS],
      customVars: JSON.parse(JSON.stringify(DEFAULT_VARS)),
      cropConfigs: Object.assign({}, DEFAULT_CROP_FORMULAS)
    };
    TABLES.forEach(t => base[t] = []);
    return base;
  }

  function ensureCropCatalog(targetDb) {
    if (!Array.isArray(targetDb.customCrops) || !targetDb.customCrops.length) {
      targetDb.customCrops = [...DEFAULT_CROPS];
    } else {
      DEFAULT_CROPS.forEach(c => {
        if (!targetDb.customCrops.includes(c)) targetDb.customCrops.push(c);
      });
    }
    if (!targetDb.customVars || typeof targetDb.customVars !== 'object') {
      targetDb.customVars = JSON.parse(JSON.stringify(DEFAULT_VARS));
    } else {
      Object.entries(DEFAULT_VARS).forEach(([c, vList]) => {
        if (!Array.isArray(targetDb.customVars[c]) || !targetDb.customVars[c].length) {
          targetDb.customVars[c] = [...vList];
        }
      });
    }
  }

  function getCropsList() {
    ensureCropCatalog(window.db);
    return window.db.customCrops;
  }

  function getVarsMap() {
    ensureCropCatalog(window.db);
    return window.db.customVars;
  }

  function openVault() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject('No IDB');
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(IDB_STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveToVault(str, storeKey) {
    try {
      const idb = await openVault();
      const tx = idb.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(str, storeKey || activeStorageKey());
    } catch (e) {}
  }

  async function loadFromVault(storeKey) {
    try {
      const idb = await openVault();
      return await new Promise(res => {
        const tx = idb.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(storeKey || activeStorageKey());
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
      });
    } catch (e) { return null; }
  }

  function loadActiveDBSync() {
    const k = activeStorageKey();
    try {
      const saved = localStorage.getItem(k);
      window.db = saved ? Object.assign(makeEmptyDB(), JSON.parse(saved)) : makeEmptyDB();
    } catch (e) {
      window.db = makeEmptyDB();
    }
    if (!Array.isArray(window.db.sites) || !window.db.sites.length) window.db.sites = [...DEFAULT_SITES];
    if (!window.db.cropConfigs) window.db.cropConfigs = Object.assign({}, DEFAULT_CROP_FORMULAS);
    ensureCropCatalog(window.db);
    TABLES.forEach(t => { if (!Array.isArray(window.db[t])) window.db[t] = []; });
  }

  loadActiveDBSync();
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
    window._toastT = setTimeout(() => t.style.display = 'none', 2600);
  };

  function persist() {
    try {
      const k = activeStorageKey();
      const str = JSON.stringify(window.db);
      saveToVault(str, k);
      localStorage.setItem(k, str);
      // Sync to Firebase ONLY when in Live Farm mode (never pollute cloud with Trial data!)
      if (appMode === 'live' && typeof window.cloudSyncNow === 'function' && window.cloudReady) {
        window.cloudSyncNow();
      }
      return true;
    } catch (e) {
      window.toast('Storage full! Purani photos delete karein.');
      return false;
    }
  }

  function addRow(table, obj) {
    if (!window.db[table]) window.db[table] = [];
    obj.id = obj.id || uid();
    obj.createdAt = Date.now();
    obj.updatedAt = Date.now();
    window.db[table].push(obj);
    if (!persist()) {
      window.db[table].pop();
      return false;
    }
    return true;
  }

  function updateRow(table, obj) {
    const idx = (window.db[table] || []).findIndex(x => String(x.id) === String(obj.id));
    if (idx < 0) return false;
    obj.updatedAt = Date.now();
    window.db[table][idx] = obj;
    return persist();
  }

  /* 1. TRIAL / SANDBOX SWITCHER */
  window.switchAppMode = async function(targetMode) {
    const newMode = targetMode || (appMode === 'live' ? 'trial' : 'live');
    if (newMode === appMode) return;
    appMode = newMode;
    localStorage.setItem(MODE_KEY, appMode);

    loadActiveDBSync();
    const vaultStr = await loadFromVault(activeStorageKey());
    if (vaultStr) {
      try {
        window.db = Object.assign(makeEmptyDB(), JSON.parse(vaultStr));
        ensureCropCatalog(window.db);
      } catch (e) {}
    }

    // Inherit Sites, Crops, Formulas & Owner PIN from Live DB if Trial DB is brand new
    if (appMode === 'trial') {
      try {
        const liveRaw = localStorage.getItem(LIVE_KEY);
        if (liveRaw) {
          const liveObj = JSON.parse(liveRaw);
          if (liveObj.ownerPin) window.db.ownerPin = liveObj.ownerPin;
          if (Array.isArray(liveObj.sites) && liveObj.sites.length) window.db.sites = [...liveObj.sites];
          if (Array.isArray(liveObj.customCrops) && liveObj.customCrops.length) window.db.customCrops = [...liveObj.customCrops];
          if (liveObj.customVars) window.db.customVars = JSON.parse(JSON.stringify(liveObj.customVars));
          if (liveObj.cropConfigs) window.db.cropConfigs = Object.assign({}, liveObj.cropConfigs);
        }
      } catch (e) {}
    }

    updateModeUI();
    window.render();
    window.toast(appMode === 'trial'
      ? '🧪 Trial / Sandbox Mode ON! Yahan ki entries Live data ko kharab nahi karengi.'
      : '🌱 Switched back to LIVE Farm Data!');
  };

  window.clearTrialSandboxData = function() {
    if (!confirm('Kya aap saara 🧪 Trial / Sandbox data delete karna chahte hain?\n\nAapka asli Live Farm data bilkul safe rahega.')) return;
    localStorage.removeItem(TRIAL_KEY);
    saveToVault('', TRIAL_KEY);
    if (appMode === 'trial') {
      window.db = makeEmptyDB();
      // Re-copy sites & crops from live
      try {
        const liveRaw = localStorage.getItem(LIVE_KEY);
        if (liveRaw) {
          const liveObj = JSON.parse(liveRaw);
          if (liveObj.ownerPin) window.db.ownerPin = liveObj.ownerPin;
          if (Array.isArray(liveObj.sites)) window.db.sites = [...liveObj.sites];
          if (Array.isArray(liveObj.customCrops)) window.db.customCrops = [...liveObj.customCrops];
          if (liveObj.customVars) window.db.customVars = JSON.parse(JSON.stringify(liveObj.customVars));
        }
      } catch (e) {}
      persist();
      window.render();
    }
    window.toast('✓ Saara Trial data saaf ho gaya hai!');
  };

  function updateModeUI() {
    const hdr = document.querySelector('header');
    if (hdr) {
      hdr.style.background = appMode === 'trial'
        ? 'linear-gradient(135deg,#92400e,#d97706)'
        : 'linear-gradient(135deg,#134e35,#1d6f4b)';
    }

    let banner = document.getElementById('trialModeBanner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'trialModeBanner';
      banner.style.cssText = 'background:#fef3c7;color:#92400e;padding:8px 12px;text-align:center;font-size:12px;font-weight:700;border-bottom:2px solid #f59e0b;display:flex;justify-content:space-between;align-items:center;gap:8px';
      const mainEl = document.querySelector('main');
      if (mainEl && mainEl.parentNode) mainEl.parentNode.insertBefore(banner, mainEl);
    }

    if (appMode === 'trial') {
      banner.style.display = 'flex';
      banner.innerHTML = `
        <span>🧪 TRIAL MODE ACTIVE (Alag Sandbox)</span>
        <div style="display:flex;gap:5px">
          <button type="button" style="padding:4px 8px;font-size:11px;background:#fff;border-color:#d97706;color:#92400e" onclick="clearTrialSandboxData()">🗑️ Clear Trial</button>
          <button type="button" style="padding:4px 8px;font-size:11px;background:#134e35;color:#fff;border:0" onclick="switchAppMode('live')">🌱 Live Farm</button>
        </div>
      `;
    } else {
      banner.style.display = 'none';
    }

    const modeBadge = document.getElementById('settingsModeStatus');
    if (modeBadge) {
      modeBadge.innerHTML = appMode === 'trial'
        ? '<span class="badge badge-direct">🧪 Currently in TRIAL Mode (Test Entries Isolated)</span>'
        : '<span class="badge">🌱 Currently in LIVE Farm Mode (Real Farm Data)</span>';
    }
  }

  /* 2. LAYOUT, BOTTOM BAR & OWNER-ONLY SETTINGS SETUP */
  function upgradeLayout() {
    // Dashboard Top Bar: Crop Calendar + Quick Trial Mode Toggle
    const dashHeaderActions = document.querySelector('#dashboard .card .actions');
    if (dashHeaderActions) {
      dashHeaderActions.innerHTML = `
        <button type="button" class="primary" style="padding:8px 12px;font-size:12px" onclick="go('calendar')">📅 Crop Calendar</button>
        <button type="button" style="padding:8px 11px;font-size:12px;background:#fffbeb;border-color:#f59e0b;color:#92400e" onclick="switchAppMode()">🧪 Trial / Live</button>
      `;
    }

    // Bottom 5-button nav: Nursery, My Crops, Hydro, Labour, Stock
    const bNav = document.getElementById('bottom');
    if (bNav) {
      bNav.innerHTML = `
        <button type="button" onclick="go('nursery')">🌱<span>Nursery</span></button>
        <button type="button" onclick="go('field')">🌾<span>My Crops</span></button>
        <button type="button" onclick="go('hydro')">💧<span>Hydro</span></button>
        <button type="button" onclick="go('labour')">👷<span>Labour</span></button>
        <button type="button" onclick="go('stock')">📦<span>Stock</span></button>
      `;
    }

    // Add Trial Mode switcher in Side Drawer too
    const drawerEl = document.getElementById('drawer');
    if (drawerEl && !document.getElementById('drawerTrialBtn')) {
      const tBtn = document.createElement('button');
      tBtn.id = 'drawerTrialBtn';
      tBtn.type = 'button';
      tBtn.style.cssText = 'background:#fffbeb;border-color:#f59e0b;color:#92400e';
      tBtn.innerHTML = '🧪 Trial / Sandbox Mode';
      tBtn.onclick = () => { window.drawer(false); window.switchAppMode(); };
      const settingsBtn = Array.from(drawerEl.querySelectorAll('button')).find(b => (b.getAttribute('onclick') || '').includes("'settings'"));
      if (settingsBtn) drawerEl.insertBefore(tBtn, settingsBtn);
      else drawerEl.appendChild(tBtn);
    }

    document.querySelectorAll('#drawer button').forEach(btn => {
      if ((btn.getAttribute('onclick') || '').includes("'formulaMgr'")) {
        btn.remove();
      }
    });

    const settingsPanel = document.getElementById('settings');
    if (settingsPanel) {
      const anchorCard = settingsPanel.querySelectorAll('.card')[1] || null;

      // Dedicated Trial / Sandbox Control Card in Settings
      if (!document.getElementById('trialSandboxCard')) {
        const trialCard = document.createElement('div');
        trialCard.id = 'trialSandboxCard';
        trialCard.className = 'card';
        trialCard.style.borderLeft = '5px solid #f59e0b';
        trialCard.innerHTML = `
          <h3>🧪 Trial / Testing Sandbox Mode</h3>
          <p class="muted">Naye features ya test entries karne ke liye <b>Trial Mode</b> on karein. Ismein ki gayi entries aapke asli <b>Live Farm</b> data se bilkul alag rahengi.</p>
          <div id="settingsModeStatus" style="margin-bottom:10px"></div>
          <div class="actions">
            <button type="button" class="primary" onclick="switchAppMode('live')">🌱 Live Farm Mode</button>
            <button type="button" style="background:#fef3c7;border-color:#f59e0b;color:#92400e" onclick="switchAppMode('trial')">🧪 Switch to Trial Mode</button>
            <button type="button" class="danger" onclick="clearTrialSandboxData()">🗑️ Clear Trial Data Only</button>
          </div>
        `;
        if (anchorCard) settingsPanel.insertBefore(trialCard, anchorCard);
        else settingsPanel.appendChild(trialCard);
      }

      // Owner-Only Card 1: Manage Farm Sites
      if (!document.getElementById('siteMgrCard')) {
        const siteCard = document.createElement('div');
        siteCard.id = 'siteMgrCard';
        siteCard.className = 'card owner-only';
        siteCard.innerHTML = `
          <h3>📍 Owner: Manage Farm Sites</h3>
          <p class="muted">Yahan jo bhi sites add karenge, woh poore app mein har jagah dropdown menu mein dikhengi.</p>
          <div class="row" style="margin-bottom:8px">
            <input id="newSiteInput" placeholder="New Site Name (e.g. Site 6 / Polyhouse 1)">
            <button type="button" class="primary" onclick="addNewSite()">+ Add Site</button>
          </div>
          <div id="siteTagsList" style="display:flex;flex-wrap:wrap;gap:6px"></div>
        `;
        if (anchorCard) settingsPanel.insertBefore(siteCard, anchorCard);
        else settingsPanel.appendChild(siteCard);
      }

      // Owner-Only Card 2: Manage Crops & Varieties
      if (!document.getElementById('cropMgrCard')) {
        const cropCard = document.createElement('div');
        cropCard.id = 'cropMgrCard';
        cropCard.className = 'card owner-only';
        cropCard.innerHTML = `
          <h3>🌱 Owner: Manage Crops & Varieties</h3>
          <p class="muted">Purane crops pehle se safe hain. Yahan naya crop ya kisi crop ki nayi variety add karein — poore app ke dropdown mein turant aa jayegi.</p>
          <div class="form" style="margin-top:8px">
            <input id="newCropNameInput" placeholder="Crop Name (e.g. Strawberry / Zucchini / Celery)">
            <input id="newCropVarsInput" placeholder="Varieties comma se alag karein (e.g. Winter Dawn, Camarosa)">
            <button type="button" class="primary" onclick="addNewCropOrVariety()">+ Add Crop / Variety</button>
          </div>
          <div style="margin-top:10px;font-weight:700;font-size:12.5px;color:#134e35">Active Crops List:</div>
          <div id="cropTagsList" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"></div>
        `;
        if (anchorCard) settingsPanel.insertBefore(cropCard, anchorCard);
        else settingsPanel.appendChild(cropCard);
      }

      // Owner-Only Card 3: Custom Crop Formulas & Timing
      if (!document.getElementById('settingsFormulaCard')) {
        const oldSection = document.getElementById('formulaMgr');
        if (oldSection) oldSection.remove();

        const fCard = document.createElement('div');
        fCard.id = 'settingsFormulaCard';
        fCard.className = 'card owner-only';
        fCard.innerHTML = `
          <h3>🧮 Owner: Custom Crop Formulas & Timing</h3>
          <p class="muted">Har crop ka Yield multiplier aur Harvest cycle/timing yahan se customize karein.</p>
          <div class="form" style="margin-top:8px">
            <label class="muted">Select Crop:</label>
            <select id="cfgCropSelect" onchange="loadCropConfigToForm()"></select>
            <div class="row">
              <div>
                <label class="muted">Days to 1st Harvest:</label>
                <input id="cfgDays" type="number" placeholder="Days">
              </div>
              <div>
                <label class="muted">Harvest Window (Days):</label>
                <input id="cfgWindow" type="number" placeholder="e.g. 70">
              </div>
            </div>
            <div class="row">
              <div>
                <label class="muted">Yield Multiplier:</label>
                <input id="cfgYield" type="number" step="0.01" placeholder="Yield">
              </div>
              <div>
                <label class="muted">Multiplier Basis:</label>
                <select id="cfgBasis">
                  <option value="per_plant">Per Plant Total (kg)</option>
                  <option value="per_kg">Per kg Seed Ratio (x times)</option>
                  <option value="per_gm">Per gm Seed Ratio (kg yield)</option>
                </select>
              </div>
            </div>
            <button type="button" class="primary" onclick="saveCropConfig()">💾 Update Crop Formula</button>
          </div>
          <div style="margin-top:12px;font-weight:700;font-size:13px;color:#134e35">Active Formula Rules:</div>
          <div id="formulaRulesList" class="list" style="margin-top:6px"></div>
        `;
        if (anchorCard) settingsPanel.insertBefore(fCard, anchorCard);
        else settingsPanel.appendChild(fCard);
      }
    }

    const gCropEl = document.getElementById('gCrop');
    if (gCropEl && !document.getElementById('allCropsDatalist')) {
      const dl = document.createElement('datalist');
      dl.id = 'allCropsDatalist';
      gCropEl.setAttribute('list', 'allCropsDatalist');
      gCropEl.parentNode.appendChild(dl);
    }

    const siteFieldIds = ['nSite', 'naSite', 'fTSite', 'fHSite', 'faSite', 'hTSite', 'hHSite', 'haSite', 'lSite', 'wSite', 'dSite'];
    siteFieldIds.forEach(fid => {
      const el = document.getElementById(fid);
      if (el && el.tagName === 'INPUT') {
        const sel = document.createElement('select');
        sel.id = fid;
        el.parentNode.replaceChild(sel, el);
      }
    });
  }

  /* 3. GLOBAL SITE & CROP MANAGERS (OWNER ONLY) */
  window.refreshSiteDropdowns = function() {
    const sites = window.db.sites || DEFAULT_SITES;
    const optsHtml = sites.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');

    const siteFieldIds = ['nSite', 'naSite', 'fTSite', 'fHSite', 'faSite', 'hTSite', 'hHSite', 'haSite', 'lSite', 'wSite', 'dSite'];
    siteFieldIds.forEach(fid => {
      const el = document.getElementById(fid);
      if (el && el.tagName === 'SELECT') {
        const prev = el.value;
        el.innerHTML = optsHtml;
        if (prev && sites.includes(prev)) el.value = prev;
      }
    });

    const rainSel = document.getElementById('rainSite');
    if (rainSel) {
      const prev = rainSel.value;
      rainSel.innerHTML = `<option value="ALL">All Farm Sites (Pura Farm)</option>` +
        sites.map(s => `<option value="${esc(s)}">${esc(s)} Only</option>`).join('');
      if (prev) rainSel.value = prev;
    }

    const tagsBox = document.getElementById('siteTagsList');
    if (tagsBox) {
      tagsBox.innerHTML = sites.map((s, idx) => `
        <span class="badge" style="padding:6px 10px;font-size:12px;display:inline-flex;align-items:center;gap:6px">
          📍 ${esc(s)}
          ${sites.length > 1 ? `<b style="color:#b91c1c;cursor:pointer" onclick="removeSite(${idx})">✕</b>` : ''}
        </span>
      `).join('');
    }
  };

  window.addNewSite = function() {
    if (window.role !== 'owner') return window.toast('Owner only access');
    const name = v('newSiteInput');
    if (!name) return window.toast('Site ka naam likhein');
    if (!window.db.sites) window.db.sites = [...DEFAULT_SITES];
    if (window.db.sites.some(s => s.toLowerCase() === name.toLowerCase())) {
      return window.toast('Yeh site pehle se list mein hai');
    }
    window.db.sites.push(name);
    persist();
    document.getElementById('newSiteInput').value = '';
    window.refreshSiteDropdowns();
    window.toast(`Site "${name}" added!`);
  };

  window.removeSite = function(idx) {
    if (window.role !== 'owner') return window.toast('Owner only access');
    if (!window.db.sites || window.db.sites.length <= 1) return;
    const removed = window.db.sites[idx];
    if (!confirm(`Kya aap "${removed}" ko site list se hatana chahte hain?`)) return;
    window.db.sites.splice(idx, 1);
    persist();
    window.refreshSiteDropdowns();
    window.toast(`Site "${removed}" removed`);
  };

  window.refreshCropDropdowns = function() {
    const crops = getCropsList();
    const varsMap = getVarsMap();
    const cropOptsHtml = crops.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    ['nCrop', 'fTCrop', 'fHCrop', 'hTCrop', 'hHCrop', 'hrCrop', 'dCropSelect', 'cfgCropSelect'].forEach(cid => {
      const el = document.getElementById(cid);
      if (el) {
        const prev = el.value;
        el.innerHTML = cropOptsHtml;
        if (prev && crops.includes(prev)) {
          el.value = prev;
        } else if (cid === 'nCrop' && crops.includes('Lettuce')) {
          el.value = 'Lettuce';
        }
        if (!['dCropSelect', 'cfgCropSelect'].includes(cid)) {
          window.updateVarieties(cid.replace('Crop', 'Var'), el.value || crops[0]);
        }
      }
    });

    const dl = document.getElementById('allCropsDatalist');
    if (dl) {
      dl.innerHTML = crops.map(c => `<option value="${esc(c)}">`).join('');
    }

    const cTags = document.getElementById('cropTagsList');
    if (cTags) {
      cTags.innerHTML = crops.map((c, idx) => {
        const isDefault = DEFAULT_CROPS.includes(c);
        const vCount = (varsMap[c] || []).length;
        return `
          <span class="badge" style="padding:6px 10px;font-size:11.5px;display:inline-flex;align-items:center;gap:5px">
            🌱 ${esc(c)} <span class="muted">(${vCount})</span>
            ${!isDefault ? `<b style="color:#b91c1c;cursor:pointer" onclick="removeCustomCrop(${idx})">✕</b>` : ''}
          </span>
        `;
      }).join('');
    }
  };

  window.addNewCropOrVariety = function() {
    if (window.role !== 'owner') return window.toast('Owner only access');
    const rawName = v('newCropNameInput');
    const rawVars = v('newCropVarsInput');
    if (!rawName) return window.toast('Crop ka naam likhein');

    ensureCropCatalog(window.db);
    const existing = window.db.customCrops.find(c => c.toLowerCase() === rawName.toLowerCase());
    const cropName = existing || rawName;

    if (!existing) {
      const otherIdx = window.db.customCrops.indexOf('Other');
      if (otherIdx >= 0) window.db.customCrops.splice(otherIdx, 0, cropName);
      else window.db.customCrops.push(cropName);
    }

    if (!Array.isArray(window.db.customVars[cropName])) {
      window.db.customVars[cropName] = ['General'];
    }

    if (rawVars) {
      const newVars = rawVars.split(',').map(x => x.trim()).filter(Boolean);
      newVars.forEach(nv => {
        if (!window.db.customVars[cropName].some(ev => ev.toLowerCase() === nv.toLowerCase())) {
          window.db.customVars[cropName].push(nv);
        }
      });
    }

    persist();
    document.getElementById('newCropNameInput').value = '';
    document.getElementById('newCropVarsInput').value = '';
    window.refreshCropDropdowns();
    window.toast(`Crop "${cropName}" & varieties saved!`);
  };

  window.removeCustomCrop = function(idx) {
    if (window.role !== 'owner') return window.toast('Owner only access');
    const crops = getCropsList();
    const target = crops[idx];
    if (!target || DEFAULT_CROPS.includes(target)) return;
    if (!confirm(`Kya aap custom crop "${target}" ko list se hatana chahte hain?`)) return;
    window.db.customCrops.splice(idx, 1);
    delete window.db.customVars[target];
    persist();
    window.refreshCropDropdowns();
    window.toast(`Crop "${target}" removed`);
  };

  /* 4. NAVIGATION & LOGIN */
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
      window.role = localStorage.getItem(ROLEKEY) || sessionStorage.getItem(ROLEKEY) || 'supervisor';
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

  window.updateOwnerPin = function() {
    if (window.role !== 'owner') return window.toast('Owner only');
    const np = v('setNewPin');
    if (!np || np.length < 4) return window.toast('Passcode must be at least 4 digits');
    window.db.ownerPin = np;
    persist();
    document.getElementById('setNewPin').value = '';
    window.toast('Owner passcode updated!');
  };

  /* 5. TABS & DROPDOWNS */
  window.updateVarieties = function(id, crop) {
    const s = document.getElementById(id);
    if (!s) return;
    const prev = s.value;
    const varsMap = getVarsMap();
    const list = varsMap[crop] || ['General'];
    s.innerHTML = list.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
    if (prev && list.includes(prev)) s.value = prev;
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
    document.getElementById('fTVendor')?.classList.toggle('hidden', m !== 'purchased');
    document.getElementById('fTUnitRow')?.classList.toggle('hidden', !isDirect);
    document.getElementById('fTStandardQtyDiv')?.classList.toggle('hidden', isDirect);
  };

  window.hydroMethodChange = function() {
    const m = v('hTMethod');
    const isDirect = m === 'direct';
    document.getElementById('hTVendor')?.classList.toggle('hidden', m !== 'purchased');
    document.getElementById('hTUnitRow')?.classList.toggle('hidden', !isDirect);
    document.getElementById('hTStandardQtyDiv')?.classList.toggle('hidden', isDirect);
  };

  window.autoDetectUnit = function(prefix) {
    const crop = v(prefix + 'Crop');
    if (v(prefix + 'Method') !== 'direct') return;
    const modeSel = document.getElementById(prefix + 'UnitMode');
    if (!modeSel) return;
    if (crop === 'Wild Rocket' || crop === 'Coltivata (Arugula)') modeSel.value = 'weight_gm';
    else if (['Garlic (Lahsun)', 'Garden Peas (Matar)', 'Coriander (Dhaniya)', 'Pole Beans'].includes(crop)) modeSel.value = 'weight_kg';
  };

  window.unitModeChange = function() {};

  window.fieldActivityTypeChange = function() {
    const t = v('faType');
    document.getElementById('faFertFields')?.classList.toggle('hidden', t !== 'Fertigation');
    document.getElementById('faIrrFields')?.classList.toggle('hidden', t !== 'Irrigation');
    document.getElementById('faPestFields')?.classList.toggle('hidden', t !== 'Pest Activity');
    document.getElementById('faOtherFields')?.classList.toggle('hidden', ['Fertigation', 'Irrigation', 'Pest Activity'].includes(t));
  };

  window.hydroActivityTypeChange = function() {
    document.getElementById('haNutFields')?.classList.toggle('hidden', v('haType') !== 'Nutrition Management');
  };

  window.labTypeChange = function() {
    const sal = v('lType') === 'salaried';
    document.getElementById('lMonthly')?.classList.toggle('hidden', !sal);
    if (sal) {
      const p = (window.db.labourProfiles || []).find(x => x.name.toLowerCase() === v('lName').toLowerCase());
      if (p) document.getElementById('lMonthly').value = p.monthlyWage;
    }
  };

  /* 6. NURSERY & MORTALITY */
  function nurseryStock(variety, ready = false) {
    let total = 0;
    (window.db.nursery || []).forEach(b => {
      if (b.variety !== variety) return;
      const m = (window.db.nurseryMortality || []).find(x => String(x.seedlingId) === String(b.id));
      if (!m) return;
      const age = Math.floor((new Date(today()) - new Date(b.date)) / 86400000);
      if (ready && age < 30) return;
      const used = (window.db.fieldTransplants || []).filter(x => String(x.nurseryBatchId) === String(b.id)).reduce((a, x) => a + (Number(x.plants) || 0), 0) +
                   (window.db.hydroTransplants || []).filter(x => String(x.nurseryBatchId) === String(b.id)).reduce((a, x) => a + (Number(x.plants) || 0), 0);
      total += Math.max(0, m.healthy - used);
    });
    return total;
  }

  function findBatch(vr, qty) {
    for (const b of (window.db.nursery || [])) {
      if (b.variety !== vr) continue;
      const m = (window.db.nurseryMortality || []).find(x => String(x.seedlingId) === String(b.id));
      if (!m || Math.floor((new Date(today()) - new Date(b.date)) / 86400000) < 30) continue;
      const used = (window.db.fieldTransplants || []).filter(x => String(x.nurseryBatchId) === String(b.id)).reduce((a, x) => a + (Number(x.plants) || 0), 0) +
                   (window.db.hydroTransplants || []).filter(x => String(x.nurseryBatchId) === String(b.id)).reduce((a, x) => a + (Number(x.plants) || 0), 0);
      if (m.healthy - used >= qty) return b;
    }
    return null;
  }

  window.saveSeed = function() {
    const qty = n('nQty');
    if (!qty || qty <= 0) return window.toast('Seedling quantity required');
    addRow('nursery', {
      date: v('nDate') || today(),
      crop: v('nCrop') || 'Lettuce',
      variety: v('nVar') || 'General',
      brand: v('nBrand'),
      site: v('nSite') || (window.db.sites[0] || 'Site 1'),
      qty: qty,
      locked: false
    });
    document.getElementById('nQty').value = '';
    document.getElementById('nBrand').value = '';
    window.toast('Seedling saved! Pending for Mortality update.');
    window.render();
  };

  window.openMortalityForm = function(sid) {
    const b = (window.db.nursery || []).find(x => String(x.id) === String(sid));
    if (!b) return window.toast('Batch not found');
    document.getElementById('mSeedId').value = String(b.id);
    document.getElementById('mBatchInfo').value = `${b.crop} - ${b.variety} (${b.date}) | ${b.site || 'Site 1'}`;
    document.getElementById('mSeedQty').value = 'Seedlings Sown: ' + b.qty;
    document.getElementById('mDate').value = today();
    document.getElementById('mMort').value = '';
    document.getElementById('mHealthy').value = 'Healthy Plants: ' + b.qty;
    document.getElementById('mMort').oninput = () => {
      document.getElementById('mHealthy').value = 'Healthy Plants: ' + Math.max(0, b.qty - n('mMort'));
    };
    const mf = document.getElementById('mortForm');
    mf.classList.remove('hidden');
    mf.scrollIntoView({ behavior: 'smooth' });
  };

  window.cancelMortForm = function() {
    document.getElementById('mortForm')?.classList.add('hidden');
  };

  window.saveMortality = function() {
    const sid = String(v('mSeedId'));
    const b = (window.db.nursery || []).find(x => String(x.id) === sid);
    if (!b) return window.toast('Select batch');
    const mortality = n('mMort');
    if (mortality < 0 || mortality > b.qty) return window.toast('Mortality must be between 0 and ' + b.qty);
    addRow('nurseryMortality', {
      seedlingId: sid,
      date: v('mDate') || today(),
      mortality: mortality,
      healthy: b.qty - mortality,
      reason: v('mReason')
    });
    b.locked = true;
    updateRow('nursery', b);
    window.cancelMortForm();
    window.toast('Mortality saved & batch locked!');
    window.render();
  };

  /* 7. YIELD CALCULATOR & CUSTOM FORMULAS */
  function calculateCropHarvest(crop, qty, unitMode) {
    const cfgs = window.db.cropConfigs || DEFAULT_CROP_FORMULAS;
    const c = cfgs[crop] || { days: 50, window: 20, yieldVal: 1.0, basis: 'per_plant' };
    let estKg = 0;
    const maturityDays = c.days || 50;
    const harvestWindow = c.window || 20;
    let weeklyRate = 0;

    if (crop.includes('Wild Rocket') || crop.includes('Coltivata')) {
      if (unitMode === 'bunch') estKg = qty * 0.075;
      else if (unitMode === 'weight_gm') estKg = qty * (c.yieldVal || 1.5);
      else if (unitMode === 'weight_kg') estKg = (qty * 1000) * (c.yieldVal || 1.5);
      else estKg = (qty / 10) * 0.075;
    } else if (c.basis === 'per_kg') {
      if (unitMode === 'weight_kg') estKg = qty * c.yieldVal;
      else if (unitMode === 'weight_gm') estKg = (qty / 1000) * c.yieldVal;
      else estKg = (qty / 100) * (c.yieldVal / 10);
    } else if (c.basis === 'per_gm') {
      if (unitMode === 'weight_gm') estKg = qty * c.yieldVal;
      else if (unitMode === 'weight_kg') estKg = (qty * 1000) * c.yieldVal;
      else estKg = qty * 0.075;
    } else {
      estKg = qty * c.yieldVal;
      const weeks = Math.max(1, Math.round(harvestWindow / 7));
      weeklyRate = estKg / weeks;
    }
    return { estKg, maturityDays, harvestWindow, weeklyRate };
  }

  window.loadCropConfigToForm = function() {
    const crop = v('cfgCropSelect') || getCropsList()[0];
    const cfgs = window.db.cropConfigs || DEFAULT_CROP_FORMULAS;
    const c = cfgs[crop] || { days: 50, window: 20, yieldVal: 1.0, basis: 'per_plant' };
    if (document.getElementById('cfgDays')) document.getElementById('cfgDays').value = c.days;
    if (document.getElementById('cfgWindow')) document.getElementById('cfgWindow').value = c.window;
    if (document.getElementById('cfgYield')) document.getElementById('cfgYield').value = c.yieldVal;
    if (document.getElementById('cfgBasis')) document.getElementById('cfgBasis').value = c.basis;
  };

  window.saveCropConfig = function() {
    if (window.role !== 'owner') return window.toast('Owner only access');
    const crop = v('cfgCropSelect');
    if (!crop) return window.toast('Select a crop');
    if (!window.db.cropConfigs) window.db.cropConfigs = Object.assign({}, DEFAULT_CROP_FORMULAS);
    window.db.cropConfigs[crop] = {
      days: n('cfgDays') || 50,
      window: n('cfgWindow') || 20,
      yieldVal: Number(document.getElementById('cfgYield').value) || 1.0,
      basis: v('cfgBasis')
    };
    persist();
    window.toast(`Formula for "${crop}" updated!`);
    window.render();
  };

  /* 8. FIELD, HYDRO, RAINING & CROP CALENDAR */
  window.saveFieldT = function() {
    const m = v('fTMethod') || 'nursery';
    const crop = v('fTCrop'), vr = v('fTVar');
    const q = m === 'direct' ? n('fTQty') : n('fTStandardQty');
    if (!q || q <= 0) return window.toast('Valid quantity required');
    let bId = 'DIRECT';
    if (m === 'nursery') {
      const ready = nurseryStock(vr, true);
      if (q > ready) return window.toast('Ready nursery stock: ' + ready);
      const b = findBatch(vr, q);
      if (!b) return window.toast('No ready nursery batch found (30+ days)');
      bId = String(b.id);
    } else if (m === 'purchased') bId = 'PURCHASED';

    addRow('fieldTransplants', {
      date: v('fTDate') || today(),
      site: v('fTSite') || (window.db.sites[0] || 'Site 1'),
      field: v('fTField') || 'Field 1',
      crop: crop,
      variety: vr,
      plants: q,
      unitMode: m === 'direct' ? (v('fTUnitMode') || 'weight_kg') : 'count',
      method: m,
      vendor: v('fTVendor'),
      nurseryBatchId: bId
    });
    document.getElementById('fTQty').value = '';
    document.getElementById('fTStandardQty').value = '';
    window.toast(m === 'direct' ? 'Direct seeding saved!' : 'Field transplant saved!');
    window.render();
  };

  window.saveFieldH = function() {
    const q = n('fHQty');
    if (!q) return window.toast('Harvested units required');
    addRow('fieldHarvests', {
      batchId: v('fHBatch'),
      date: v('fHDate') || today(),
      site: v('fHSite') || (window.db.sites[0] || 'Site 1'),
      field: v('fHField'),
      crop: v('fHCrop'),
      variety: v('fHVar'),
      plants: q,
      kg: n('fHKg')
    });
    window.toast('Open field harvest saved!');
    window.render();
  };

  window.saveFieldActivityNew = function() {
    const t = v('faType');
    const batchId = v('faBatch');
    let linkedCrop = '';
    if (batchId) {
      const b = (window.db.fieldTransplants || []).find(x => String(x.id) === String(batchId));
      if (b) linkedCrop = `${b.crop} (${b.variety})`;
    }
    let note = '';
    if (t === 'Fertigation') {
      const ferts = [v('faFert1'), v('faFert2'), v('faFert3')].filter(Boolean).join(', ');
      note = `Fert: ${ferts} | Time: ${n('faFertTime')}m | ${v('faFertDetails')}`;
    } else if (t === 'Irrigation') {
      note = `${v('faIrrMethod')}: ${n('faIrrTime')}m${n('faIrrWater') ? `, Water: ${n('faIrrWater')}L` : ''}`;
    } else if (t === 'Pest Activity') {
      const prods = [[v('faPestP1'), v('faPestD1')], [v('faPestP2'), v('faPestD2')], [v('faPestP3'), v('faPestD3')], [v('faPestP4'), v('faPestD4')]]
        .filter(x => x[0]).map(x => `${x[0]}(${x[1]})`).join(', ');
      note = `${v('faPestCategory')} | ${prods} | ${v('faPestDetails')}`;
    } else {
      note = `${n('faLabourCount') ? `Labour: ${n('faLabourCount')} | ` : ''}${v('faOtherNote')}`;
    }

    addRow('fieldActivities', {
      batchId: batchId,
      linkedCrop: linkedCrop,
      date: v('faDate') || today(),
      site: v('faSite') || (window.db.sites[0] || 'Site 1'),
      field: v('faField') || 'Field',
      type: t,
      note: note
    });
    window.toast('Field activity saved!');
    window.render();
  };

  window.saveHydroT = function() {
    const m = v('hTMethod') || 'nursery';
    const crop = v('hTCrop'), vr = v('hTVar');
    const q = m === 'direct' ? n('hTQty') : n('hTStandardQty');
    if (!q || q <= 0) return window.toast('Valid quantity required');
    let bId = 'DIRECT';
    if (m === 'nursery') {
      const ready = nurseryStock(vr, true);
      if (q > ready) return window.toast('Ready nursery stock: ' + ready);
      const b = findBatch(vr, q);
      if (!b) return window.toast('No ready nursery batch found');
      bId = String(b.id);
    } else if (m === 'purchased') bId = 'PURCHASED';

    addRow('hydroTransplants', {
      date: v('hTDate') || today(),
      site: v('hTSite') || (window.db.sites[0] || 'Site 1'),
      tunnel: v('hTTunnel'),
      crop: crop,
      variety: vr,
      plants: q,
      unitMode: m === 'direct' ? (v('hTUnitMode') || 'weight_kg') : 'count',
      method: m,
      vendor: v('hTVendor'),
      nurseryBatchId: bId
    });
    document.getElementById('hTQty').value = '';
    document.getElementById('hTStandardQty').value = '';
    window.toast('Hydroponic entry saved!');
    window.render();
  };

  window.saveHydroH = function() {
    const q = n('hHQty');
    if (!q) return window.toast('Harvested units required');
    addRow('hydroHarvests', {
      batchId: v('hHBatch'),
      date: v('hHDate') || today(),
      site: v('hHSite') || (window.db.sites[0] || 'Site 1'),
      tunnel: v('hHTunnel'),
      crop: v('hHCrop'),
      variety: v('hHVar'),
      plants: q,
      kg: n('hHKg')
    });
    window.toast('Hydroponic harvest saved!');
    window.render();
  };

  window.saveHydroActivityNew = function() {
    const t = v('haType');
    const batchId = v('haBatch');
    let linkedCrop = '';
    if (batchId) {
      const b = (window.db.hydroTransplants || []).find(x => String(x.id) === String(batchId));
      if (b) linkedCrop = `${b.crop} (${b.variety})`;
    }
    let note = v('haNote');
    if (t === 'Nutrition Management') {
      note = `TDS: ${n('haNutTds')}, pH: ${n('haNutPh')}, EC: ${n('haNutEc')}, Phos: ${n('haNutPhos')}ml, H2O2: ${n('haNutPerox')}ml, Sol A/B: ${n('haNutSolA')}/${n('haNutSolB')}ml | ${note}`;
    }
    addRow('hydroActivities', {
      batchId: batchId,
      linkedCrop: linkedCrop,
      date: v('haDate') || today(),
      site: v('haSite') || (window.db.sites[0] || 'Site 1'),
      section: v('haSection') || 'Tunnel',
      type: t,
      note: note
    });
    window.toast('Hydroponic activity saved!');
    window.render();
  };

  window.openRainModal = function() {
    window.refreshSiteDropdowns();
    const d = document.getElementById('rainDate');
    if (d) d.value = today();
    document.getElementById('rainModal')?.classList.remove('hidden');
  };

  window.closeRainModal = function() {
    document.getElementById('rainModal')?.classList.add('hidden');
  };

  window.saveRainEvent = function() {
    const rDate = v('rainDate') || today();
    const rSite = v('rainSite') || 'ALL';
    const rInt = v('rainIntensity') || 'Moderate Rain';
    const rDur = v('rainDuration');
    const standing = (window.db.fieldTransplants || []).filter(b => b.date <= rDate && (rSite === 'ALL' || b.site === rSite));
    addRow('rainEvents', { date: rDate, site: rSite, intensity: rInt, notes: rDur });
    window.closeRainModal();
    window.toast(`🌧️ Rain logged! Added to ${standing.length} Open Field crop calendars.`);
    window.render();
  };

  window.openCropCalendarForBatch = function(batchId) {
    window.go('calendar');
    setTimeout(() => {
      const sel = document.getElementById('calBatchSelect');
      if (sel) {
        sel.value = String(batchId);
        window.renderCropCalendar();
      }
    }, 50);
  };

  function getCropCalendarData(batchId) {
    const fB = (window.db.fieldTransplants || []).find(x => String(x.id) === String(batchId));
    const hB = (window.db.hydroTransplants || []).find(x => String(x.id) === String(batchId));
    const batch = fB || hB;
    if (!batch) return null;
    const isField = !!fB;
    const startD = new Date(batch.date);
    const events = [{
      date: batch.date,
      dayNum: 0,
      type: batch.method === 'direct' ? '🌱 Direct Sowing' : '🌱 Transplant',
      details: `${batch.plants} (${batch.method})`,
      notes: batch.vendor || 'Cycle Started'
    }];

    const actList = isField ? (window.db.fieldActivities || []) : (window.db.hydroActivities || []);
    actList.forEach(a => {
      if (a.date < batch.date) return;
      const directMatch = a.batchId && String(a.batchId) === String(batch.id);
      const locMatch = !a.batchId && a.site === batch.site &&
        ((isField && a.field && a.field === batch.field) || (!isField && a.section && a.section === batch.tunnel));
      if (directMatch || locMatch) {
        events.push({
          date: a.date,
          dayNum: Math.max(0, Math.floor((new Date(a.date) - startD) / 86400000)),
          type: `⚡ ${a.type}`,
          details: a.note || '-',
          notes: directMatch ? 'Batch Linked' : 'Location Matched'
        });
      }
    });

    if (isField) {
      (window.db.rainEvents || []).forEach(r => {
        if (r.date < batch.date) return;
        if (r.site === 'ALL' || r.site === batch.site) {
          events.push({
            date: r.date,
            dayNum: Math.max(0, Math.floor((new Date(r.date) - startD) / 86400000)),
            type: '🌧️ Natural Raining',
            details: r.intensity || 'Rain',
            notes: r.notes || 'Auto-logged'
          });
        }
      });
    }

    const harvList = isField ? (window.db.fieldHarvests || []) : (window.db.hydroHarvests || []);
    let totalHarvKg = 0;
    harvList.forEach(h => {
      if (h.date < batch.date) return;
      const directMatch = h.batchId && String(h.batchId) === String(batch.id);
      const locMatch = !h.batchId && h.variety === batch.variety && h.site === batch.site;
      if (directMatch || locMatch) {
        totalHarvKg += Number(h.kg) || 0;
        events.push({
          date: h.date,
          dayNum: Math.max(0, Math.floor((new Date(h.date) - startD) / 86400000)),
          type: '⚖️ Harvest',
          details: `${h.kg || 0} kg (${h.plants || 0} units)`,
          notes: 'Harvest logged'
        });
      }
    });

    events.sort((a, b) => a.date.localeCompare(b.date) || a.dayNum - b.dayNum);
    return { batch, isField, events, totalHarvKg };
  }

  window.renderCropCalendar = function() {
    const bid = v('calBatchSelect');
    const sumCard = document.getElementById('calSummaryCard');
    const tblCard = document.getElementById('calTimelineTable');
    if (!sumCard || !tblCard) return;
    if (!bid) {
      sumCard.innerHTML = '<span class="muted">Select a crop batch above to view its full lifecycle calendar.</span>';
      tblCard.innerHTML = '';
      return;
    }
    const data = getCropCalendarData(bid);
    if (!data) return;
    const { batch, isField, events, totalHarvKg } = data;
    const ageNow = Math.max(0, Math.floor((new Date(today()) - new Date(batch.date)) / 86400000));
    const calc = calculateCropHarvest(batch.crop || '', Number(batch.plants) || 0, batch.unitMode || 'weight_kg');
    const rainCount = events.filter(e => e.type.includes('Raining')).length;
    const fertCount = events.filter(e => e.type.includes('Fertigation')).length;
    const sprayCount = events.filter(e => e.type.includes('Pest')).length;

    sumCard.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px">
        <div>
          <h3 style="margin:0;color:#134e35">${esc(batch.crop)} — ${esc(batch.variety)}</h3>
          <p class="muted" style="margin:4px 0">📍 <b>${esc(batch.site)}</b> (${esc(isField ? batch.field : batch.tunnel)}) | Sown: <b>${batch.date}</b> | Age: <b>Day ${ageNow}</b></p>
        </div>
        <span class="badge">${isField ? 'Open Field' : 'Hydroponic'}</span>
      </div>
      <div class="grid" style="margin-top:10px">
        <div class="item" style="background:#f2fbf6"><b>Expected / Actual Yield</b><br><span style="font-size:15px;font-weight:800;color:#134e35">${calc.estKg.toFixed(1)} kg Est.</span> / <b>${totalHarvKg.toFixed(1)} kg</b></div>
        <div class="item" style="background:#eff6ff"><b>Season Summary</b><br><span style="font-size:12px">Fertigations: <b>${fertCount}</b> | Sprays: <b>${sprayCount}</b> | Rains: <b>${rainCount}</b></span></div>
      </div>
    `;

    let h = '<div class="table-container"><table class="table"><tr><th>Date</th><th>Crop Age</th><th>Activity / Event</th><th>Details & Dose</th></tr>';
    events.forEach(ev => {
      const isRain = ev.type.includes('Raining');
      h += `<tr ${isRain ? 'style="background:#eff6ff"' : ''}><td><b>${ev.date}</b></td><td><span class="badge ${isRain ? 'badge-rain' : ''}">Day ${ev.dayNum}</span></td><td><b>${esc(ev.type)}</b></td><td>${esc(ev.details)}</td></tr>`;
    });
    h += '</table></div>';
    tblCard.innerHTML = h;
  };

  window.downloadSingleCropCalendarCSV = function() {
    const bid = v('calBatchSelect');
    if (!bid) return window.toast('Select a crop batch first');
    const data = getCropCalendarData(bid);
    if (!data) return;
    const { batch, events } = data;
    const headers = ['Crop', 'Variety', 'Site', 'Location', 'Date', 'Day', 'Activity', 'Details'];
    const rows = events.map(e => [batch.crop, batch.variety, batch.site, batch.field || batch.tunnel, e.date, e.dayNum, e.type, e.details].map(x => JSON.stringify(x ?? '')).join(','));
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Crop-Calendar-${(batch.crop || 'Crop').replace(/\s+/g, '-')}-${batch.date}.csv`;
    a.click();
  };

  /* 9. LABOUR, STOCK, HARVEST REPORT, DISEASE & GALLERY */
  window.saveLabour = function() {
    const name = v('lName'), type = v('lType'), date = v('lDate') || today();
    if (!name) return window.toast('Labour name required');
    const dup = (window.db.labour || []).some(x => x.date === date && x.name.toLowerCase() === name.toLowerCase());
    if (dup) return window.toast(`Duplicate: ${name} ka attendance ${date} ko pehle se hai`);

    let monthly = n('lMonthly');
    if (type === 'salaried') {
      let p = (window.db.labourProfiles || []).find(x => x.name.toLowerCase() === name.toLowerCase());
      if (!p) {
        if (!monthly) return window.toast('Enter monthly wage first');
        window.db.labourProfiles.push({ id: uid(), name, monthlyWage: monthly });
      } else monthly = p.monthlyWage;
    }
    const wage = type === 'daily' ? n('lWage') : monthly;
    if (!wage) return window.toast('Wage required');
    addRow('labour', { date, name, type, wage, monthlyWage: monthly, advance: n('lAdvance'), hours: n('lHours'), site: v('lSite') || (window.db.sites[0] || 'Site 1') });
    window.toast('Attendance saved!');
    window.render();
  };

  window.saveLabourPayment = function() {
    const name = v('lpName'), amount = n('lpAmount');
    if (!name || amount <= 0) return window.toast('Labour name and amount required');
    addRow('labourPayments', { date: v('lpDate') || today(), name, type: v('lpType'), amount });
    document.getElementById('lpAmount').value = '';
    window.toast('Labour payment recorded!');
    window.render();
  };

  window.saveStock = function() {
    const item = v('sItem'), unit = v('sUnit'), q = n('sQty');
    if (!item || !unit || q <= 0) return window.toast('Item, unit and quantity required');
    let rate = n('sRate');
    const rows = (window.db.stock || []).filter(x => x.item.toLowerCase() === item.toLowerCase() && x.unit === unit);
    if (v('sType') === 'OUT') {
      const bal = rows.reduce((a, x) => a + (x.type === 'IN' ? x.qty : -x.qty), 0);
      const val = rows.reduce((a, x) => a + (x.type === 'IN' ? x.qty * x.rate : -x.qty * x.rate), 0);
      if (q > bal) return window.toast('Available stock: ' + bal + ' ' + unit);
      rate = rate || (bal ? val / bal : 0);
    } else if (!rate) return window.toast('Purchase rate required');
    addRow('stock', { date: v('sDate') || today(), item, category: v('sCat'), type: v('sType'), unit, qty: q, rate, from: v('sFrom'), to: v('sTo'), running: v('sRun') === 'yes' });
    window.toast('Stock transaction saved!');
    window.render();
  };

  function getGrossHarvest(date, variety) {
    return (window.db.fieldHarvests || []).filter(x => x.date === date && x.variety === variety).reduce((a, x) => a + (Number(x.kg) || 0), 0) +
           (window.db.hydroHarvests || []).filter(x => x.date === date && x.variety === variety).reduce((a, x) => a + (Number(x.kg) || 0), 0);
  }

  window.saveHarvestReport = function() {
    if (window.role !== 'owner') return window.toast('Owner only');
    const date = v('hrDate') || today(), vr = v('hrVar');
    const grossKg = getGrossHarvest(date, vr);
    const net = n('hrNet'), price = n('hrPrice');
    if (!grossKg) return window.toast('No supervisor harvest found for this date/variety');
    if (net <= 0 || net > grossKg) return window.toast('Net harvest must be >0 and <= ' + grossKg);
    const value = net * price, received = n('hrReceived');
    addRow('harvestReports', { date, crop: v('hrCrop'), variety: vr, gross: grossKg, net, wastage: Math.max(0, grossKg - net), price, buyer: v('hrBuyer'), value, status: v('hrStatus'), amountReceived: received, receivable: Math.max(0, value - received), expectedPaymentDate: v('hrDue'), paymentDate: v('hrPayDate'), paymentMode: v('hrMode') });
    window.toast('Owner harvest report saved!');
    window.render();
  };

  function compressImage(file, maxW, q, cb) {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width, h = img.height;
        if (w > maxW) { h = Math.round((h * maxW) / w); w = maxW; }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        cb(canvas.toDataURL('image/jpeg', q));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  window.saveDisease = function() {
    const o = {
      date: v('dDate') || today(),
      site: v('dSite') || (window.db.sites[0] || 'Site 1'),
      supervisor: v('dSupervisor') || 'Supervisor',
      crop: v('dCropSelect') || 'General',
      symptom: v('dSymptomSelect') || 'Observation',
      environment: v('dEnv'),
      observation: v('dObs'),
      status: 'Open',
      prevention: '',
      photo: ''
    };
    const fileInput = document.getElementById('dPhoto');
    const file = fileInput?.files?.[0];
    if (file) {
      compressImage(file, 500, 0.5, dataUrl => {
        o.photo = dataUrl;
        addRow('disease', o);
        fileInput.value = '';
        document.getElementById('dObs').value = '';
        window.toast('Disease alert & photo saved!');
        window.render();
      });
    } else {
      addRow('disease', o);
      document.getElementById('dObs').value = '';
      window.toast('Disease alert saved!');
      window.render();
    }
  };

  window.addPrevention = function(idv) {
    if (window.role !== 'owner') return window.toast('Owner only');
    const x = (window.db.disease || []).find(z => String(z.id) === String(idv));
    if (!x) return;
    const p = prompt(`Owner Spray / Dose Order for ${x.supervisor || 'Supervisor'}:`, x.prevention || '');
    if (p === null) return;
    x.prevention = p;
    x.status = 'Action Required';
    updateRow('disease', x);
    window.toast('Instructions sent to Supervisor!');
    window.render();
  };

  window.resolveDiseaseBySupervisor = function(idv) {
    const x = (window.db.disease || []).find(z => String(z.id) === String(idv));
    if (!x) return;
    if (!confirm(`Kya aapne "${x.crop}" (${x.site}) par spray/action poora kar diya hai?`)) return;
    x.status = 'Resolved';
    x.resolvedDate = today();
    updateRow('disease', x);
    window.toast('✅ Alert resolved!');
    window.render();
  };

  window.saveGallery = function() {
    const fileInput = document.getElementById('gFile');
    const f = fileInput?.files?.[0];
    if (!f) return window.toast('Choose image first');
    compressImage(f, 600, 0.55, dataUrl => {
      addRow('gallery', { date: v('gDate') || today(), crop: v('gCrop'), note: v('gNote'), image: dataUrl });
      fileInput.value = '';
      document.getElementById('gNote').value = '';
      window.toast('Photo saved!');
      window.render();
    });
  };

  window.saveObj = function(table, obj, msg) {
    if (!obj.date) obj.date = today();
    addRow(table, obj);
    window.toast(msg || 'Saved!');
    window.render();
  };

  window.openDirectSownModal = function() {
    const list = [...(window.db.fieldTransplants || []), ...(window.db.hydroTransplants || [])].filter(x => x.method === 'direct').reverse();
    const cont = document.getElementById('directSownModalContent');
    if (cont) {
      if (!list.length) cont.innerHTML = '<p class="muted">No direct sown crops logged yet.</p>';
      else {
        const todayD = new Date(today());
        cont.innerHTML = '<table class="table"><tr><th>Date / Site</th><th>Crop</th><th>Qty</th><th>Age</th><th>Est. Harvest</th><th>Est. Yield</th></tr>' +
          list.map(b => {
            const age = Math.floor((todayD - new Date(b.date)) / 86400000);
            const calc = calculateCropHarvest(b.crop || '', Number(b.plants) || 0, b.unitMode || 'weight_kg');
            const expD = new Date(new Date(b.date).getTime() + calc.maturityDays * 86400000).toISOString().slice(0, 10);
            return `<tr onclick="closeDirectSownModal();openCropCalendarForBatch('${b.id}')" style="cursor:pointer"><td><b>${b.date}</b><br><span class="muted">${esc(b.site)}</span></td><td><b>${esc(b.crop)}</b></td><td>${b.plants}</td><td>${age}/${calc.maturityDays}d</td><td>${expD}</td><td><b>${calc.estKg.toFixed(1)} kg</b></td></tr>`;
          }).join('') + '</table>';
      }
    }
    document.getElementById('directSownModal')?.classList.remove('hidden');
  };

  window.closeDirectSownModal = function() {
    document.getElementById('directSownModal')?.classList.add('hidden');
  };

  /* 10. BACKUP, RESTORE, CSV & OWNER PERMANENT PURGE */
  window.exportBackup = function() {
    try {
      const jsonStr = JSON.stringify(window.db, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `himalyan-hydrogreens-${appMode}-backup-` + today() + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(a.href);
      window.toast('Backup JSON downloaded!');
    } catch (e) {
      alert('Backup download failed: ' + e.message);
    }
  };

  window.importBackup = function(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function() {
      try {
        const parsed = JSON.parse(reader.result);
        window.db = Object.assign(makeEmptyDB(), parsed);
        if (!Array.isArray(window.db.sites) || !window.db.sites.length) {
          window.db.sites = [...DEFAULT_SITES];
        }
        ensureCropCatalog(window.db);
        persist();
        window.toast('Backup restored successfully!');
        window.render();
      } catch (e) {
        alert('Invalid backup JSON file!');
      }
    };
    reader.readAsText(file);
  };

  window.downloadAll = function() {
    let rows = [];
    Object.entries(window.db).forEach(([k, arr]) => {
      if (Array.isArray(arr)) arr.forEach(x => rows.push({ table: k, ...x }));
    });
    if (!rows.length) return window.toast('No data available to export');
    const cols = [...new Set(rows.flatMap(x => Object.keys(x)))];
    const csv = [cols.join(','), ...rows.map(x => cols.map(c => JSON.stringify(x[c] ?? '')).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `himalyan-hydrogreens-${appMode}-all-` + today() + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  };

  window.downloadCSV = function(tableKey) {
    const rows = window.db[tableKey] || [];
    if (!rows.length) return window.toast('No records in ' + tableKey);
    const cols = [...new Set(rows.flatMap(x => Object.keys(x)))];
    const csv = [cols.join(','), ...rows.map(x => cols.map(c => JSON.stringify(x[c] ?? '')).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `himalyan-hydrogreens-${appMode}-` + tableKey + '-' + today() + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  };

  window.ownerBackupAndPurgeAll = async function() {
    if (window.role !== 'owner') return window.toast('Owner only access');
    window.exportBackup();

    const enteredPin = prompt(`(${appMode.toUpperCase()} MODE) Purana data delete karne ke liye Owner PIN darj karein:`);
    if (enteredPin === null) return;
    if (String(enteredPin).trim() !== String(window.db.ownerPin || '2580')) {
      return alert('Galat PIN! Data delete nahi kiya gaya.');
    }

    const conf = confirm(`DHYAN DEIN: Kya aap ${appMode.toUpperCase()} database ki saari purani entries permanently delete karna chahte hain?\n\nBackup JSON file aapke device par download ho chuki hai.`);
    if (!conf) return;

    const currentPin = window.db.ownerPin || '2580';
    const currentSites = window.db.sites || [...DEFAULT_SITES];
    const currentCrops = window.db.customCrops || [...DEFAULT_CROPS];
    const currentVars = window.db.customVars || JSON.parse(JSON.stringify(DEFAULT_VARS));
    const currentConfigs = window.db.cropConfigs || Object.assign({}, DEFAULT_CROP_FORMULAS);

    window.db = makeEmptyDB();
    window.db.ownerPin = currentPin;
    window.db.sites = currentSites;
    window.db.customCrops = currentCrops;
    window.db.customVars = currentVars;
    window.db.cropConfigs = currentConfigs;
    persist();

    if (appMode === 'live' && window.cloudReady && window.cloudFs && window.cloudUser) {
      try {
        const farmId = localStorage.getItem('HHG_FIREBASE_FARM_V20') || 'himalyan-hydrogreens';
        const base = window.cloudFs.collection('farms').doc(farmId).collection('tables');
        for (const t of TABLES) {
          const snap = await base.doc(t).collection('records').get();
          const batch = window.cloudFs.batch();
          snap.docs.forEach(doc => batch.delete(doc.ref));
          await batch.commit();
        }
      } catch (e) {}
    }

    alert('✓ Saari purani entries delete ho gayi hain! Naye season ke liye database fresh ho chuka hai.');
    window.render();
  };

  /* 11. MASTER RENDER FUNCTION */
  function populateBatchSelectors() {
    const fBatches = (window.db.fieldTransplants || []).slice().reverse();
    const hBatches = (window.db.hydroTransplants || []).slice().reverse();

    const faSel = document.getElementById('faBatch');
    if (faSel) {
      const cur = faSel.value;
      faSel.innerHTML = '<option value="">-- General / All Field Crops --</option>' +
        fBatches.map(b => `<option value="${b.id}">${esc(b.site)} • ${esc(b.field)} • ${esc(b.crop)} (${esc(b.variety)}) [${b.date}]</option>`).join('');
      if (cur) faSel.value = cur;
    }

    const fhSel = document.getElementById('fHBatch');
    if (fhSel) {
      const cur = fhSel.value;
      fhSel.innerHTML = '<option value="">-- Select Standing Crop Batch (Optional) --</option>' +
        fBatches.map(b => `<option value="${b.id}">${esc(b.site)} • ${esc(b.field)} • ${esc(b.crop)} (${esc(b.variety)}) [${b.date}]</option>`).join('');
      if (cur) fhSel.value = cur;
    }

    const haSel = document.getElementById('haBatch');
    if (haSel) {
      const cur = haSel.value;
      haSel.innerHTML = '<option value="">-- General / All Tunnels --</option>' +
        hBatches.map(b => `<option value="${b.id}">${esc(b.site)} • ${esc(b.tunnel)} • ${esc(b.crop)} (${esc(b.variety)}) [${b.date}]</option>`).join('');
      if (cur) haSel.value = cur;
    }

    const hhSel = document.getElementById('hHBatch');
    if (hhSel) {
      const cur = hhSel.value;
      hhSel.innerHTML = '<option value="">-- Select Hydro Crop Batch (Optional) --</option>' +
        hBatches.map(b => `<option value="${b.id}">${esc(b.site)} • ${esc(b.tunnel)} • ${esc(b.crop)} (${esc(b.variety)}) [${b.date}]</option>`).join('');
      if (cur) hhSel.value = cur;
    }

    const calSel = document.getElementById('calBatchSelect');
    if (calSel) {
      const cur = calSel.value;
      const allBatches = [
        ...fBatches.map(b => ({ ...b, _env: 'Open Field', _loc: b.field || 'Field' })),
        ...hBatches.map(b => ({ ...b, _env: 'Hydroponic', _loc: b.tunnel || 'Tunnel' }))
      ].sort((a, b) => b.date.localeCompare(a.date));

      calSel.innerHTML = allBatches.length
        ? allBatches.map(b => `<option value="${b.id}">[${b._env}] ${esc(b.crop)} (${esc(b.variety)}) — ${esc(b.site)} (${esc(b._loc)}) | ${b.date}</option>`).join('')
        : '<option value="">No crops sown/transplanted yet</option>';
      if (cur && allBatches.some(x => String(x.id) === String(cur))) calSel.value = cur;
    }
  }

  window.render = function() {
    if (!window.role) return;
    const isOwner = window.role === 'owner';
    document.querySelectorAll('.owner-only').forEach(el => {
      el.style.display = isOwner ? '' : 'none';
    });

    updateModeUI();
    window.refreshSiteDropdowns();
    window.refreshCropDropdowns();
    populateBatchSelectors();
    if (currentPanel === 'calendar') window.renderCropCalendar();

    const crops = getCropsList();
    const varsMap = getVarsMap();

    // Dashboard KPIs
    const stock = crops.reduce((a, c) => (varsMap[c] || []).reduce((s, vv) => s + nurseryStock(vv, false), a), 0);
    const availTransplants = [...(window.db.fieldTransplants || []), ...(window.db.hydroTransplants || [])].filter(x => x.method !== 'direct');
    const avail = availTransplants.reduce((a, x) => a + (Number(x.plants) || 0), 0) -
                  [...(window.db.fieldHarvests || []), ...(window.db.hydroHarvests || [])].reduce((a, x) => a + (Number(x.plants) || 0), 0);
    const directBatches = [...(window.db.fieldTransplants || []), ...(window.db.hydroTransplants || [])].filter(x => x.method === 'direct');
    const now = new Date(today());
    let matureCount = 0;
    availTransplants.forEach(x => {
      if (Math.floor((now - new Date(x.date)) / 86400000) >= 40) matureCount += Number(x.plants) || 0;
    });

    if (document.getElementById('dAvail')) document.getElementById('dAvail').textContent = Math.max(0, avail);
    if (document.getElementById('dDirectCount')) document.getElementById('dDirectCount').textContent = directBatches.length + ' Batches';
    if (document.getElementById('dMature')) document.getElementById('dMature').textContent = matureCount;
    if (document.getElementById('dExpected')) document.getElementById('dExpected').textContent = (matureCount * 0.15).toFixed(1) + ' kg';
    if (document.getElementById('dNursery')) document.getElementById('dNursery').textContent = stock;
    if (document.getElementById('dHarvest')) {
      const mHarv = [...(window.db.fieldHarvests || []), ...(window.db.hydroHarvests || [])]
        .filter(x => (x.date || '').startsWith(month()))
        .reduce((a, x) => a + (Number(x.kg) || 0), 0);
      document.getElementById('dHarvest').textContent = mHarv.toFixed(1) + ' kg';
    }

    // Disease Alert Box on Dashboard
    const activeAlerts = (window.db.disease || []).filter(x => x.status === 'Open' || x.status === 'Action Required').slice(-5).reverse();
    const alertBox = document.getElementById('diseaseAlert');
    if (alertBox) {
      alertBox.innerHTML = activeAlerts.length
        ? activeAlerts.map(x => `
          <div class="${x.status === 'Action Required' ? 'alert-action' : 'alert-open'}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start">
              <div>
                <span class="badge ${x.status === 'Action Required' ? 'badge-action' : ''}">${x.status === 'Action Required' ? '⚡ Action Ordered' : '⚠️ Owner Review Pending'}</span><br>
                <b>🩺 ${esc(x.crop)}</b>: ${esc(x.symptom)}
              </div>
              ${x.photo ? `<img src="${x.photo}" style="width:52px;height:52px;object-fit:cover;border-radius:8px">` : ''}
            </div>
            <p class="muted" style="margin:4px 0">📍 <b>${esc(x.site)}</b> | By: ${esc(x.supervisor)} | ${x.date}</p>
            ${x.prevention ? `<div style="padding:6px;background:#fff;border-radius:6px;margin-top:4px;font-size:12px"><b>Owner Order:</b> ${esc(x.prevention)}</div>` : ''}
            <div class="actions">
              ${isOwner ? `<button type="button" class="primary" style="padding:6px 10px;font-size:11px" onclick="addPrevention('${x.id}')">⚡ Send Spray Order</button>` :
                (x.status === 'Action Required' ? `<button type="button" class="primary" style="background:#0d9488;padding:6px 10px;font-size:11px" onclick="resolveDiseaseBySupervisor('${x.id}')">✅ Mark Done</button>` : '')}
            </div>
          </div>`).join('')
        : `<div class="card" style="border-left:5px solid #10b981;margin-bottom:0"><b>🩺 Disease Status:</b> <span style="color:#047857;font-weight:700">✅ All sites healthy. No active alerts.</span></div>`;
    }

    // Today's Manpower Site Wise
    const mp = {};
    (window.db.labour || []).filter(x => x.date === today()).forEach(x => mp[x.site || 'Site 1'] = (mp[x.site || 'Site 1'] || 0) + 1);
    const mpEl = document.getElementById('dManpower');
    if (mpEl) mpEl.innerHTML = Object.entries(mp).map(([k, z]) => `<b>📍 ${esc(k)}</b>: ${z} present`).join('<br>') || '<span class="muted">No attendance logged today</span>';

    // Today's Nursery Activities & Seedlings Site Wise
    const nurSite = {};
    (window.db.nursery || []).filter(x => x.date === today()).forEach(x => {
      const s = x.site || 'Site 1';
      if (!nurSite[s]) nurSite[s] = [];
      nurSite[s].push(`🌱 Seedling: ${esc(x.crop)} (${esc(x.variety)}) — ${x.qty}`);
    });
    (window.db.nurseryActivities || []).filter(x => x.date === today()).forEach(x => {
      const s = x.site || 'Site 1';
      if (!nurSite[s]) nurSite[s] = [];
      nurSite[s].push(`⚡ ${esc(x.activity)}: ${esc(x.details || '')}`);
    });
    const dNurEl = document.getElementById('dNurAct');
    if (dNurEl) dNurEl.innerHTML = Object.entries(nurSite).map(([s, list]) => `<div style="margin-bottom:6px"><b>📍 ${esc(s)}</b><br>${list.join('<br>')}</div>`).join('') || '<span class="muted">No nursery activities today</span>';

    // Today's Open Field Activities Site Wise (Including Rain)
    const fSite = {};
    (window.db.fieldTransplants || []).filter(x => x.date === today()).forEach(x => {
      const s = x.site || 'Site 1';
      if (!fSite[s]) fSite[s] = [];
      fSite[s].push(`🌱 ${x.method === 'direct' ? 'Direct Sown' : 'Transplant'}: <b>${esc(x.crop)}</b> (${esc(x.field)}) — ${x.plants}`);
    });
    (window.db.fieldActivities || []).filter(x => x.date === today()).forEach(x => {
      const s = x.site || 'Site 1';
      if (!fSite[s]) fSite[s] = [];
      fSite[s].push(`⚡ <b>${esc(x.field || 'Field')}${x.linkedCrop ? ` [${esc(x.linkedCrop)}]` : ''}:</b> ${esc(x.type)} — ${esc(x.note || '')}`);
    });
    (window.db.rainEvents || []).filter(r => r.date === today()).forEach(r => {
      const s = r.site === 'ALL' ? 'All Sites' : r.site;
      if (!fSite[s]) fSite[s] = [];
      fSite[s].push(`🌧️ <b>Natural Rain:</b> ${esc(r.intensity)} ${r.notes ? `(${esc(r.notes)})` : ''}`);
    });
    const dFieldEl = document.getElementById('dFieldAct');
    if (dFieldEl) dFieldEl.innerHTML = Object.entries(fSite).map(([s, list]) => `<div style="margin-bottom:6px"><b>📍 ${esc(s)}</b><br>${list.join('<br>')}</div>`).join('') || '<span class="muted">No open field activities today</span>';

    // Today's Hydroponic Activities Site Wise
    const hSite = {};
    (window.db.hydroTransplants || []).filter(x => x.date === today()).forEach(x => {
      const s = x.site || 'Site 1';
      if (!hSite[s]) hSite[s] = [];
      hSite[s].push(`💧 Transplant: <b>${esc(x.crop)}</b> (${esc(x.tunnel)}) — ${x.plants}`);
    });
    (window.db.hydroActivities || []).filter(x => x.date === today()).forEach(x => {
      const s = x.site || 'Site 1';
      if (!hSite[s]) hSite[s] = [];
      hSite[s].push(`⚡ <b>${esc(x.section || 'Tunnel')}${x.linkedCrop ? ` [${esc(x.linkedCrop)}]` : ''}:</b> ${esc(x.type)} — ${esc(x.note || '')}`);
    });
    const dHydroEl = document.getElementById('dHydroAct');
    if (dHydroEl) dHydroEl.innerHTML = Object.entries(hSite).map(([s, list]) => `<div style="margin-bottom:6px"><b>📍 ${esc(s)}</b><br>${list.join('<br>')}</div>`).join('') || '<span class="muted">No hydroponic activities today</span>';

    // Expected Harvest Breakdown Table
    const allCropsList = [...(window.db.fieldTransplants || []), ...(window.db.hydroTransplants || [])].filter(t => t.plants > 0);
    let expHtml = '<div class="table-container"><table class="table"><tr><th>Site</th><th>Crop & Variety</th><th>Sown</th><th>Est. Harvest</th><th>Total Yield</th></tr>';
    if (!allCropsList.length) expHtml += '<tr><td colspan="5" class="muted">No active standing crops</td></tr>';
    else {
      allCropsList.slice(-12).reverse().forEach(r => {
        const calc = calculateCropHarvest(r.crop || '', r.plants || 0, r.unitMode || 'weight_kg');
        const hDate = new Date(new Date(r.date).getTime() + calc.maturityDays * 86400000).toISOString().slice(0, 10);
        expHtml += `<tr onclick="openCropCalendarForBatch('${r.id}')" style="cursor:pointer"><td><b>${esc(r.site)}</b></td><td><b>${esc(r.crop)}</b><br><span class="muted">${esc(r.variety)}</span></td><td>${r.date}</td><td><b>${hDate}</b></td><td><b style="color:#134e35">${calc.estKg.toFixed(1)} kg</b></td></tr>`;
      });
    }
    expHtml += '</table></div>';
    if (document.getElementById('dBreakdown')) document.getElementById('dBreakdown').innerHTML = expHtml;

    // Gallery 7-Day Preview
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 7);
    const recentImgs = (window.db.gallery || []).filter(x => new Date(x.date) >= cutoff).slice(-8).reverse();
    if (document.getElementById('dGalleryPreview')) {
      document.getElementById('dGalleryPreview').innerHTML = recentImgs.length
        ? `<div class="gallery-grid">${recentImgs.map(x => `<img src="${x.image}" class="gallery-thumb" onclick="go('gallery')">`).join('')}</div>`
        : '<span class="muted">No photos uploaded in the last 7 days</span>';
    }

    // Custom Formula Rules List (Owner inside Settings)
    const fRulesEl = document.getElementById('formulaRulesList');
    if (fRulesEl) {
      const cfgs = window.db.cropConfigs || DEFAULT_CROP_FORMULAS;
      fRulesEl.innerHTML = Object.entries(cfgs).map(([cName, cData]) => `
        <div class="item" style="display:flex;justify-content:space-between;align-items:center">
          <div><b>${esc(cName)}</b><br><span class="muted">Maturity: ${cData.days}d | Window: ${cData.window}d</span></div>
          <div><b style="color:#134e35">${cData.yieldVal}</b> (${esc(cData.basis)})</div>
        </div>
      `).join('');
    }

    // Nursery Seedlings, Pending Mortality & Available Stock
    const sListEl = document.getElementById('seedList');
    if (sListEl) {
      const seeds = (window.db.nursery || []).slice().reverse();
      sListEl.innerHTML = seeds.length
        ? '<div class="table-container"><table class="table"><tr><th>Date</th><th>Site</th><th>Crop / Variety</th><th>Sown</th><th>Status</th></tr>' +
          seeds.map(x => {
            const m = (window.db.nurseryMortality || []).find(y => String(y.seedlingId) === String(x.id));
            return `<tr><td>${x.date}</td><td>${esc(x.site)}</td><td><b>${esc(x.crop)}</b> (${esc(x.variety)})</td><td>${x.qty}</td><td>${m ? `🔒 Healthy: ${m.healthy}` : '⏳ Pending'}</td></tr>`;
          }).join('') + '</table></div>'
        : '<span class="muted">No seedlings logged yet</span>';
    }

    const mBatchEl = document.getElementById('mortBatches');
    if (mBatchEl) {
      const pending = (window.db.nursery || []).filter(x => !(window.db.nurseryMortality || []).some(y => String(y.seedlingId) === String(x.id))).reverse();
      mBatchEl.innerHTML = pending.length
        ? pending.map(x => `<div class="item" style="display:flex;justify-content:space-between;align-items:center"><div><b>${esc(x.variety)}</b> (${x.qty})<br><span class="muted">${x.date} • ${esc(x.site)}</span></div><button type="button" class="primary" onclick="openMortalityForm('${x.id}')">Update Mortality</button></div>`).join('')
        : '<div class="notice">✅ All batches updated!</div>';
    }

    const nStockEl = document.getElementById('nurStockTable');
    if (nStockEl) {
      let rows = '';
      crops.flatMap(c => varsMap[c] || []).forEach(vr => {
        const av = nurseryStock(vr, false);
        if (av > 0) rows += `<tr><td><b>${esc(vr)}</b></td><td>${av}</td><td><span class="badge">Available</span></td></tr>`;
      });
      nStockEl.innerHTML = rows ? `<div class="table-container"><table class="table"><tr><th>Variety</th><th>Available Plants</th><th>Status</th></tr>${rows}</table></div>` : '<span class="muted">No healthy nursery stock</span>';
    }

    const nurActEl = document.getElementById('nurActList');
    if (nurActEl) nurActEl.innerHTML = (window.db.nurseryActivities || []).slice().reverse().map(x => `<div class="item"><b>${esc(x.activity)}</b> • ${esc(x.site)}<br>${x.date} • ${esc(x.details)}</div>`).join('') || '<span class="muted">No activities</span>';

    // Open Field Records List
    const fListEl = document.getElementById('fieldList');
    if (fListEl) {
      const fl = [
        ...(window.db.rainEvents || []).slice().reverse().map(r => `<div class="item" style="border-left:4px solid #0284c7;background:#f0f9ff"><b>🌧️ Rain (${esc(r.site)})</b> • ${r.date}<br>${esc(r.intensity)}</div>`),
        ...(window.db.fieldTransplants || []).slice().reverse().map(x => `<div class="item" onclick="openCropCalendarForBatch('${x.id}')" style="cursor:pointer"><b>🌱 ${esc(x.crop)} (${esc(x.variety)})</b> • ${esc(x.site)} (${esc(x.field)})<br>${x.date} • Qty: <b>${x.plants}</b> <span class="badge" style="float:right">📅 Calendar</span></div>`),
        ...(window.db.fieldHarvests || []).slice().reverse().map(x => `<div class="item"><b>⚖️ Harvest</b> • ${esc(x.site)} (${esc(x.field)}) • ${esc(x.variety)}<br>${x.date} • ${x.plants} units • <b>${x.kg || 0} kg</b></div>`),
        ...(window.db.fieldActivities || []).slice().reverse().map(x => `<div class="item"><b>⚡ ${esc(x.type)}</b> • ${esc(x.site)} (${esc(x.field)})<br>${x.date} • ${esc(x.note)}</div>`)
      ];
      fListEl.innerHTML = fl.join('') || '<span class="muted">No records yet</span>';
    }

    // Hydroponic Tables & List
    const htEl = document.getElementById('hydroTransplantTable');
    if (htEl) {
      const hTrans = (window.db.hydroTransplants || []).slice().reverse();
      htEl.innerHTML = hTrans.length
        ? '<div class="table-container"><table class="table"><tr><th>Site</th><th>Tunnel</th><th>Crop</th><th>Date</th><th>Qty</th></tr>' +
          hTrans.map(t => `<tr onclick="openCropCalendarForBatch('${t.id}')" style="cursor:pointer"><td>${esc(t.site)}</td><td><b>${esc(t.tunnel)}</b></td><td>${esc(t.variety)}</td><td>${t.date}</td><td>${t.plants}</td></tr>`).join('') + '</table></div>'
        : '<span class="muted">No hydroponic transplants yet</span>';
    }
    const hhEl = document.getElementById('hydroHarvestTable');
    if (hhEl) {
      const hHarvs = (window.db.hydroHarvests || []).filter(h => (h.date || '').startsWith(month())).reverse();
      hhEl.innerHTML = hHarvs.length
        ? '<div class="table-container"><table class="table"><tr><th>Date</th><th>Site</th><th>Tunnel</th><th>Variety</th><th>Kg</th></tr>' +
          hHarvs.map(h => `<tr><td>${h.date}</td><td>${esc(h.site)}</td><td><b>${esc(h.tunnel)}</b></td><td>${esc(h.variety)}</td><td><b>${h.kg || 0} kg</b></td></tr>`).join('') + '</table></div>'
        : '<span class="muted">No harvest records this month</span>';
    }
    const hListEl = document.getElementById('hydroList');
    if (hListEl) hListEl.innerHTML = (window.db.hydroActivities || []).slice().reverse().map(x => `<div class="item"><b>⚡ ${esc(x.type)}</b> • ${esc(x.site)} (${esc(x.section)})<br>${x.date} • ${esc(x.note)}</div>`).join('') || '<span class="muted">No hydro activities</span>';

    // Labour Attendance, Payments & Summary Ledger
    const lListEl = document.getElementById('labourList');
    if (lListEl) lListEl.innerHTML = (window.db.labour || []).slice().reverse().map(x => `<div class="item"><b>${esc(x.name)}</b> • ${esc(x.site)} • ${x.date}<br>${x.type === 'salaried' ? 'Monthly ₹' + x.monthlyWage : 'Daily ₹' + x.wage} • Adv ₹${x.advance || 0}</div>`).join('') || '<span class="muted">No attendance</span>';

    const lPayEl = document.getElementById('labourPayList');
    if (lPayEl) lPayEl.innerHTML = (window.db.labourPayments || []).slice().reverse().map(x => `<div class="item"><b>${esc(x.name)}</b> • ₹${x.amount} (${esc(x.type)})<br>${x.date}</div>`).join('') || '<span class="muted">No payments</span>';

    const lSummEl = document.getElementById('labourSummary');
    if (lSummEl) {
      const lm = {};
      (window.db.labour || []).forEach(x => {
        const k = (x.name || '').toLowerCase();
        if (!lm[k]) lm[k] = { name: x.name, days: 0, paidAdv: 0, paymentsTotal: 0, type: x.type, wage: x.wage, monthly: x.monthlyWage || 0 };
        lm[k].days++;
        lm[k].paidAdv += Number(x.advance) || 0;
        lm[k].wage = x.wage;
        lm[k].monthly = x.monthlyWage || lm[k].monthly;
      });
      (window.db.labourPayments || []).forEach(p => {
        const k = (p.name || '').toLowerCase();
        if (!lm[k]) lm[k] = { name: p.name, days: 0, paidAdv: 0, paymentsTotal: 0, type: 'daily', wage: 0, monthly: 0 };
        lm[k].paymentsTotal += Number(p.amount) || 0;
      });
      lSummEl.innerHTML = '<div class="table-container"><table class="table"><tr><th>Labour</th><th>Days</th><th>Payable</th><th>Paid/Adv</th><th>Balance</th></tr>' +
        Object.values(lm).map(x => {
          const payable = x.type === 'salaried' ? x.monthly : x.days * x.wage;
          const ded = x.paidAdv + x.paymentsTotal;
          return `<tr><td>${esc(x.name)}</td><td>${x.days}</td><td>₹${payable.toFixed(0)}</td><td>₹${ded.toFixed(0)}</td><td><b>₹${(payable - ded).toFixed(0)}</b></td></tr>`;
        }).join('') + '</table></div>';
    }

    // Stock Summary & List
    const sSummEl = document.getElementById('stockSummary');
    if (sSummEl) {
      const sm = {};
      (window.db.stock || []).forEach(x => {
        if (!sm[x.item]) sm[x.item] = { unit: x.unit, bal: 0, val: 0 };
        if (x.type === 'IN') { sm[x.item].bal += x.qty; sm[x.item].val += x.qty * x.rate; }
        else { sm[x.item].bal -= x.qty; sm[x.item].val -= x.qty * x.rate; }
      });
      sSummEl.innerHTML = '<div class="table-container"><table class="table"><tr><th>Item</th><th>Balance</th><th>Asset Value</th></tr>' +
        Object.entries(sm).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${x.bal.toFixed(2)} ${esc(x.unit)}</td><td>₹${Math.max(0, x.val).toFixed(2)}</td></tr>`).join('') + '</table></div>';
    }
    const sListEl2 = document.getElementById('stockList');
    if (sListEl2) sListEl2.innerHTML = (window.db.stock || []).slice().reverse().map(x => `<div class="item"><b>${esc(x.item)}</b> • ${x.type} ${x.qty} ${esc(x.unit)}<br>${x.date}</div>`).join('') || '<span class="muted">No stock</span>';

    // Harvest Report & Finance Summary (Owner)
    const gRowEl = document.getElementById('grossRows');
    if (gRowEl) {
      const selDate = v('hrDate') || today();
      gRowEl.innerHTML = crops.flatMap(c => varsMap[c] || []).map(vr => {
        const g = getGrossHarvest(selDate, vr);
        return g ? `<div class="item"><b>${esc(vr)}</b> • Gross ${g.toFixed(2)} kg</div>` : '';
      }).join('') || '<span class="muted">No supervisor harvest for selected date</span>';
    }
    const hRepEl = document.getElementById('harvestList');
    if (hRepEl) hRepEl.innerHTML = (window.db.harvestReports || []).slice().reverse().map(x => `<div class="item"><b>${x.date} • ${esc(x.variety)}</b><br>Gross ${x.gross} kg • Net ${x.net} kg • ₹${x.value} • ${x.status}</div>`).join('') || '<span class="muted">No owner harvest reports</span>';

    const rSummEl = document.getElementById('runningSummary');
    const plSummEl = document.getElementById('plSummary');
    if (rSummEl && plSummEl) {
      const m = month(), rows = [];
      (window.db.stock || []).filter(x => x.type === 'OUT' && x.running && (x.date || '').startsWith(m)).forEach(x => rows.push({ date: x.date, head: x.category, item: x.item, amount: x.qty * x.rate }));
      (window.db.finance || []).filter(x => x.type === 'Expense' && (x.date || '').startsWith(m)).forEach(x => rows.push({ date: x.date, head: x.category, item: x.note, amount: x.amount }));
      (window.db.labour || []).filter(x => (x.date || '').startsWith(m) && x.type === 'daily').forEach(x => rows.push({ date: x.date, head: 'Labour', item: x.name, amount: x.wage }));
      const totalRun = rows.reduce((a, x) => a + (Number(x.amount) || 0), 0);
      const sales = (window.db.harvestReports || []).filter(x => (x.date || '').startsWith(m)).reduce((a, x) => a + (Number(x.value) || 0), 0);
      rSummEl.innerHTML = `<b>Monthly Running Expenses: ₹${totalRun.toFixed(2)}</b>`;
      plSummEl.innerHTML = `<b>Sales: ₹${sales.toFixed(2)}</b> | Expenses: ₹${totalRun.toFixed(2)}<br><strong>Net P&L: ₹${(sales - totalRun).toFixed(2)}</strong>`;
    }
    const fListEl2 = document.getElementById('financeList');
    if (fListEl2) fListEl2.innerHTML = (window.db.finance || []).slice().reverse().map(x => `<div class="item"><b>${esc(x.type)} • ${esc(x.category)}</b> • ₹${x.amount}<br>${x.date} • ${esc(x.note)}</div>`).join('') || '<span class="muted">No finance entries</span>';

    // Water, Disease & Gallery Lists
    const wListEl = document.getElementById('waterList');
    if (wListEl) wListEl.innerHTML = (window.db.water || []).slice().reverse().map(x => `<div class="item"><b>${esc(x.site)}</b> • ${x.litres} L<br>${x.date} • ${esc(x.note)}</div>`).join('') || '<span class="muted">No water entries</span>';

    const dListEl = document.getElementById('diseaseList');
    if (dListEl) dListEl.innerHTML = (window.db.disease || []).slice().reverse().map(x => `
      <div class="item">
        ${x.photo ? `<img src="${x.photo}" style="max-width:140px;border-radius:10px;margin-bottom:6px"><br>` : ''}
        <b>${esc(x.crop)} • ${esc(x.symptom)}</b><br>
        <span class="muted">📍 ${esc(x.site)} | By: ${esc(x.supervisor)} | ${x.date} | Status: <b>${x.status}</b></span><br>
        ${esc(x.observation || '')}
        ${x.prevention ? `<div style="margin-top:6px;padding:7px;background:#fef3c7;border-radius:7px;color:#92400e"><b>Owner Order:</b> ${esc(x.prevention)}</div>` : ''}
        <div class="actions">
          ${isOwner ? `<button type="button" onclick="addPrevention('${x.id}')">⚡ Send Instructions</button>` : ''}
          ${(!isOwner && x.status === 'Action Required') ? `<button type="button" class="primary" onclick="resolveDiseaseBySupervisor('${x.id}')">✅ Mark Completed</button>` : ''}
        </div>
      </div>`).join('') || '<span class="muted">No disease cases</span>';

    const gallListEl = document.getElementById('galleryList');
    if (gallListEl) gallListEl.innerHTML = (window.db.gallery || []).slice().reverse().map(x => `<div class="item"><b>${esc(x.crop)}</b> • ${x.date}<br><img src="${x.image}" style="max-width:100%;border-radius:10px;margin-top:5px"><br>${esc(x.note || '')}</div>`).join('') || '<span class="muted">No photos</span>';
  };

  /* 12. INITIALIZATION */
  async function bootApp() {
    upgradeLayout();
    const vaultData = await loadFromVault(activeStorageKey());
    if (vaultData) {
      try {
        window.db = Object.assign(makeEmptyDB(), JSON.parse(vaultData));
        if (!Array.isArray(window.db.sites) || !window.db.sites.length) window.db.sites = [...DEFAULT_SITES];
        ensureCropCatalog(window.db);
      } catch (e) {}
    }

    ['hTTunnel', 'hHTunnel'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = TUNNELS.map(t => `<option>${t}</option>`).join('');
    });
    ['faFert1', 'faFert2', 'faFert3'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '<option value="">None</option>' + FERT_LIST.map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('');
    });

    document.querySelectorAll('input[type=date]').forEach(inp => {
      if (!inp.value) inp.value = today();
    });

    updateModeUI();
    window.refreshSiteDropdowns();
    window.refreshCropDropdowns();
    window.loadCropConfigToForm();

    if (window.role) {
      const rb = document.getElementById('roleBadge');
      if (rb) rb.textContent = 'Role: ' + window.role;
      window.go('dashboard');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootApp);
  } else {
    bootApp();
  }
})();
