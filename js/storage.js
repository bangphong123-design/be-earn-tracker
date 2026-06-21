// localStorage persistence for daily tracker state and custom bonuses

const SK = {
  points:   'be_totalPoints',
  trips:    'be_totalTrips',
  resetDate:'be_lastReset',
  bonuses:  'be_customBonuses',
};

// ─── Today check ─────────────────────────────────────────────────────────────
function isSameDay(dateStr) {
  if (!dateStr) return false;
  const saved = new Date(dateStr);
  const now   = new Date();
  return saved.getFullYear() === now.getFullYear() &&
         saved.getMonth()    === now.getMonth()    &&
         saved.getDate()     === now.getDate();
}

// ─── Tracker state ────────────────────────────────────────────────────────────
function loadTrackerState() {
  const lastReset = localStorage.getItem(SK.resetDate);
  if (isSameDay(lastReset)) {
    return {
      totalPoints: parseInt(localStorage.getItem(SK.points) || '0', 10),
      totalTrips:  parseInt(localStorage.getItem(SK.trips)  || '0', 10),
    };
  }
  // New day — clear stale data but keep the reset date as today
  saveTrackerState(0, 0);
  return { totalPoints: 0, totalTrips: 0 };
}

function saveTrackerState(points, trips) {
  localStorage.setItem(SK.points,    points);
  localStorage.setItem(SK.trips,     trips);
  localStorage.setItem(SK.resetDate, new Date().toISOString());
}

function stampResetToday() {
  localStorage.setItem(SK.resetDate, new Date().toISOString());
}

// ─── Custom bonuses ───────────────────────────────────────────────────────────
function loadBonuses() {
  try {
    return JSON.parse(localStorage.getItem(SK.bonuses) || '[]');
  } catch { return []; }
}

function saveBonuses(bonuses) {
  localStorage.setItem(SK.bonuses, JSON.stringify(bonuses));
}

// ─── Midnight auto-reset ──────────────────────────────────────────────────────
// Called by app.js on a timer — returns true if a reset was performed
function checkMidnightReset() {
  const lastReset = localStorage.getItem(SK.resetDate);
  if (!isSameDay(lastReset)) {
    saveTrackerState(0, 0);
    return true;
  }
  return false;
}
