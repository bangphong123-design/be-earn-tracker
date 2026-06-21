/* ═══════════════════════════════════════════════════════════
   Be-Earn Tracker — Main Application Logic
   ═══════════════════════════════════════════════════════════ */

// ─── App State ───────────────────────────────────────────────────────────────
const state = {
  totalPoints: 0,
  totalTrips:  0,
  lastAction:  null,   // { serviceId, points }
  customBonuses: [],   // [{ id, label, tripThreshold, bonusAmount }]
  activeTab:   'tracker',
  policyImages: [],    // [{ id, title, dateAdded, url }] (url = object URL)
  ctxTarget:   null,   // for long-press context menu
};

// ─── Formatting helpers ───────────────────────────────────────────────────────
function fmtVND(n) {
  return n.toLocaleString('vi-VN') + ' đ';
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('vi-VN');
}

// ─── Tab Switching ────────────────────────────────────────────────────────────
function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.tab-content').forEach(el => {
    el.classList.toggle('active', el.id === 'tab-' + tabId);
  });
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });
  if (tabId === 'policy') renderPolicyTab();
  if (tabId === 'bonus')  renderBonusTab();
}

// ═══════════════════════════════════════════════════════════
// TAB 1 — TRACKER
// ═══════════════════════════════════════════════════════════

function renderTracker() {
  // Points & trips
  document.getElementById('totalPoints').textContent = state.totalPoints;
  document.getElementById('totalTrips').textContent  = state.totalTrips;

  const pointsCard = document.getElementById('pointsCard');
  const tripsCard  = document.getElementById('tripsCard');
  pointsCard.classList.toggle('has-value', state.totalPoints > 0);

  // Undo button
  const undoBtn = document.getElementById('undoBtn');
  undoBtn.classList.toggle('visible', state.lastAction !== null);

  // Progress bar
  const frac = getProgressFraction(state.totalPoints);
  document.getElementById('progressFill').style.width = (frac * 100) + '%';

  // Milestone labels
  document.querySelectorAll('.milestone-label').forEach(el => {
    el.classList.toggle('reached', state.totalPoints >= parseInt(el.dataset.pts, 10));
  });

  // Milestone hint
  const hintEl   = document.getElementById('milestoneHint');
  const nextMs   = getNextMilestone(state.totalPoints);
  const ptsNeeded = getPointsToNextMilestone(state.totalPoints);
  if (nextMs) {
    hintEl.innerHTML = `<span class="hint-icon">⬆️</span>
      Cần thêm <span class="hint-pts">${ptsNeeded} điểm</span>
      để đạt Mốc ${nextMs.id} (${nextMs.pts} điểm)`;
  } else {
    hintEl.innerHTML = `<span class="hint-icon">🏆</span>
      <span class="hint-pts">Xuất sắc! Đã đạt tất cả mốc thưởng hôm nay!</span>`;
  }

  // Milestone reward rows
  const weekend = isWeekend();
  document.querySelectorAll('.milestone-row').forEach(row => {
    const pts     = parseInt(row.dataset.pts, 10);
    const reached = state.totalPoints >= pts;
    row.classList.toggle('reached', reached);
    row.querySelector('.milestone-check').textContent = reached ? '✅' : '○';
    row.querySelector('.milestone-name').textContent  =
      `Mốc ${row.dataset.id}: ${pts} điểm`;
    const ms = MILESTONES.find(m => m.pts === pts);
    row.querySelector('.milestone-bonus').textContent =
      fmtVND(weekend ? ms.weekend : ms.weekday);
    row.querySelector('.milestone-day').textContent =
      weekend ? 'Cuối tuần' : 'Ngày thường';
  });

  // Service buttons — refresh points badges
  updateServiceButtons();
}

function updateServiceButtons() {
  SERVICES.forEach(svc => {
    const btn      = document.getElementById('svc-' + svc.id);
    if (!btn) return;
    const pts      = getCurrentPoints(svc.id);
    const isLast   = state.lastAction?.serviceId === svc.id;

    btn.querySelector('.pts-num').textContent  = '+' + pts;
    btn.querySelector('.service-slot').textContent = getActiveSlotLabel(svc.id);
    btn.classList.toggle('last-action', isLast);

    const undoInline = btn.querySelector('.undo-inline');
    undoInline.classList.toggle('visible', isLast);
  });
}

