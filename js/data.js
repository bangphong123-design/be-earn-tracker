// ─── Reward Milestones ───────────────────────────────────────────────────────
const MILESTONES = [
  { id: 1, pts: 58,  weekday: 40000,  weekend: 50000  },
  { id: 2, pts: 86,  weekday: 120000, weekend: 150000 },
  { id: 3, pts: 112, weekday: 250000, weekend: 300000 }
];

// ─── Service Definitions ─────────────────────────────────────────────────────
const SERVICES = [
  { id: 'beBike',                name: 'beBike / beBike+',          icon: '🏍️', color: '#00C6A7' },
  { id: 'beDeliveryTietKiem',    name: 'beDelivery Tiết Kiệm',      icon: '📦', color: '#4FC3F7' },
  { id: 'beDeliveryDoanhNghiep', name: 'beDelivery Doanh Nghiệp',   icon: '🏢', color: '#9C88FF' },
  { id: 'beDeliverySieuToc',     name: 'beDelivery Siêu Tốc',       icon: '⚡', color: '#FFD32A' },
  { id: 'beFood',                name: 'beFood',                    icon: '🍔', color: '#FF6B6B' },
  { id: 'beDuongDai',            name: 'beDường Dài',               icon: '🛣️', color: '#A8E063' }
];

// ─── Services Matrix ──────────────────────────────────────────────────────────
// pts: { monThu, fri, sat, sun }
// nextDay: true → slot wraps past midnight (e.g. 19:00 → 06:59)
// isDefault: true → catch-all fallback slot
const MATRIX = {
  beBike: [
    { s:'00:00', e:'05:59', pts:{monThu:2,fri:2,sat:2,sun:2} },
    { s:'06:00', e:'06:59', pts:{monThu:4,fri:4,sat:2,sun:2} },
    { s:'07:00', e:'08:59', pts:{monThu:3,fri:3,sat:3,sun:2} },
    { s:'09:00', e:'10:59', pts:{monThu:2,fri:2,sat:2,sun:2} },
    { s:'11:00', e:'12:59', pts:{monThu:2,fri:3,sat:3,sun:3} },
    { s:'13:00', e:'15:59', pts:{monThu:2,fri:2,sat:2,sun:2} },
    { s:'16:00', e:'16:59', pts:{monThu:3,fri:3,sat:2,sun:2} },
    { s:'17:00', e:'18:59', pts:{monThu:4,fri:4,sat:4,sun:3} },
    { s:'19:00', e:'20:59', pts:{monThu:2,fri:2,sat:2,sun:2} },
    { s:'21:00', e:'22:59', pts:{monThu:2,fri:2,sat:3,sun:4} },
    { s:'23:00', e:'23:59', pts:{monThu:2,fri:2,sat:2,sun:2} },
  ],
  beDeliveryTietKiem: [
    { s:'07:00', e:'07:59', pts:{monThu:3,fri:3,sat:3,sun:3} },
    { s:'08:00', e:'10:59', pts:{monThu:4,fri:4,sat:4,sun:4} },
    { s:'11:00', e:'11:59', pts:{monThu:5,fri:5,sat:5,sun:5} },
    { s:'12:00', e:'15:59', pts:{monThu:4,fri:4,sat:4,sun:4} },
    { s:'16:00', e:'17:59', pts:{monThu:5,fri:5,sat:5,sun:5} },
    { s:'18:00', e:'18:59', pts:{monThu:4,fri:4,sat:4,sun:4} },
    { s:'19:00', e:'06:59', nextDay:true, pts:{monThu:2,fri:2,sat:2,sun:2} },
  ],
  beDeliveryDoanhNghiep: [
    { s:'08:00', e:'08:59', pts:{monThu:5,fri:5,sat:5,sun:5} },
    { s:'09:00', e:'10:59', pts:{monThu:4,fri:4,sat:4,sun:4} },
    { s:'11:00', e:'11:59', pts:{monThu:5,fri:5,sat:5,sun:5} },
    { s:'12:00', e:'15:59', pts:{monThu:4,fri:4,sat:4,sun:4} },
    { s:'16:00', e:'17:59', pts:{monThu:5,fri:5,sat:5,sun:5} },
    { s:'18:00', e:'07:59', nextDay:true, pts:{monThu:2,fri:2,sat:2,sun:2} },
  ],
  beDeliverySieuToc: [
    { s:'07:00', e:'07:59', pts:{monThu:2,fri:2,sat:2,sun:2} },
    { s:'08:00', e:'10:59', pts:{monThu:2,fri:2,sat:2,sun:2} },
    { s:'11:00', e:'12:59', pts:{monThu:2,fri:2,sat:2,sun:2} },
    { s:'13:00', e:'15:59', pts:{monThu:2,fri:2,sat:2,sun:2} },
    { s:'16:00', e:'16:59', pts:{monThu:3,fri:3,sat:2,sun:2} },
    { s:'17:00', e:'18:59', pts:{monThu:3,fri:3,sat:2,sun:2} },
    { isDefault:true, pts:{monThu:2,fri:2,sat:2,sun:2} },
  ],
  beFood: [
    { s:'17:00', e:'18:59', pts:{monThu:4,fri:4,sat:4,sun:4} },
    { s:'19:00', e:'20:59', pts:{monThu:3,fri:3,sat:4,sun:4} },
    { isDefault:true, pts:{monThu:3,fri:3,sat:3,sun:3} },
  ],
  beDuongDai: [
    { s:'00:00', e:'23:59', pts:{monThu:2,fri:2,sat:2,sun:2} },
  ],
};
