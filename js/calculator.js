// ─── Day Group ───────────────────────────────────────────────────────────────
function getDayGroup() {
  const d = new Date().getDay(); // 0=Sun,1=Mon…6=Sat
  if (d >= 1 && d <= 4) return 'monThu';
  if (d === 5) return 'fri';
  if (d === 6) return 'sat';
  return 'sun';
}

function getDayGroupName() {
  return { monThu:'Thứ 2 – Thứ 5', fri:'Thứ 6', sat:'Thứ 7', sun:'Chủ Nhật' }[getDayGroup()];
}

function isWeekend() {
  const d = new Date().getDay();
  return d === 0 || d === 6;
}

// ─── Time helpers ─────────────────────────────────────────────────────────────
function toMin(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function nowMin() {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
}

// ─── Core engine ──────────────────────────────────────────────────────────────
function getCurrentPoints(serviceId) {
  const slots = MATRIX[serviceId];
  if (!slots) return 0;
  const cur = nowMin();
  const day = getDayGroup();

  for (const slot of slots) {
    if (slot.isDefault) continue;
    const s = toMin(slot.s), e = toMin(slot.e);
    const hit = slot.nextDay ? (cur >= s || cur <= e) : (cur >= s && cur <= e);
    if (hit) return slot.pts[day];
  }
  const def = slots.find(s => s.isDefault);
  return def ? def.pts[day] : 0;
}

function getActiveSlotLabel(serviceId) {
  const slots = MATRIX[serviceId];
  if (!slots) return '';
  const cur = nowMin();

  for (const slot of slots) {
    if (slot.isDefault) return 'Cả ngày';
    const s = toMin(slot.s), e = toMin(slot.e);
    const hit = slot.nextDay ? (cur >= s || cur <= e) : (cur >= s && cur <= e);
    if (hit) return `${slot.s} – ${slot.e}${slot.nextDay ? ' (+1 ngày)' : ''}`;
  }
  return 'Cả ngày';
}

// ─── Milestone helpers ────────────────────────────────────────────────────────
function getNextMilestone(pts) {
  return MILESTONES.find(m => m.pts > pts) || null;
}

function getPointsToNext(pts) {
  const n = getNextMilestone(pts);
  return n ? Math.max(0, n.pts - pts) : 0;
}

function getProgressFraction(pts) {
  return Math.min(1, pts / MILESTONES[MILESTONES.length - 1].pts);
}

function getTotalBeReward(pts) {
  const weekend = isWeekend();
  const reached = [...MILESTONES].reverse().find(m => m.pts <= pts);
  if (!reached) return 0;
  return weekend ? reached.weekend : reached.weekday;
}