// ─── Build static service buttons ────────────────────────────────────────────
function buildServiceButtons() {
  const container = document.getElementById('serviceList');
  container.innerHTML = '';

  SERVICES.forEach(svc => {
    const pts  = getCurrentPoints(svc.id);
    const slot = getActiveSlotLabel(svc.id);

    const btn = document.createElement('div');
    btn.className  = 'service-btn';
    btn.id         = 'svc-' + svc.id;
    btn.style.setProperty('--btn-color', svc.color);
    btn.style.setProperty('--btn-bg', svc.color + '20');

    btn.innerHTML = `
      <div class="service-icon-wrap">${svc.icon}</div>
      <div class="service-info">
        <div class="service-name">${svc.name}</div>
        <div class="service-slot">${slot}</div>
      </div>
      <div class="service-right">
        <button class="undo-inline" title="Hoàn tác">↩️</button>
        <div class="pts-badge">
          <div class="pts-num">+${pts}</div>
          <div class="pts-unit">điểm</div>
        </div>
        <button class="tap-btn" aria-label="Ghi cuốc">＋</button>
      </div>
    `;

    // Tap (+) button
    btn.querySelector('.tap-btn').addEventListener('click', e => {
      e.stopPropagation();
      addTrip(svc.id);
    });

    // Undo button
    btn.querySelector('.undo-inline').addEventListener('click', e => {
      e.stopPropagation();
      undoLastTrip();
    });

    container.appendChild(btn);
  });
}

// ─── One-tap add ─────────────────────────────────────────────────────────────
function addTrip(serviceId) {
  const pts = getCurrentPoints(serviceId);
  if (pts <= 0) return;

  state.totalPoints += pts;
  state.totalTrips  += 1;
  state.lastAction  = { serviceId, points: pts };

  saveTrackerState(state.totalPoints, state.totalTrips);

  // Pulse animation on the tap button
  const btn    = document.getElementById('svc-' + serviceId);
  const tapBtn = btn?.querySelector('.tap-btn');
  if (tapBtn) {
    tapBtn.classList.add('pulse');
    setTimeout(() => tapBtn.classList.remove('pulse'), 300);
  }

  renderTracker();
}

// ─── Undo ─────────────────────────────────────────────────────────────────────
function undoLastTrip() {
  if (!state.lastAction) return;
  state.totalPoints = Math.max(0, state.totalPoints - state.lastAction.points);
  state.totalTrips  = Math.max(0, state.totalTrips  - 1);
  state.lastAction  = null;
  saveTrackerState(state.totalPoints, state.totalTrips);
  renderTracker();
}

// ─── Reset ────────────────────────────────────────────────────────────────────
function resetDay() {
  state.totalPoints = 0;
  state.totalTrips  = 0;
  state.lastAction  = null;
  saveTrackerState(0, 0);
  stampResetToday();
  renderTracker();
}

// ─── Midnight auto-reset ──────────────────────────────────────────────────────
function startMidnightChecker() {
  setInterval(() => {
    if (checkMidnightReset()) {
      state.totalPoints = 0;
      state.totalTrips  = 0;
      state.lastAction  = null;
      renderTracker();
      renderBonusTab();
    }
  }, 30_000); // check every 30s
}

// ─── Live point preview refresh (every 60s) ───────────────────────────────────
function startMinuteTicker() {
  setInterval(updateServiceButtons, 60_000);
}

// ═══════════════════════════════════════════════════════════
// TAB 2 — POLICY BOARD
// ═══════════════════════════════════════════════════════════

async function renderPolicyTab() {
  const images  = await dbGetAllImages();
  state.policyImages = images;

  const grid      = document.getElementById('policyGrid');
  const emptyState = document.getElementById('policyEmpty');

  if (images.length === 0) {
    grid.style.display       = 'none';
    emptyState.style.display = 'flex';
    return;
  }

  emptyState.style.display = 'none';
  grid.style.display        = 'grid';
  grid.innerHTML            = '';

  images.forEach(img => {
    const url  = blobToURL(img.blob);
    const card = document.createElement('div');
    card.className = 'policy-card';
    card.dataset.id = img.id;
    card.innerHTML  = `
      <img class="policy-img" src="${url}" alt="${img.title}" loading="lazy">
      <div class="policy-card-info">
        <div class="policy-card-title">${img.title}</div>
        <div class="policy-card-date">${fmtDate(img.dateAdded)}</div>
      </div>
    `;
    card.addEventListener('click', () => openLightbox(img.id, img.title, url));
    card.addEventListener('contextmenu', e => { e.preventDefault(); showCtxMenu(e, img.id, 'policy'); });
    // Long-press on mobile
    setupLongPress(card, () => showCtxMenu(null, img.id, 'policy'));

    grid.appendChild(card);
  });
}

function openLightbox(id, title, url) {
  const lb = document.getElementById('lightbox');
  lb.querySelector('.lightbox-title').textContent = title;
  lb.querySelector('#lightboxImg').src = url;
  lb.dataset.currentId = id;
  lb.classList.add('open');
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
}

async function deletePolicyImage(id) {
  await dbDeleteImage(id);
  closeLightbox();
  renderPolicyTab();
}

async function handleImageFile(file) {
  if (!file || !file.type.startsWith('image/')) return;

  const title = prompt('Đặt tên ảnh:', 'Bảng thưởng ' + new Date().toLocaleDateString('vi-VN')) || 'Bảng thưởng Be';

  const record = {
    id:        crypto.randomUUID(),
    title,
    dateAdded: new Date().toISOString(),
    blob:      file,
  };

  await dbSaveImage(record);
  renderPolicyTab();
  switchTab('policy');
}

// ═══════════════════════════════════════════════════════════
// TAB 3 — CUSTOM BONUS
// ═══════════════════════════════════════════════════════════

function renderBonusTab() {
  const bonuses    = state.customBonuses;
  const trips      = state.totalTrips;
  const earned     = bonuses.filter(b => trips >= b.tripThreshold).reduce((s, b) => s + b.bonusAmount, 0);
  const achieved   = bonuses.filter(b => trips >= b.tripThreshold).length;

  const summaryEl  = document.getElementById('bonusSummary');
  summaryEl.querySelector('.bonus-summary-amount').textContent = fmtVND(earned);
  summaryEl.querySelector('.bonus-summary-sub').textContent    = `${achieved} / ${bonuses.length} mốc đạt được`;
  summaryEl.classList.toggle('has-earned', earned > 0);

  const listEl     = document.getElementById('bonusList');
  const emptyEl    = document.getElementById('bonusEmpty');

  if (bonuses.length === 0) {
    listEl.style.display  = 'none';
    emptyEl.style.display = 'flex';
    return;
  }

  emptyEl.style.display = 'none';
  listEl.style.display  = 'flex';
  listEl.innerHTML       = '';

  bonuses.forEach(b => {
    const ok = trips >= b.tripThreshold;
    const remaining = Math.max(0, b.tripThreshold - trips);
    const row = document.createElement('div');
    row.className   = 'bonus-row' + (ok ? ' achieved' : '');
    row.dataset.id  = b.id;
    row.innerHTML   = `
      <div class="bonus-status-icon">${ok ? '✅' : '⭕'}</div>
      <div class="bonus-info">
        <div class="bonus-label">${b.label}</div>
        <div class="bonus-threshold">Đủ ${b.tripThreshold} cuốc</div>
      </div>
      <div class="bonus-right">
        <div class="bonus-amount">${fmtVND(b.bonusAmount)}</div>
        <div class="bonus-status-text">${ok ? '✓ Đạt rồi!' : `Cần ${remaining} cuốc nữa`}</div>
      </div>
    `;
    row.addEventListener('contextmenu', e => { e.preventDefault(); showCtxMenu(e, b.id, 'bonus'); });
    setupLongPress(row, () => showCtxMenu(null, b.id, 'bonus'));
    listEl.appendChild(row);
  });
}

// ─── Add custom bonus ────────────────────────────────────────────────────────
function openAddBonusModal() {
  document.getElementById('addBonusModal').classList.add('open');
  document.getElementById('bonusTripInput').value   = '';
  document.getElementById('bonusAmountInput').value = '';
  document.getElementById('bonusLabelInput').value  = '';
  updateBonusPreview();
}

function updateBonusPreview() {
  const t   = parseInt(document.getElementById('bonusTripInput').value, 10);
  const a   = parseInt(document.getElementById('bonusAmountInput').value, 10);
  const pre = document.getElementById('bonusPreview');
  const savBtn = document.getElementById('saveBonusBtn');

  if (t > 0 && a > 0) {
    pre.classList.add('visible');
    pre.querySelector('.preview-text').textContent = `Đủ ${t} cuốc → +${fmtVND(a)}`;
    savBtn.disabled = false;
  } else {
    pre.classList.remove('visible');
    savBtn.disabled = true;
  }
}

function saveBonus() {
  const t = parseInt(document.getElementById('bonusTripInput').value, 10);
  const a = parseInt(document.getElementById('bonusAmountInput').value, 10);
  const l = document.getElementById('bonusLabelInput').value.trim() || `Mốc ${t} cuốc`;
  if (!t || !a || t <= 0 || a <= 0) return;

  state.customBonuses.push({ id: crypto.randomUUID(), label: l, tripThreshold: t, bonusAmount: a });
  state.customBonuses.sort((x, y) => x.tripThreshold - y.tripThreshold);
  saveBonuses(state.customBonuses);

  closeModal('addBonusModal');
  renderBonusTab();
}

function deleteBonus(id) {
  state.customBonuses = state.customBonuses.filter(b => b.id !== id);
  saveBonuses(state.customBonuses);
  renderBonusTab();
}

// ═══════════════════════════════════════════════════════════
// SHARED UTILITIES
// ═══════════════════════════════════════════════════════════

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// ─── Context menu (long-press delete) ────────────────────────────────────────
let ctxType = null;
let ctxId   = null;

function showCtxMenu(event, id, type) {
  ctxId   = id;
  ctxType = type;
  const menu = document.getElementById('ctxMenu');
  menu.classList.add('open');

  if (event) {
    const x = Math.min(event.clientX, window.innerWidth  - 180);
    const y = Math.min(event.clientY, window.innerHeight - 80);
    menu.style.left = x + 'px';
    menu.style.top  = y + 'px';
  } else {
    menu.style.left = '50%';
    menu.style.top  = '50%';
    menu.style.transform = 'translate(-50%,-50%)';
  }
}

function closeCtxMenu() {
  document.getElementById('ctxMenu').classList.remove('open');
  document.getElementById('ctxMenu').style.transform = '';
}

function ctxDelete() {
  closeCtxMenu();
  if (ctxType === 'policy') {
    if (confirm('Xóa ảnh này?')) deletePolicyImage(ctxId);
  } else if (ctxType === 'bonus') {
    if (confirm('Xóa mốc thưởng này?')) deleteBonus(ctxId);
  }
}

// ─── Long-press helper ────────────────────────────────────────────────────────
function setupLongPress(el, callback) {
  let timer = null;
  el.addEventListener('touchstart', () => { timer = setTimeout(callback, 600); }, { passive: true });
  el.addEventListener('touchend',   () => clearTimeout(timer));
  el.addEventListener('touchmove',  () => clearTimeout(timer), { passive: true });
}

// ═══════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════

async function init() {
  // Load persisted state
  const saved = loadTrackerState();
  state.totalPoints   = saved.totalPoints;
  state.totalTrips    = saved.totalTrips;
  state.customBonuses = loadBonuses();

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Build DOM
  buildServiceButtons();
  renderTracker();

  // Tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Header reset button
  document.getElementById('resetBtn').addEventListener('click', () => {
    document.getElementById('resetModal').classList.add('open');
  });
  document.getElementById('confirmReset').addEventListener('click', () => {
    closeModal('resetModal');
    resetDay();
  });
  document.getElementById('cancelReset').addEventListener('click', () => closeModal('resetModal'));

  // Undo in stat card
  document.getElementById('undoBtn').addEventListener('click', undoLastTrip);

  // Policy tab — add image
  document.getElementById('addImgBtn').addEventListener('click', () => {
    document.getElementById('imgFileInput').click();
  });
  document.getElementById('addImgBtnEmpty').addEventListener('click', () => {
    document.getElementById('imgFileInput').click();
  });
  document.getElementById('imgFileInput').addEventListener('change', e => {
    handleImageFile(e.target.files[0]);
    e.target.value = '';
  });

  // Lightbox close / delete
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxDelete').addEventListener('click', () => {
    const id = document.getElementById('lightbox').dataset.currentId;
    if (id && confirm('Xóa ảnh này?')) deletePolicyImage(id);
  });

  // Bonus tab — add
  document.getElementById('addBonusBtn').addEventListener('click', openAddBonusModal);
  document.getElementById('addBonusBtnEmpty').addEventListener('click', openAddBonusModal);
  document.getElementById('bonusTripInput').addEventListener('input', updateBonusPreview);
  document.getElementById('bonusAmountInput').addEventListener('input', updateBonusPreview);
  document.getElementById('saveBonusBtn').addEventListener('click', saveBonus);
  document.getElementById('cancelBonusBtn').addEventListener('click', () => closeModal('addBonusModal'));

  // Context menu
  document.getElementById('ctxDelete').addEventListener('click', ctxDelete);
  document.addEventListener('click', e => {
    if (!document.getElementById('ctxMenu').contains(e.target)) closeCtxMenu();
  });

  // Midnight check + live ticker
  startMidnightChecker();
  startMinuteTicker();
}

document.addEventListener('DOMContentLoaded', init);
