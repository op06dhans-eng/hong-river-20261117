// 長平之戰講解動畫（scene.html?story=1）：沒有配音，只有字幕；依 Word 檔〈長平之戰：文字搭配地圖的解說〉的來龍去脈
// 前半段在一張「戰國形勢立體地圖」上演起因，後半段回到遊戲的戰場演對峙與決戰
(() => {
const G = window.GX, GEO = {"S": {"秦": [[110.6, 39.0], [110.5, 37.6], [110.9, 36.9], [111.9, 36.5], [112.4, 35.7], [113.3, 35.2], [113.6, 35.2], [113.6, 34.95], [112.0, 34.95], [111.9, 34.45], [112.7, 34.3], [112.9, 33.75], [113.6, 33.4], [113.5, 32.6], [113.9, 31.5], [113.7, 30.4], [113.2, 29.3], [111.6, 28.4], [109.0, 27.9], [106.0, 27.7], [103.2, 28.4], [102.4, 31.0], [103.3, 33.5], [103.6, 35.6], [105.0, 37.0], [107.6, 38.2]], "趙": [[113.95, 36.25], [113.85, 36.38], [113.4, 36.45], [113.05, 36.55], [112.2, 36.6], [111.9, 36.5], [110.9, 36.9], [110.5, 37.6], [110.6, 39.0], [110.9, 40.2], [108.4, 41.1], [111.5, 41.4], [114.0, 41.1], [115.3, 40.3], [115.6, 39.2], [116.6, 38.6], [116.3, 37.4], [115.6, 36.4], [114.6, 36.3]], "燕": [[115.6, 39.2], [115.3, 40.3], [116.5, 41.4], [119.0, 41.9], [122.5, 42.4], [125.6, 41.6], [125.6, 39.6], [124.3, 39.9], [123.5, 39.75], [122.0, 39.1], [121.2, 38.8], [121.6, 39.5], [122.2, 40.5], [121.8, 40.9], [121.0, 40.8], [119.6, 39.9], [118.0, 39.2], [117.7, 38.6], [116.6, 38.6]], "齊": [[116.3, 37.4], [116.6, 38.6], [117.7, 38.6], [118.3, 37.9], [118.9, 37.3], [119.9, 37.2], [120.7, 37.8], [121.4, 37.5], [122.5, 37.4], [122.4, 36.9], [121.0, 36.6], [120.3, 36.0], [119.3, 35.1], [118.0, 34.9], [117.5, 35.25], [117.4, 35.9], [116.6, 35.9], [116.0, 35.6], [115.6, 36.4]], "魏": [[113.3, 35.2], [113.95, 36.25], [114.6, 36.3], [115.6, 36.4], [116.0, 35.6], [116.6, 35.9], [116.6, 35.25], [116.2, 34.4], [115.5, 33.9], [114.4, 33.85], [114.15, 34.45], [113.95, 34.95], [113.6, 34.95], [113.6, 35.2]], "韓": [[112.0, 34.95], [113.95, 34.95], [114.15, 34.45], [114.4, 33.85], [113.6, 33.4], [112.9, 33.75], [112.7, 34.3], [111.9, 34.45]], "楚": [[114.4, 33.85], [115.5, 33.9], [116.2, 34.4], [116.6, 35.25], [117.5, 35.25], [118.0, 34.9], [119.3, 35.1], [119.6, 34.6], [120.3, 34.2], [120.9, 33.0], [121.8, 31.9], [121.9, 30.9], [120.9, 30.3], [121.8, 29.9], [121.9, 29.0], [121.5, 28.2], [119.0, 27.3], [115.0, 26.4], [112.0, 26.4], [111.6, 28.4], [113.2, 29.3], [113.7, 30.4], [113.9, 31.5], [113.5, 32.6], [113.6, 33.4]]}, "R": {"黃河": [[103.8, 36.0], [106.5, 38.5], [107.0, 40.7], [110.0, 40.6], [111.2, 40.2], [111.0, 39.6], [110.6, 38.0], [110.4, 36.0], [110.3, 34.65], [111.2, 34.78], [112.4, 34.88], [113.5, 34.97], [114.2, 35.2], [114.95, 35.75], [115.6, 36.4], [116.3, 37.4], [117.0, 38.25], [117.7, 38.6]], "渭水": [[104.6, 34.9], [106.1, 34.4], [107.2, 34.35], [108.7, 34.3], [110.25, 34.6]], "汾水": [[112.4, 38.3], [112.5, 37.7], [112.0, 37.0], [111.7, 36.5], [111.5, 36.0], [111.35, 35.65], [110.65, 35.5]], "沁水": [[112.35, 36.52], [112.45, 36.2], [112.55, 35.7], [112.75, 35.3], [113.0, 35.07], [113.45, 35.0]], "丹水": [[112.97, 35.98], [112.94, 35.7], [112.99, 35.4], [112.98, 35.1]], "濁漳水": [[112.95, 37.05], [113.0, 36.75], [113.05, 36.55], [113.4, 36.45], [113.85, 36.38], [114.1, 36.28], [114.6, 36.3], [115.4, 36.42], [116.3, 37.4]], "清漳水": [[113.45, 37.5], [113.6, 37.2], [113.68, 36.8], [113.85, 36.38]]}, "SD": [[111.9, 36.5], [112.2, 36.6], [113.05, 36.55], [113.4, 36.45], [113.85, 36.38], [113.95, 36.25], [113.3, 35.2], [112.4, 35.7]]};
document.body.classList.add('story');
// ───────── 播放的時鐘：暫停時不走；所有等待與補間都看這個時鐘 ─────────
const FAST = !!new URLSearchParams(location.search).get('fast'); let clock = 0, last = performance.now(), paused = true, token = 0;
const waits = [], tweens = [], ticks = [];
class Abort { }
const wait = ms => new Promise((res, rej) => waits.push({ end: clock + ms, res, rej, tk: token }));
const tween = (ms, fn) => new Promise((res, rej) => tweens.push({ t0: clock, ms, fn, res, rej, tk: token }));
const ease = t => t * t * (3 - 2 * t);
function loop(now) {
  const dt = Math.min(FAST ? 1500 : 100, now - last); last = now; if (!paused) clock += dt;
  for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if (w.tk !== token) { waits.splice(i, 1); w.rej(new Abort()); } else if (clock >= w.end) { waits.splice(i, 1); w.res(); } }
  for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; if (w.tk !== token) { tweens.splice(i, 1); w.rej(new Abort()); continue; } const k = Math.min(1, (clock - w.t0) / w.ms); w.fn(k); if (k >= 1) { tweens.splice(i, 1); w.res(); } }
  for (const f of ticks) f(clock);
  if (HL.length) drawHL();
  frame(); requestAnimationFrame(loop);
}
// ───────── 鏡頭 ─────────
const camTo = (c, ms = 2200) => { const a = { ...cam }; let daz = c.az - a.az; while (daz > Math.PI) daz -= 2 * Math.PI; while (daz < -Math.PI) daz += 2 * Math.PI;
  return tween(ms, k => { const e = ease(k); cam = { az: a.az + daz * e, pol: a.pol + (c.pol - a.pol) * e, dist: a.dist + (c.dist - a.dist) * e, tx: a.tx + (c.tx - a.tx) * e, tz: a.tz + (c.tz - a.tz) * e }; }); };
// ───────── 戰國形勢立體地圖（放在戰場東邊遠處，鏡頭移過去看） ─────────
const OX = 150, K = 6, LON0 = 108.6, LON1 = 116.6, LAT0 = 33.2, LAT1 = 39.6, BW = (LON1 - LON0) * K, BH = (LAT1 - LAT0) * K;
const bx = lon => OX + (lon - 112.6) * K, bz = lat => (36.4 - lat) * K;
const dseg = (px, py, ax, ay, cx, cy) => { const dx = cx - ax, dy = cy - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
const dline = (x, y, L) => { let d = 9; for (let i = 0; i < L.length - 1; i++) d = Math.min(d, dseg(x, y, L[i][0], L[i][1], L[i + 1][0], L[i + 1][1])); return d; };
const g2 = (d, s) => Math.exp(-(d * d) / (2 * s * s));
const MTS = [
  [[[113.6, 39.7], [113.82, 38.1], [113.9, 37.8], [113.98, 37.5], [114.0, 37.2], [113.98, 36.9], [114.02, 36.5], [114.0, 36.1], [113.82, 35.75], [113.62, 35.52], [113.42, 35.38], [113.0, 35.27], [112.4, 35.2]], 2.3, 0.19],   // 太行山
  [[[111.1, 39.4], [110.9, 38.2], [111.2, 37.1]], 1.7, 0.24],   // 呂梁山
  [[[112.25, 37.1], [112.05, 36.4], [111.95, 35.75]], 1.5, 0.19],   // 太岳山
  [[[110.6, 34.85], [111.4, 35.03], [112.0, 35.12]], 1.1, 0.12],   // 中條山
  [[[108.6, 33.85], [109.8, 33.95], [110.8, 34.2], [111.8, 34.05]], 1.9, 0.28],   // 秦嶺
  [[[111.8, 34.05], [112.7, 33.65]], 1.2, 0.22],   // 伏牛山
  [[[112.8, 39.35], [114.6, 39.65]], 1.2, 0.25],   // 恆山
];
const vh = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return (vh(i, j) * (1 - u) + vh(i + 1, j) * u) * (1 - v) + (vh(i, j + 1) * (1 - u) + vh(i + 1, j + 1) * u) * v; };
const fbm = (x, y) => vn(x, y) * 0.5 + vn(x * 2.03, y * 2.03) * 0.25 + vn(x * 4.1, y * 4.1) * 0.15 + vn(x * 8.3, y * 8.3) * 0.1;
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const BSQ = new URLSearchParams(location.search).get('bigstyle'), BS = BSQ == null ? 3 : +BSQ;
const BSN = ['目前版本', '樣本一：寫實地形', '樣本二：分層設色階梯', '低多邊形（定案）', '樣本四：平面政區圖＋立體山脈', '樣本五：白色浮雕模型'];
function HB(lon, lat) { const h = HB0(lon, lat); if (BS === 2) return Math.max(0.12, Math.round(h / 0.36) * 0.36); if (BS === 4) return 0.12; return h; }
function HB0(lon, lat) {
  // 平原：太行山以東、黃河以南的東半部、渭河谷地
  const plain = Math.max(sm(114.0, 114.6, lon) * (1 - sm(39.2, 39.8, lat)), sm(113.3, 113.9, lon) * (1 - sm(34.9, 35.3, lat)), (1 - sm(0.15, 0.45, Math.abs(lat - 34.45))) * (1 - sm(109.6, 110.3, lon)));
  const n = fbm(lon * 1.7 + 3, lat * 1.7 + 7);
  let h = 0.3 + (1 - plain) * (0.25 + 0.75 * n * n) ;
  let ridge = 0; for (const [L, amp, s] of MTS) ridge += amp * g2(dline(lon, lat, L), s * 1.15);
  h += ridge * (0.55 + 0.75 * fbm(lon * 3.4, lat * 3.4));
  const e = ((lon - 112.85) / 0.95) ** 2 + ((lat - 36.3) / 1.05) ** 2; h += 0.55 * (1 - sm(0.5, 1.2, e)) * (0.7 + 0.6 * n);   // 上黨高地
  for (const r in GEO.R) { const d = dline(lon, lat, GEO.R[r]), w = r === '黃河' ? 0.11 : 0.07; h -= (h - 0.12) * 0.8 * g2(d, w); }
  return h;
}
const BY = (lon, lat) => (LP ? meshY((lon - 112.6) * K, (36.4 - lat) * K) : HB(lon, lat)) + 0.02;
const COL = { 秦: '#b8433a', 趙: '#2f5d9e', 韓: '#d58a24', 魏: '#5f8a3a', 楚: '#8a5a8a', 齊: '#3f8aa0', 燕: '#5a9a7a' };
const CORR = [[112.75, 35.506], [113.15, 35.283], [113.15, 34.95], [112.75, 34.95]];   // 韓國的南陽、野王一小段：本土和上黨之間的「握把」
const EAST = [[113.15, 35.283], [113.3, 35.2], [113.6, 35.2], [113.6, 34.95], [113.15, 34.95]];   // 懷一帶：原屬魏，前 268 年歸秦   // 南陽、野王一帶（韓本土與上黨之間的走廊）
const TAIHANG_ROAD = [[112.95, 35.1], [112.9, 35.3], [112.85, 35.5]];
const CITY = [['咸陽', 108.75, 34.35, 1], ['邯鄲', 114.5, 36.6, 1], ['新鄭', 113.7, 34.4, 1], ['大梁', 114.35, 34.8, 1], ['洛陽', 112.45, 34.68, 0], ['野王', 112.95, 35.1, 0], ['懷', 113.38, 35.08, 0], ['上黨城', 112.85, 35.5, 0], ['晉陽', 112.55, 37.85, 0], ['安邑', 111.2, 35.15, 0], ['閼與', 113.55, 37.3, 0]];
const TW = 1024, TH = Math.round(TW * BH / BW), TU = BS === 3 ? 2 : 1, bcv = document.createElement('canvas'); bcv.width = TW * TU; bcv.height = TH * TU;
const bctx = bcv.getContext('2d'), tl = lon => (lon - LON0) / (LON1 - LON0) * TW, tt = lat => (LAT1 - lat) / (LAT1 - LAT0) * TH;
let BASEIMG = null, PHASE = -1;
function baseImage() {
  const img = bctx.createImageData(TW, TH), hh = new Float32Array(TW * TH);
  for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) hh[j * TW + i] = HB(LON0 + (i + 0.5) / TW * (LON1 - LON0), LAT1 - (j + 0.5) / TH * (LAT1 - LAT0));
  const px = (LON1 - LON0) * K / TW, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
    const k = j * TW + i, h = hh[k], hr = hh[j * TW + Math.min(TW - 1, i + 1)], hd = hh[Math.min(TH - 1, j + 1) * TW + i], slope = Math.hypot(hr - h, hd - h) / px;
    const sh = Math.max(0.62, Math.min(1.3, 0.96 + ((hr - h) * 0.9 + (hd - h) * 0.6) / px * 0.55)), lon = LON0 + i / TW * (LON1 - LON0), lat = LAT1 - j / TH * (LAT1 - LAT0), n = fbm(lon * 9, lat * 9);
    let c;
    if (BS === 1) { c = h < 0.5 ? mix([128, 146, 84], [146, 156, 92], n) : mix([196, 168, 116], [176, 150, 100], n); if (h > 1.3) c = mix(c, [104, 112, 74], Math.min(1, (h - 1.3) / 0.8)); if (h > 2.4) c = mix(c, [150, 140, 126], Math.min(1, (h - 2.4) / 0.8)); c = mix(c, [206, 176, 128], Math.min(0.7, slope * 1.2)); }
    else if (BS === 2) { const L = [[126, 164, 98], [168, 186, 112], [214, 204, 136], [214, 174, 112], [186, 136, 92], [150, 108, 80], [128, 96, 78], [236, 232, 222]], k2 = Math.max(0, Math.min(L.length - 1, Math.round((h - 0.12) / 0.36))); c = L[k2]; }
    else if (BS === 3) { c = h < 0.5 ? [190, 214, 138] : h < 1.3 ? [226, 200, 122] : h < 2.2 ? [176, 136, 92] : [240, 232, 214]; }
    else if (BS === 4) { c = [242, 234, 212]; }
    else if (BS === 5) { c = [232, 228, 218]; }
    else { c = mix([182, 164, 104], [160, 150, 92], n); if (h < 0.5) c = mix(c, [176, 172, 116], 0.5); c = mix(c, [200, 170, 118], Math.min(1, slope * 1.6)); if (h > 1.6) c = mix(c, [146, 128, 100], Math.min(1, (h - 1.6) / 1.2)); }
    img.data[k * 4] = c[0] * sh; img.data[k * 4 + 1] = c[1] * sh; img.data[k * 4 + 2] = c[2] * sh; img.data[k * 4 + 3] = 255;
  }
  return img;
}
const poly = (c, pts) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(tl(a), tt(b)) : c.moveTo(tl(a), tt(b)))); c.closePath(); };
const line = (c, pts) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(tl(a), tt(b)) : c.moveTo(tl(a), tt(b)))); };
function hatch(c, pts, col) { c.save(); poly(c, pts); c.clip(); c.strokeStyle = col; c.lineWidth = 7; for (let x = -TH; x < TW; x += 22) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + TH, TH); c.stroke(); } c.restore(); }
function paintBig(ph) {   // ph 0：切斷前；1：南陽、野王歸秦；2：韓上黨歸趙
  if (ph === PHASE) return; PHASE = ph; const c = bctx;
  if (BS === 3) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(0, 0, bcv.width, bcv.height); c.setTransform(TU, 0, 0, TU, 0, 0); recolor(ph); c.lineJoin = 'round';
    const sub = pts => { pts.forEach(([x, y], i) => (i ? c.lineTo(tl(x), tt(y)) : c.moveTo(tl(x), tt(y)))); c.closePath(); };
    const glow = (pts, col, holes = []) => { c.save(); c.beginPath(); sub(pts); holes.forEach(sub); c.clip('evenodd'); c.strokeStyle = col; c.globalAlpha = 0.62; c.lineWidth = 17; c.beginPath(); sub(pts); holes.forEach(sub); c.stroke(); c.restore(); };
    for (const n in GEO.S) glow(GEO.S[n], COL[n], n === '秦' ? [...(ph < 1 ? [CORR] : []), ...(ph < 0.5 ? [EAST] : [])] : []);
    if (ph < 1) glow(CORR, COL.韓); if (ph < 0.5) glow(EAST, COL.魏); glow(GEO.SD, COL[ph >= 2 ? '趙' : '韓']); c.globalAlpha = 0; }
  else { c.putImageData(BASEIMG, 0, 0); c.globalAlpha = [0.16, 0.0, 0.1, 0.32, 0.5, 0.0][BS]; }
  for (const n in GEO.S) { c.fillStyle = COL[n]; poly(c, GEO.S[n]); if (n === '秦' && ph === 0) { CORR.forEach(([x, y], i) => (i ? c.lineTo(tl(x), tt(y)) : c.moveTo(tl(x), tt(y)))); c.closePath(); c.fill('evenodd'); } else c.fill(); }
  if (ph === 0) { c.fillStyle = COL.韓; poly(c, CORR); c.fill(); }
  c.fillStyle = ph >= 2 ? COL.趙 : COL.韓; poly(c, GEO.SD); c.fill();
  if (ph >= 2) { c.globalAlpha = BS === 3 ? 0.55 : BS === 1 || BS === 5 ? 0.35 : 0.28; hatch(c, GEO.SD, COL.韓); }
  c.globalAlpha = 1; c.lineJoin = 'round'; c.lineCap = 'round';
  // 河流：水面（深藍邊、淺藍心）
  for (const n in (BS === 3 ? {} : GEO.R)) { const w = n === '黃河' ? 9 : 5; if (BS === 1 && n === '黃河') { c.strokeStyle = '#7a6440'; c.lineWidth = w + 3; line(c, GEO.R[n]); c.stroke(); c.strokeStyle = '#b8995e'; c.lineWidth = w; line(c, GEO.R[n]); c.stroke(); continue; } c.strokeStyle = '#3f6f86'; c.lineWidth = w + 3; line(c, GEO.R[n]); c.stroke(); c.strokeStyle = '#6fa3bb'; c.lineWidth = w; line(c, GEO.R[n]); c.stroke(); }
  // 國界：深色底線＋該國顏色（走廊與韓上黨的邊界依當時歸屬）
  const owner = { CORR: ph >= 1 ? '秦' : '韓', SD: ph >= 2 ? '趙' : '韓' };
  const border = BS === 1 ? (pts, col) => { c.setLineDash([]); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 5; poly(c, pts); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.2; poly(c, pts); c.stroke(); }
    : BS === 5 ? (pts, col) => { c.setLineDash([]); c.strokeStyle = col; c.lineWidth = 6; poly(c, pts); c.stroke(); }
    : BS === 3 ? (pts, col) => { c.setLineDash([]); c.strokeStyle = 'rgba(58,40,26,.9)'; c.lineWidth = 2.2; poly(c, pts); c.stroke(); }
    : BS === 4 ? (pts, col) => { c.setLineDash([]); c.strokeStyle = 'rgba(50,36,24,.85)'; c.lineWidth = 3; poly(c, pts); c.stroke(); }
    : (pts, col) => { c.setLineDash([]); c.strokeStyle = 'rgba(40,28,16,.75)'; c.lineWidth = 6; poly(c, pts); c.stroke(); c.strokeStyle = col; c.lineWidth = 3.2; c.setLineDash([12, 6]); poly(c, pts); c.stroke(); c.setLineDash([]); };
  for (const n in GEO.S) border(GEO.S[n], COL[n]);
  border(CORR, COL[owner.CORR]); border(GEO.SD, COL[owner.SD]); if (BS === 3 && ph < 0.5) border(EAST, COL.魏);
  // 太行道
  c.setLineDash([10, 8]); c.strokeStyle = '#4a3420'; c.lineWidth = 5; line(c, TAIHANG_ROAD); c.stroke(); c.setLineDash([]);
  if (ph >= 1) { const x = tl(112.9), y = tt(35.3); c.strokeStyle = '#111'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 16, y - 12); c.lineTo(x + 16, y + 12); c.moveTo(x - 16, y + 12); c.lineTo(x + 16, y - 12); c.stroke(); }
  for (const [, a, b, k] of (BS === 3 ? [] : CITY)) { const x = tl(a), y = tt(b); if (k) { c.fillStyle = '#9c1f18'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.fillRect(x - 8, y - 8, 16, 16); c.strokeRect(x - 8, y - 8, 16, 16); } else { c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); } }
  { const x = tl(112.92), y = tt(35.8); c.strokeStyle = '#b3261e'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 13, y - 13); c.lineTo(x + 13, y + 13); c.moveTo(x + 13, y - 13); c.lineTo(x - 13, y + 13); c.stroke(); }
  BT.needsUpdate = true;
}
let BT, HLT, HLC, BIGROOT;
const HL = [];   // 正在閃的範圍 { pts, col, line }
function drawHL() { const c = HLC.getContext('2d'), sx = HLC.width / TW, sy = HLC.height / TH; c.clearRect(0, 0, HLC.width, HLC.height); const a = 0.35 + 0.3 * Math.sin(clock / 260);
  c.save(); c.scale(sx, sy); for (const h of HL) {
    if (h.dim) { c.globalAlpha = 0.5; c.fillStyle = '#1c140c'; c.beginPath(); c.rect(0, 0, TW, TH); for (const P of h.dim) { P.forEach(([x, y], i) => (i ? c.lineTo(tl(x), tt(y)) : c.moveTo(tl(x), tt(y)))); c.closePath(); } c.fill('evenodd'); continue; }
    if (h.steady) { c.globalAlpha = 1; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 9; poly(c, h.pts); c.stroke(); c.strokeStyle = h.col; c.lineWidth = 5; poly(c, h.pts); c.stroke(); continue; }
    c.globalAlpha = h.line ? 1 : a; c.fillStyle = h.col; c.strokeStyle = h.col; if (h.line) { c.lineWidth = 12; c.globalAlpha = 0.5 + a; c.setLineDash([14, 10]); line(c, h.pts); c.stroke(); c.setLineDash([]); } else { poly(c, h.pts); c.fill(); c.globalAlpha = 0.95; c.lineWidth = 6; c.stroke(); } } c.restore(); HLT.needsUpdate = true; }
const hlSet = list => { HL.length = 0; HL.push(...list); if (!list.length) drawHL(); };
function textSprite(text, o = {}) {   // 地圖上的大字（國名、地名）
  const fs = o.size || 46, cv = document.createElement('canvas'), c = cv.getContext('2d'); c.font = `800 ${fs}px sans-serif`; const w = Math.ceil(c.measureText(text).width) + 30; cv.width = w; cv.height = fs + 26;
  c.font = `800 ${fs}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = o.stroke || 'rgba(255,250,236,.95)'; c.lineWidth = fs * 0.22; c.strokeText(text, w / 2, cv.height / 2); c.fillStyle = o.color || '#2b2420'; c.fillText(text, w / 2, cv.height / 2);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), fog: false, depthTest: false, transparent: true })); const s = (o.scale || 1) * 0.027 * LS; sp.scale.set(w * s, cv.height * s, 1); sp.renderOrder = 18; return sp; }
const at = (sp, lon, lat, up = 0.9) => { sp.position.set(bx(lon), BY(lon, lat) + up, bz(lat)); scene.add(sp); return sp; };
// ───────── 開場地圖（定案：低多邊形）：每個三角面一個顏色、真實光影、河流與城邑是立體的 ─────────
let LP = null, LPF = null, LPG = null;
const rgbOf = hex => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const pip = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const triOf = (i, j) => { const nx = LP.nx, a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; return (i + j) & 1 ? [[a, c, b], [b, c, d]] : [[a, c, d], [a, d, b]]; };
function meshY(x, z) {   // 地形網格在 (x, z) 的高度（x、z 是相對地圖中心的座標）
  const { nx, nz, P } = LP, ci = Math.floor((x + BW / 2) / BW * nx), cj = Math.floor((z + BH / 2) / BH * nz);
  for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { if (i < 0 || j < 0 || i >= nx || j >= nz) continue;
    for (const [a, b, c] of triOf(i, j)) { const ax = P[a * 3], az = P[a * 3 + 2], bx2 = P[b * 3], bz2 = P[b * 3 + 2], cx = P[c * 3], cz = P[c * 3 + 2], d = (bz2 - cz) * (ax - cx) + (cx - bx2) * (az - cz), u = ((bz2 - cz) * (x - cx) + (cx - bx2) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v;
      if (u >= -1e-4 && v >= -1e-4 && w >= -1e-4) return u * P[a * 3 + 1] + v * P[b * 3 + 1] + w * P[c * 3 + 1]; } }
  return HB(112.6 + x / K, 36.4 - z / K);
}
const flat = g0 => { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); return g; };
const merge = gs => { const pos = []; for (const g0 of gs) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.computeVertexNormals(); return o; };
const LM = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
const addM = (geo, m, x, y, z, par) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; (par || scene).add(o); return o; };
function recolor(ph) {   // 依當時的歸屬，替每個三角面上色（地形本色＋所屬國家的淡彩）
  const col = LPG.attributes.color, own = { SD: ph >= 2 ? '趙' : '韓', CORR: ph >= 1 ? '秦' : '韓', EAST: ph >= 0.5 ? '秦' : '魏' };
  LPF.forEach((f, k) => { const t = own[f.o] || f.o, c = t ? mix3(f.c, rgbOf(COL[t]), f.a) : f.c; for (let v = 0; v < 3; v++) col.setXYZ(k * 3 + v, c[0] / 255, c[1] / 255, c[2] / 255); }); col.needsUpdate = true;
}
function buildLow() {
  const nx = 66, nz = Math.round(nx * BH / BW), P = new Float32Array((nx + 1) * (nz + 1) * 3), cw = BW / nx, ch = BH / nz;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { let x = -BW / 2 + i * cw, z = -BH / 2 + j * ch; if (i > 0 && i < nx) x += (vh(i * 3 + 1, j * 7 + 2) - 0.5) * cw * 0.58; if (j > 0 && j < nz) z += (vh(i * 5 + 9, j * 3 + 4) - 0.5) * ch * 0.58;
    const k = (j * (nx + 1) + i) * 3; P[k] = x; P[k + 1] = HB(112.6 + x / K, 36.4 - z / K); P[k + 2] = z; }
  LP = { nx, nz, P }; LPF = [];
  const pos = [], uv = [], A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) for (const T of triOf(i, j)) {
    for (const v of T) { pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); uv.push((P[v * 3] + BW / 2) / BW, 1 - (P[v * 3 + 2] + BH / 2) / BH); }
    A.fromArray(P, T[0] * 3); B.fromArray(P, T[1] * 3); C.fromArray(P, T[2] * 3); N.copy(B).sub(A).cross(C.clone().sub(A)).normalize(); if (N.y < 0) N.negate();
    const x = (A.x + B.x + C.x) / 3, z = (A.z + B.z + C.z) / 3, h = (A.y + B.y + C.y) / 3, lon = 112.6 + x / K, lat = 36.4 - z / K, n = fbm(lon * 2.2, lat * 2.2), r = vh(LPF.length, 7);
    let c = h < 0.55 ? mix3([210, 222, 168], [234, 226, 178], n) : h < 1.25 ? mix3([236, 216, 160], [224, 198, 140], n) : h < 2.0 ? mix3([208, 178, 128], [188, 160, 114], n) : h < 2.5 ? [172, 152, 130] : [247, 244, 237];
    if (N.y < 0.82 && h > 0.7 && h < 2.5) c = mix3(c, [178, 146, 110], Math.min(1, (0.82 - N.y) * 4));
    const kk = 0.94 + r * 0.12; c = [c[0] * kk, c[1] * kk, c[2] * kk];
    const o = pip(lon, lat, GEO.SD) ? 'SD' : pip(lon, lat, CORR) ? 'CORR' : pip(lon, lat, EAST) ? 'EAST' : Object.keys(GEO.S).find(s => pip(lon, lat, GEO.S[s])) || null;
    LPF.push({ c, o, a: h < 1.25 ? 0.4 : h < 2.0 ? 0.27 : h < 2.5 ? 0.12 : 0 });
  }
  const g = LPG = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.computeVertexNormals();
  BT = new THREE.CanvasTexture(bcv); BT.anisotropy = 8; paintBig(0);
  const ter = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: BT, vertexColors: true })); ter.position.set(OX, 0, 0); ter.castShadow = true; ter.receiveShadow = true; scene.add(ter);
  HLC = document.createElement('canvas'); HLC.width = 900; HLC.height = Math.round(900 * TH / TW); HLT = new THREE.CanvasTexture(HLC);
  const hm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: HLT, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); hm.position.set(OX, 0.03, 0); hm.renderOrder = 2; scene.add(hm);
  // 側面：像切開的一塊土，兩層顏色；底下一塊深色底座
  { const sp = [], sc = [], Y1 = -0.35, Y2 = -1.1, ring = []; for (let i = 0; i <= nx; i++) ring.push(i); for (let j = 1; j <= nz; j++) ring.push(j * (nx + 1) + nx); for (let i = nx - 1; i >= 0; i--) ring.push(nz * (nx + 1) + i); for (let j = nz - 1; j >= 0; j--) ring.push(j * (nx + 1));
    const quad = (a, b, ya, yb, yc, yd, col) => { const ax = P[a * 3], az = P[a * 3 + 2], bx2 = P[b * 3], bz2 = P[b * 3 + 2]; sp.push(ax, ya, az, bx2, yb, bz2, ax, yc, az, bx2, yb, bz2, bx2, yd, bz2, ax, yc, az); for (let k = 0; k < 6; k++) sc.push(col[0] / 255, col[1] / 255, col[2] / 255); };
    for (let k = 0; k < ring.length - 1; k++) { const a = ring[k], b = ring[k + 1]; quad(a, b, P[a * 3 + 1], P[b * 3 + 1], Y1, Y1, [204, 164, 112]); quad(a, b, Y1, Y1, Y2, Y2, [164, 124, 84]); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3)); sg.computeVertexNormals();
    const sm2 = new THREE.Mesh(sg, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); sm2.position.set(OX, 0, 0); scene.add(sm2);
    addM(new THREE.BoxGeometry(BW + 1.4, 0.5, BH + 1.4), LM(0x4a3a2c), OX, Y2 - 0.25, 0).castShadow = false; }
  // 河流：貼著地形的水帶（一段一段的平面，和地形同一種稜角）
  for (const n in GEO.R) { const L = GEO.R[n], w = (n === '黃河' ? 0.3 : 0.16), S2 = []; for (let i = 0; i < L.length - 1; i++) { const [a, b] = L[i], [c, d] = L[i + 1], m = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 0.035)); for (let t = 0; t < m; t++) S2.push([a + (c - a) * t / m, b + (d - b) * t / m]); } S2.push(L[L.length - 1]);
    const rp = [], inb = ([lo, la]) => lo > LON0 + 0.02 && lo < LON1 - 0.02 && la > LAT0 + 0.02 && la < LAT1 - 0.02, W = S2.map(([lo, la]) => [(lo - 112.6) * K, (36.4 - la) * K]);
    const edge = k => { const p = W[k], q = W[Math.min(W.length - 1, k + 1)], o = W[Math.max(0, k - 1)], tx = q[0] - o[0], tz = q[1] - o[1], l = Math.hypot(tx, tz) || 1, nx2 = -tz / l * w, nz2 = tx / l * w; return [[p[0] + nx2, meshY(p[0] + nx2, p[1] + nz2) + 0.05, p[1] + nz2], [p[0] - nx2, meshY(p[0] - nx2, p[1] - nz2) + 0.05, p[1] - nz2]]; };
    for (let k = 0; k < W.length - 1; k++) { if (!inb(S2[k]) || !inb(S2[k + 1])) continue; const [a1, b1] = edge(k), [a2, b2] = edge(k + 1); rp.push(...a1, ...b1, ...a2, ...b1, ...b2, ...a2); }
    if (!rp.length) continue; const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.computeVertexNormals();
    const rm = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ color: 0x74bfe6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); rm.position.set(OX, 0, 0); rm.receiveShadow = true; scene.add(rm);
  }
  // 樹：兩層稜錐，秋天的顏色；長在丘陵與山坡，成片出現
  { const tg = merge([new THREE.ConeGeometry(0.27, 0.5, 5).translate(0, 0.3, 0), new THREE.ConeGeometry(0.19, 0.42, 5).translate(0, 0.6, 0)]), NT = 760, IM = new THREE.InstancedMesh(tg, LM(0xffffff), NT), mx = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), cc = new THREE.Color(), pal = [0xd9822b, 0xe6a83c, 0x8fae4c, 0x5f934c, 0xc8602e, 0x73a05a, 0xefc050]; let k = 0;
    for (let t = 0; t < 14000 && k < NT; t++) { const lon = LON0 + 0.12 + vh(t, 1) * (LON1 - LON0 - 0.24), lat = LAT0 + 0.12 + vh(t, 2) * (LAT1 - LAT0 - 0.24), h = HB(lon, lat), f = fbm(lon * 2.6, lat * 2.6);
      if (h > 2.3 || (h < 0.7 ? vh(t, 3) > 0.035 : f < 0.52)) continue; let near = 9; for (const r in GEO.R) near = Math.min(near, dline(lon, lat, GEO.R[r])); if (near < 0.13) continue; if (CITY.some(c => Math.hypot(c[1] - lon, c[2] - lat) < 0.17) || Math.hypot(lon - 112.92, lat - 35.8) < 0.16) continue;
      const x = (lon - 112.6) * K, z = (36.4 - lat) * K, s = 0.62 + vh(t, 4) * 0.6; q4.setFromAxisAngle(up, vh(t, 5) * 6.28); mx.compose(new THREE.Vector3(OX + x, meshY(x, z) - 0.06, z), q4, new THREE.Vector3(s, s * (0.9 + vh(t, 6) * 0.4), s)); IM.setMatrixAt(k, mx); cc.setHex(pal[Math.floor(vh(t, 8) * pal.length)]); IM.setColorAt(k++, cc); }
    IM.count = k; IM.castShadow = true; IM.receiveShadow = true; scene.add(IM); }
  // 城邑：國都是有城牆、角樓、大殿的小城，屋頂和旗子用該國的顏色；其他城邑是小屋
  const CAP = { 咸陽: '秦', 邯鄲: '趙', 新鄭: '韓', 大梁: '魏' }, wallM = LM(0xdcc8a0), hallM = LM(0xcdb68a), houseM = LM(0xe6dcc0), roofM = LM(0x8a5a3a), poleM = LM(0x5a4632);
  for (const [n, a, b, cap] of CITY) { const x = bx(a), z = bz(b), y = BY(a, b) - 0.04, G2 = new THREE.Group(); G2.position.set(x, y, z); scene.add(G2);
    if (cap) { const cm = LM(parseInt(COL[CAP[n]].slice(1), 16)); addM(new THREE.BoxGeometry(1.05, 0.24, 1.05), wallM, 0, 0.12, 0, G2); addM(new THREE.BoxGeometry(0.85, 0.06, 0.85), hallM, 0, 0.25, 0, G2);
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { addM(new THREE.BoxGeometry(0.22, 0.42, 0.22), wallM, dx * 0.5, 0.21, dz * 0.5, G2); addM(flat(new THREE.ConeGeometry(0.2, 0.16, 4)), cm, dx * 0.5, 0.5, dz * 0.5, G2).rotation.y = Math.PI / 4; }
      addM(new THREE.BoxGeometry(0.46, 0.26, 0.38), hallM, 0, 0.41, 0, G2); addM(flat(new THREE.ConeGeometry(0.44, 0.3, 4)), cm, 0, 0.69, 0, G2).rotation.y = Math.PI / 4;
      addM(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 5), poleM, 0.36, 0.75, 0.36, G2); const fl = addM(new THREE.PlaneGeometry(0.42, 0.26), LM(parseInt(COL[CAP[n]].slice(1), 16), { side: THREE.DoubleSide }), 0.58, 1.1, 0.36, G2); fl.castShadow = false; }
    else { addM(new THREE.BoxGeometry(0.34, 0.2, 0.3), houseM, 0, 0.1, 0, G2); addM(flat(new THREE.ConeGeometry(0.3, 0.2, 4)), roofM, 0, 0.3, 0, G2).rotation.y = Math.PI / 4; addM(new THREE.BoxGeometry(0.22, 0.14, 0.2), houseM, 0.3, 0.07, 0.12, G2); addM(flat(new THREE.ConeGeometry(0.2, 0.14, 4)), roofM, 0.3, 0.21, 0.12, G2).rotation.y = Math.PI / 4; } }
  // 長平：一面紅旗
  { const x = bx(112.92), z = bz(35.8), y = BY(112.92, 35.8); addM(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 5), poleM, x, y + 0.75, z); addM(new THREE.PlaneGeometry(0.62, 0.38), LM(0xc0281e, { side: THREE.DoubleSide }), x + 0.33, y + 1.28, z).castShadow = false; }
}
// 太陽與影子：看形勢圖時把光源移到地圖上方（影子的範圍跟著移過去），回戰場時移回原位
let SUN = null, SUN0 = null;
function sunTo(big) { if (!SUN) { SUN = scene.children.find(o => o.isDirectionalLight); if (!SUN) return; SUN0 = SUN.position.clone(); scene.add(SUN.target); SUN.shadow.normalBias = 0.03; }
  if (big) { SUN.position.set(OX - 20, 26, 13); SUN.target.position.set(OX, 0, 0); } else { SUN.position.copy(SUN0); SUN.target.position.set(0, 0, 0); } SUN.target.updateMatrixWorld(); }
function buildBig() {
  if (BS === 3) { buildLow(); labels(); return; }
  BASEIMG = baseImage(); BT = new THREE.CanvasTexture(bcv); BT.anisotropy = 4; paintBig(0);
  const SEG = BS === 3 ? 64 : 240, g = new THREE.PlaneGeometry(BW, BH, SEG, Math.round(SEG * BH / BW)); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, HB(112.6 + p.getX(i) / K, 36.4 - p.getZ(i) / K));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: BT, flatShading: BS === 3 })); m.position.set(OX, 0, 0); scene.add(m);
  if (BS === 4) {   // 山脈：沿著山脈的線排一列小山
    const mg = new THREE.ConeGeometry(0.55, 1, 7); mg.translate(0, 0.5, 0); const sg = new THREE.ConeGeometry(0.2, 0.36, 7); sg.translate(0, 0.82, 0);
    const MM = new THREE.InstancedMesh(mg, new THREE.MeshLambertMaterial({ color: 0x9c7a52, flatShading: true }), 900), SN = new THREE.InstancedMesh(sg, new THREE.MeshLambertMaterial({ color: 0xf2eee4, flatShading: true }), 900); let k = 0; const mx = new THREE.Matrix4();
    for (const [L, amp, s] of MTS) for (let i = 0; i < L.length - 1; i++) { const [x1, y1] = L[i], [x2, y2] = L[i + 1], n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 0.09)); for (let t = 0; t < n; t++) for (const off of [-1, 0, 1]) { if (k >= 900) break; const lon = x1 + (x2 - x1) * t / n + off * s * 0.9 * (Math.random() - 0.5) * 2, lat = y1 + (y2 - y1) * t / n + (Math.random() - 0.5) * 0.08; if (lon < LON0 + 0.1 || lon > LON1 - 0.1 || lat < LAT0 + 0.1 || lat > LAT1 - 0.1) continue; const hh = amp * (off ? 0.55 : 1) * (0.7 + Math.random() * 0.5); mx.makeScale(1 + hh * 0.25, hh, 1 + hh * 0.25); mx.setPosition(bx(lon), 0.12, bz(lat)); MM.setMatrixAt(k, mx); SN.setMatrixAt(k++, mx); } }
    MM.count = SN.count = k; scene.add(MM); scene.add(SN); }
  HLC = document.createElement('canvas'); HLC.width = 900; HLC.height = Math.round(900 * TH / TW); HLT = new THREE.CanvasTexture(HLC);
  const hm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: HLT, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); hm.position.set(OX, 0.03, 0); hm.renderOrder = 2; scene.add(hm);
  const base = new THREE.Mesh(new THREE.BoxGeometry(BW, 3, BH), new THREE.MeshLambertMaterial({ color: [0x8a6e48, 0x6e5a3e, 0x7a6a50, 0xb08a58, 0x9c8a6a, 0xcfcac0][BS] })); base.position.set(OX, -1.4, 0); scene.add(base);
  // 樹林：只長在丘陵與山坡，離河遠一點
  const TREES = BS === 0 || BS === 1 || BS === 3; const cone = new THREE.ConeGeometry(0.2, 0.62, BS === 3 ? 4 : 6); cone.translate(0, 0.31, 0); const cols = BS === 1 ? [0x4f6a36, 0x5e7a3c, 0x3f5a30, 0x6b7a38] : BS === 3 ? [0x5f9a46, 0x8cb04a, 0xd49a3a, 0x4a8a5a] : [0xa8702c, 0x7e8a3e, 0xc49a3a, 0x6b7a38], IM = cols.map(c => new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ color: c, flatShading: BS === 3 }), 260)), cnt = cols.map(() => 0), mx = new THREE.Matrix4();
  for (let k = 0; k < (TREES ? 9000 : 0); k++) { const lon = LON0 + 0.1 + Math.random() * (LON1 - LON0 - 0.2), lat = LAT0 + 0.1 + Math.random() * (LAT1 - LAT0 - 0.2), h = HB(lon, lat); if (h < 0.75 || h > 2.6 || fbm(lon * 2.6, lat * 2.6) < 0.5) continue;
    let near = 9; for (const r in GEO.R) near = Math.min(near, dline(lon, lat, GEO.R[r])); if (near < 0.15) continue;
    const t = k % cols.length; if (cnt[t] >= 260) continue; const s = 0.7 + Math.random() * 0.6; mx.makeScale(s, s, s); mx.setPosition(bx(lon), h, bz(lat)); IM[t].setMatrixAt(cnt[t]++, mx); }
  IM.forEach((m, t) => { m.count = cnt[t]; m.instanceMatrix.needsUpdate = true; scene.add(m); });
  // 國都：小城牆
  for (const [n, a, b, cap] of CITY) { if (!cap) continue; const y = BY(a, b), wall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.32, 0.9), new THREE.MeshLambertMaterial({ color: 0x9a8466 })); wall.position.set(bx(a), y + 0.16, bz(b)); scene.add(wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.4, 4), new THREE.MeshLambertMaterial({ color: 0x8c2f24 })); roof.position.set(bx(a), y + 0.52, bz(b)); roof.rotation.y = Math.PI / 4; scene.add(roof); }
  labels();
}
function labels() {
  for (const [n, a, b, sc] of [['秦', 109.7, 35.5, 1.9], ['趙', 113.3, 38.7, 1.9], ['魏', 115.3, 35.45, 1.6], ['韓', 113.0, 34.42, 1.5], ['楚', 114.9, 33.55, 1.4], ['齊', 116.2, 36.7, 1.3]]) at(textSprite(n, { scale: sc, size: 60, color: COL[n] }), a, b, 1.2);
  for (const [n, a, b] of [['韓上黨', 112.6, 36.15], ['趙上黨', 112.55, 37.05], ['太行山', 114.35, 37.7], ['黃河', 111.0, 34.68], ['南陽、野王', 112.22, 35.2]]) at(textSprite(n, { scale: 0.8, size: 44, color: n === '黃河' ? '#2f6f98' : n === '太行山' ? '#6b4a2a' : '#3a2f2a' }), a, b, 1.0);
  for (const [n, a, b, cap] of CITY) at(textSprite(n, { scale: 0.62, size: 40 }), a, b + (BS === 3 ? 0.2 : 0.13), BS === 3 ? (cap ? 1.5 : 0.9) : 0.7);
  at(textSprite('長平', { scale: 0.9, size: 44, color: '#b3261e' }), 113.15, 35.86, BS === 3 ? 1.5 : 0.8);
}
const TAGS = [];
// 地圖上的箭頭：沿地面鋪一條帶子，從頭到尾慢慢長出來
function bigArrow(pts, col, w = 0.55) {
  const P = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], L = Math.hypot((c - a) * K, (d - b) * K), n = Math.max(1, Math.round(L / 0.25)); for (let t = 0; t < n; t++) P.push([a + (c - a) * t / n, b + (d - b) * t / n]); } P.push(pts.at(-1));
  const W = P.map(([a, b]) => [bx(a), bz(b)]), headN = Math.min(W.length - 2, 8), objs = [];
  for (const [ww, color, dy, ro] of [[w + 0.22, 0xffffff, 0, 6], [w, col, 0.03, 7]]) {
    const pos = [], n = W.length;
    for (let i = 0; i < n - 1; i++) { const q = (j) => { const p = W[j], nx = W[Math.min(n - 1, j + 1)], pv = W[Math.max(0, j - 1)], tx = nx[0] - pv[0], tz = nx[1] - pv[1], L = Math.hypot(tx, tz) || 1, k = n - 1 - j, half = k < headN ? ww * 1.9 * (k / headN) : ww / 2, [lo, la] = P[j], y = BY(lo, la) + 0.22 + dy; return [[p[0] - tz / L * half, y, p[1] + tx / L * half], [p[0] + tz / L * half, y, p[1] - tx / L * half]]; };
      const [a1, b1] = q(i), [a2, b2] = q(i + 1); pos.push(...a1, ...b1, ...a2, ...b1, ...b2, ...a2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setDrawRange(0, 0);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: false, depthTest: false })); m.renderOrder = ro; scene.add(m); objs.push(m); TAGS.push(m);
  }
  return { objs, grow: (ms = 2200) => tween(ms, k => { for (const m of objs) { const c = m.geometry.attributes.position.count; m.geometry.setDrawRange(0, Math.floor(c * k / 3) * 3); } }), full: () => { for (const m of objs) m.geometry.setDrawRange(0, m.geometry.attributes.position.count); } };
}
// ───────── 戰場上的部隊、標籤、糧車 ─────────
ND.xaD = [-0.9, -11.5]; ND.xbD = [-1.4, -6]; ND.xcD = [-2.5, -1.3]; ND.rbD = [2.9, -2.1]; ND.xrD = [17.6, -14.6];   // 左翼一部沿河谷南下的兩個轉折點、趙後軍的位置（丹水東岸）
const ARM = {}, TEAMC = { red: '#b3261e', blue: '#1f4e9c' };
function army(id, side, node, ni, nc, name, o = {}) {
  if (ARM[id]) kill(id);
  const n0 = scene.children.length; G.squad(side, node, ni, nc, { flag: !!o.flag }); const objs = scene.children.slice(n0), [cx, cz] = ND[node];
  for (const ob of objs) { ob.userData.off = [ob.position.x - cx, ob.position.z - cz]; ob.userData.hgt = ob.position.y - G.Y(ob.position.x, ob.position.z); }
  const lab = G.pillSprite(name, o.gray ? '#6b7280' : TEAMC[side]); lab.scale.multiplyScalar(1.3); scene.add(lab);
  const A = ARM[id] = { side, objs, lab, node, x: cx, z: cz, ni, nc, name, up: o.up || 0 }; setPos(A, cx, cz);
  if (o.gray) grayOut(id); return A;
}
const setPos = (A, x, z) => { A.x = x; A.z = z; G.place(A.objs, x, z); A.lab.position.set(x, G.Y(x, z) + (A.node.endsWith('C') ? 5.4 : 4.2) + (A.up || 0), z); };
function kill(id) { const A = ARM[id]; if (!A) return; for (const o of [...A.objs, A.lab]) G.scrap(o); delete ARM[id]; }
function relabel(id, name, col) { const A = ARM[id]; G.scrap(A.lab); A.lab = G.pillSprite(name, col || TEAMC[A.side]); A.lab.scale.multiplyScalar(1.3); A.name = name; scene.add(A.lab); setPos(A, A.x, A.z); }
const GRAY = new THREE.MeshLambertMaterial({ color: 0x8a8a86 });
function grayOut(id) { const A = ARM[id]; for (const o of A.objs) o.traverse(c => { if (c.isMesh) c.material = GRAY; }); }
async function march(id, path, seg = 1300) {
  const A = ARM[id], pts = [[A.x, A.z], ...path.map(n => ND[n])];
  await tween(seg * path.length, k => { const f = Math.min(path.length - 1e-6, k * path.length), j = Math.floor(f), t = ease(f - j), a = pts[j], b = pts[j + 1]; setPos(A, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); });
  A.node = path.at(-1); setPos(A, ...ND[A.node]);
}
async function lunge(id, node, ms = 1400, far = 0.45) { const A = ARM[id], a = [A.x, A.z], b = ND[node]; await tween(ms, k => { const t = Math.sin(k * Math.PI) * far; setPos(A, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); }); setPos(A, ...a); }
function tag(node, text, bg = '#52606d', h = 7.4) { const sp = G.note(node, text, bg, h); sp.scale.multiplyScalar(1.3); TAGS.push(sp); return sp; }
function tagAt(lon, lat, text, bg = '#52606d', up = 2.4) { const sp = G.pillSprite(text, bg); sp.position.set(bx(lon), BY(lon, lat) + up, bz(lat)); sp.renderOrder = 30; scene.add(sp); TAGS.push(sp); return sp; }
const clearTags = () => { for (const s of TAGS) G.scrap(s); TAGS.length = 0; };
// 會長出來的路線箭頭：部隊走到哪，箭頭就畫到哪（箭頭尖跟在部隊後面一小段，不會蓋住部隊）
function growArrow(side, nodes, text) {
  const col = side === 'red' ? 0xe23b2e : 0x2f7df0, pts = [];
  let ctrl = nodes.map(n => ND[n].slice()); { const a = ctrl[0], b = ctrl[1], d = Math.hypot(b[0] - a[0], b[1] - a[1]); ctrl[0] = [a[0] + (b[0] - a[0]) * 2.1 / d, a[1] + (b[1] - a[1]) * 2.1 / d]; const y = ctrl.at(-1), x = ctrl.at(-2), e = Math.hypot(y[0] - x[0], y[1] - x[1]); ctrl[ctrl.length - 1] = [y[0] - (y[0] - x[0]) * 2.0 / e, y[1] - (y[1] - x[1]) * 2.0 / e]; }
  for (let r = 0; r < 3 && ctrl.length > 2; r++) { const o = [ctrl[0]]; for (let k = 0; k < ctrl.length - 1; k++) { const a = ctrl[k], b = ctrl[k + 1]; if (k > 0) o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]); if (k < ctrl.length - 2) o.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } o.push(ctrl.at(-1)); ctrl = o; }
  for (let k = 0; k < ctrl.length - 1; k++) { const a = ctrl[k], b = ctrl[k + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 0.3)); for (let t = 0; t < n; t++) pts.push([a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]); } pts.push(ctrl.at(-1));
  const n = pts.length, headN = 6, NX = [], GY = pts.map(p => Math.max(H(p[0], p[1]), -0.08) + 0.3);
  for (let i = 0; i < n; i++) { const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], tx = q[0] - o[0], tz = q[1] - o[1], L = Math.hypot(tx, tz) || 1; NX.push([-tz / L, tx / L]); }
  const mk = (c, ro) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((n - 1) * 18), 3)); g.setDrawRange(0, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, fog: false, depthTest: false })); m.renderOrder = ro; m.frustumCulled = false; scene.add(m); TAGS.push(m); return m; };
  const R = [[mk(0xffffff, 5), 0.62, 1.3, 0], [mk(col, 5.1), 0.44, 1.02, 0.04]];
  const cv = document.createElement('canvas'); cv.width = Math.max(200, [...text].length * 36 + 40); cv.height = 72; const c = cv.getContext('2d'); c.fillStyle = '#' + col.toString(16).padStart(6, '0'); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.roundRect ? c.roundRect(4, 6, cv.width - 8, 60, 30) : c.rect(4, 6, cv.width - 8, 60); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = '800 34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cv.width / 2, 38);
  const mi = Math.floor(n * 0.42), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), fog: false, depthTest: false })); sp.scale.set(cv.width / 80 * 1.25, 0.9 * 1.25, 1); sp.position.set(pts[mi][0], GY[mi] + 1.1, pts[mi][1]); sp.renderOrder = 9; sp.visible = false; scene.add(sp); TAGS.push(sp);
  let cur = 0, fn = null;
  const set = m => { m = Math.max(0, Math.min(n, Math.round(m))); if (m === cur) return; cur = m; sp.visible = m > mi + 2;
    for (const [mesh, w, hw, dy] of R) { const P = mesh.geometry.attributes.position, A = P.array, vtx = i => { const k = m - 1 - i, half = k < headN ? hw * (k / headN) : w, p = pts[i], nn = NX[i]; return [p[0] + nn[0] * half, GY[i] + dy, p[1] + nn[1] * half, p[0] - nn[0] * half, GY[i] + dy, p[1] - nn[1] * half]; };
      let o = 0, prev = m > 1 ? vtx(0) : null; for (let i = 1; i < m; i++) { const v = vtx(i); A[o++] = prev[0]; A[o++] = prev[1]; A[o++] = prev[2]; A[o++] = prev[3]; A[o++] = prev[4]; A[o++] = prev[5]; A[o++] = v[0]; A[o++] = v[1]; A[o++] = v[2]; A[o++] = prev[3]; A[o++] = prev[4]; A[o++] = prev[5]; A[o++] = v[3]; A[o++] = v[4]; A[o++] = v[5]; A[o++] = v[0]; A[o++] = v[1]; A[o++] = v[2]; prev = v; }
      P.needsUpdate = true; mesh.geometry.setDrawRange(0, Math.max(0, m - 1) * 6); } };
  const api = {
    track(id) { let near = 0; fn = () => { const U = ARM[id]; if (!U) return; let best = near, bd = 1e9; for (let i = near; i < Math.min(n, near + 30); i++) { const d = Math.hypot(pts[i][0] - U.x, pts[i][1] - U.z); if (d < bd) { bd = d; best = i; } } if (bd < 4) near = best; set(Math.max(cur, near - 6)); }; ticks.push(fn); return api; },
    async finish(ms = 350) { const k = ticks.indexOf(fn); if (k >= 0) ticks.splice(k, 1); const c0 = cur; await tween(ms, t => set(c0 + (n - c0) * t)); set(n); },
    async grow(ms = 1500) { await tween(ms, t => set(n * t)); set(n); },
  };
  return api;
}
function arrowF(side, nodes, text) { const n0 = scene.children.length; G.orderArrow(side, nodes, text); const objs = scene.children.slice(n0); TAGS.push(...objs); return objs; }
function fieldLabels() {
  const put = (t, x, z, o, up = 1.2) => { const sp = textSprite(t, o); sp.position.set(x, G.Y(x, z) + up, z); scene.add(sp); };
  put('長平', -19, -19.2, { scale: 2.1, size: 64, color: '#b3261e' }, 1.8); put('（今山西高平一帶）', -19, -16.8, { scale: 0.6, size: 40, color: '#5a2a1e' }, 1.0);
  put('丹水', 1.6, 7.5, { scale: 0.95, size: 44, color: '#2f6f98' }); put('往故關、邯鄲 ↗', 19.5, -23.6, { scale: 0.8, size: 40, color: '#1f4e9c' }, 1.6);
}
// 糧車沿糧道一直運（side：哪一方；period：一趟多久）
const ROADP = { red: ['rD', 'rR1', 'rR2', 'rC'], blue: ['bD', 'bR1', 'bR2', 'bC'] }, CARTS = [];
function carts(side, n = 2, period = 7000) {
  const P = ROADP[side].map(k => ND[k]), mine = [];
  for (let i = 0; i < n; i++) { const n0 = scene.children.length; G.cart(0, 0, 0); const g = scene.children[n0]; CARTS.push(g);
    const fn = t => { const f = ((t / period + i / n) % 1) * 3, j = Math.min(2, Math.floor(f)), u = f - j, a = P[j], b = P[j + 1], x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; g.position.set(x, G.Y(x, z), z); g.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); }; ticks.push(fn); mine.push({ g, fn }); }
  return { stop() { for (const { g, fn } of mine) { const k = ticks.indexOf(fn); if (k >= 0) ticks.splice(k, 1); const c = CARTS.indexOf(g); if (c >= 0) CARTS.splice(c, 1); G.scrap(g); } } };
}
function parked(side) {   // 糧道被切斷：糧車停在糧倉外面，進不來
  const a = ND[ROADP[side][0]], b = ND[ROADP[side][1]]; for (const u of [0.22, 0.5]) { const n0 = scene.children.length, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; G.cart(x, z, Math.atan2(-(b[1] - a[1]), b[0] - a[0])); CARTS.push(scene.children[n0]); } }
function resetField() { for (const id in ARM) kill(id); clearTags(); if (typeof PARR !== 'undefined') { for (const o of PARR) G.scrap(o); PARR.length = 0; } for (const g of CARTS) G.scrap(g); CARTS.length = 0; ticks.length = 0; }
// 戰場上的局面（每一段開始時的樣子；前一段演完，剛好就是下一段開始的樣子）
const F = {
  a: [['ZF', 'blue', 'gp', 2, 0, '趙軍前哨'], ['ZQ', 'blue', 'bq', 3, 0, '趙軍'], ['ZM', 'blue', 'bC', 6, 1, '廉頗　趙軍壁壘', { flag: 1 }], ['QC', 'red', 'rR1', 6, 1, '王齕　秦軍', { flag: 1 }]],
  b: [['ZF', 'blue', 'gp', 2, 0, '趙軍前哨'], ['ZQ', 'blue', 'bq', 3, 0, '趙軍'], ['ZM', 'blue', 'bC', 6, 1, '廉頗　趙軍壁壘', { flag: 1 }], ['QC', 'red', 'rC', 6, 1, '王齕　秦軍', { flag: 1 }]],
  c: [['QA', 'red', 'gp', 3, 0, '秦軍'], ['QC', 'red', 'rC', 4, 1, '王齕　秦軍壁壘', { flag: 1 }], ['ZQ', 'blue', 'bq', 4, 0, '趙軍'], ['ZM', 'blue', 'bC', 6, 1, '廉頗　趙軍壁壘', { flag: 1 }]],
};
F.d = F.c.map(a => (a[0] === 'ZM' ? ['ZM', 'blue', 'bC', 6, 1, '趙括　趙軍壁壘', { flag: 1 }] : a));
F.e = F.d.map(a => (a[0] === 'QC' ? ['QC', 'red', 'rC', 4, 1, '白起　秦軍壁壘', { flag: 1 }] : a));
const QB = ['QC', 'red', 'rC', 4, 1, '白起　秦軍壁壘', { flag: 1 }], ZW = ['ZW', 'blue', 'bC', 2, 0, '趙軍壁壘'], Z1 = (n, name, o = { flag: 1 }, ni = 5) => ['ZA1', 'blue', n, ni, 1, name, o], Z2 = (n, name, o) => ['ZA2', 'blue', n, 3, 0, name, o];
const QN = ['QN', 'red', 'bR1', 2, 0, '左翼主力'], QM = ['QM', 'red', 'dv', 2, 0, '左翼一部', { up: 2 }], QK = ['QK', 'red', 'bq', 0, 2, '秦騎 5 千', { up: 2 }], QR = ['QR', 'red', 'xrD', 4, 0, '秦王增援軍'], ZR = ['ZR', 'blue', 'bD', 2, 0, '趙國救兵', { up: 2 }];
F.f = [['QA', 'red', 'gp', 3, 0, '秦軍'], QB, Z1('dv', '趙括　趙前軍'), Z2('bq', '趙後軍'), ZW];
F.g = [['QC', 'red', 'rC', 7, 1, '白起　秦軍壁壘', { flag: 1 }], Z1('gp', '趙括　趙前軍'), Z2('rbD', '趙後軍'), ZW];
F.h = [QB, QN, QM, Z1('gp', '趙括　趙前軍'), Z2('rbD', '趙後軍'), ZW];
F.i = [...F.h, QK];
F.j = [QB, QN, QM, QK, Z1('gp', '趙前軍'), Z2('rbD', '趙後軍'), ZW];
F.k = [...F.j, QR, ZR];
F.m = [QB, QN, QM, QK, QR, ZR, Z1('gp', '趙前軍（主將戰死）', { flag: 1 }, 4), Z2('rbD', '趙後軍'), ZW];
F.n = [QB, QN, QM, QK, QR, ZR, Z1('gp', '趙軍四十萬人投降', { gray: 1 }, 4), Z2('rbD', '投降', { gray: 1 }), ZW];
const PARR = [], ARW = { L1: ['red', ['rC', 'lw', 'nh', 'nw', 'ne', 'bR1'], '左翼 2.5 萬'], L2: ['red', ['nw', 'xaD', 'xbD', 'xcD'], '左翼一部'], R: ['red', ['rR2', 'rw', 'ds', 'bs', 'bq'], '右翼 5 千騎'], Q: ['red', ['ds', 'em', 'er', 'xrD'], '秦王增援軍'] };
const FARR = { h: ['L1', 'L2'], i: ['L1', 'L2', 'R'], j: ['L1', 'L2', 'R'], k: ['L1', 'L2', 'R', 'Q'], m: ['L1', 'L2', 'R', 'Q'], n: ['L1', 'L2', 'R', 'Q'] };
function keepArrows(key, dim) { for (const id of FARR[key] || []) { const n0 = scene.children.length; G.orderArrow(...ARW[id]); const objs = scene.children.slice(n0); PARR.push(...objs);
    if (dim === true || (dim || []).includes(id)) for (const o of objs) { o.material.transparent = true; o.material.opacity = o.isSprite ? 0.55 : 0.34; o.material.needsUpdate = true; } } }
const setField = (key, sh = {}) => { resetField(); for (const a of F[key]) army(...a); if (!sh.noArr) keepArrows(key, sh.dim); };
// ───────── 鏡頭位置 ─────────
const CB0 = { az: 0, pol: 0.58, dist: 92, tx: OX, tz: 1.2 }, CB1 = { az: 0.05, pol: 0.62, dist: 64, tx: bx(112.95), tz: bz(35.6) }, CB2 = { az: 0.06, pol: 0.64, dist: 54, tx: bx(113.4), tz: bz(35.95) };
const CF0 = { az: 0.1, pol: 0.55, dist: 86, tx: 0.5, tz: -2 }, CFW = { az: 0.18, pol: 0.62, dist: 58, tx: -4, tz: 2 }, CFN = { az: 0.08, pol: 0.62, dist: 70, tx: 1, tz: -2 }, CFE = { az: -0.1, pol: 0.62, dist: 62, tx: 6, tz: -1 };
const QIN1 = () => bigArrow([[110.0, 34.62], [111.2, 34.86], [112.2, 35.06], [113.2, 35.12]], 0xc0281e), QIN2 = () => bigArrow([[112.95, 35.12], [112.9, 35.3], [112.86, 35.5]], 0xc0281e, 0.5);
// ───────── 劇本 ─────────
const fade = to => { const f = document.getElementById('sfade'); f.style.opacity = to; return wait(450); };
const SH = [
  { ch: '揭曉', date: '', map: 'big', ph: 0, cam: CB0, text: '剛剛的「無名之戰」，原型就是長平之戰（西元前 260 年）：紅軍是秦國，藍軍是趙國。' },
  { ch: '一、起因：秦國切斷上黨', date: '戰國晚期', map: 'big', ph: 0, cam: CB0, text: '戰國晚期，秦在西，趙在北，韓、魏夾在中間。秦國採用范睢「遠交近攻」：先拿近旁韓、魏的地，再對付趙國。',
    run: async () => { hlSet([{ pts: GEO.S.秦, col: COL.秦 }]); await wait(2600); hlSet([{ pts: GEO.S.趙, col: COL.趙 }]); await wait(2600); hlSet([{ pts: GEO.S.韓, col: COL.韓 }, { pts: GEO.S.魏, col: COL.魏 }]); } },
  { ch: '一、起因：秦國切斷上黨', date: '原本的樣子', map: 'big', ph: 0, cam: { az: 0, pol: 0.3, dist: 58, tx: bx(113.0), tz: bz(35.2) }, text: '韓國的地像啞鈴：南邊是本土，北邊是上黨，中間靠「南陽、野王」一小塊地和穿過太行山的「太行道」相連。',
    run: async () => { const D = { dim: [GEO.S.韓, CORR, GEO.SD] }, st = P => ({ pts: P, col: COL.韓, steady: 1 }), pu = P => ({ pts: P, col: COL.韓 });
      hlSet([D, pu(GEO.S.韓)]); tagAt(113.75, 33.95, '韓國本土', COL.韓, 2.2); await wait(2200);
      hlSet([D, st(GEO.S.韓), pu(GEO.SD)]); tagAt(113.3, 36.25, '上黨', COL.韓, 2.6); await wait(2200);
      hlSet([D, st(GEO.S.韓), st(GEO.SD), pu(CORR), { pts: TAIHANG_ROAD, col: '#fff', line: 1 }]); tagAt(113.95, 35.1, '只靠這一小段相連', '#111', 2.0); } },
  { ch: '一、起因：秦國切斷上黨', date: '前 268–前 264 年', map: 'big', ph: 0, cam: CB1, text: '前 268 年，秦國取魏國的懷邑；前 264 年，白起取韓國的南陽，切斷太行道。',
    run: async () => { const A = QIN1(); await A.grow(2600); paintBig(0.5); hlSet([{ pts: EAST, col: COL.秦 }]); tagAt(113.5, 35.08, '懷歸秦', COL.秦, 1.6); await wait(2400); paintBig(1); hlSet([{ pts: CORR, col: COL.秦 }]); tagAt(112.6, 35.42, '太行道被切斷', '#111', 2.0); } },
  { ch: '一、起因：秦國切斷上黨', date: '前 263 年', map: 'big', ph: 1, cam: CB1, text: '次年秦再取野王。書上說「上黨通韓之路絕」：上黨通往韓國本土的路斷了，成了孤地。',
    run: async () => { QIN1().full(); tagAt(112.95, 35.1, '野王歸秦', COL.秦, 1.6); await wait(1500); hlSet([{ pts: GEO.SD, col: COL.韓 }]); tagAt(112.75, 36.2, '上黨成了孤地', '#52606d', 2.2); } },
  { ch: '一、起因：秦國切斷上黨', date: '前 262 年', map: 'big', ph: 1, cam: CB1, text: '上黨守將馮亭不願歸秦，帶著上黨投降趙國。上黨居高臨下，威脅秦剛到手的南陽，秦非爭不可。',
    run: async () => { hlSet([{ pts: GEO.SD, col: COL.趙 }]); await wait(1600); paintBig(2); tagAt(112.75, 36.2, '馮亭把上黨獻給趙', COL.趙, 2.2); } },
  { ch: '二、兩軍在長平碰頭', date: '前 260 年', map: 'big', ph: 2, cam: CB1, text: '秦將王齕由太行道北上，搶先攻下上黨城。上黨的軍民逃去投靠趙軍。',
    run: async () => { hlSet([]); const A = QIN2(); await A.grow(2400); tagAt(112.6, 35.5, '上黨城失守', COL.秦, 1.8); } },
  { ch: '二、兩軍在長平碰頭', date: '前 260 年', map: 'big', ph: 2, cam: CB2, text: '趙國派廉頗趕到長平，據險修築壁壘（防守用的營壘）。趙軍約三十萬，加上上黨軍民共四十五萬。',
    run: async () => { QIN2().full(); tagAt(112.6, 35.5, '上黨城失守', COL.秦, 1.8); const A = bigArrow([[114.45, 36.6], [113.9, 36.42], [113.45, 36.12], [113.08, 35.88]], 0x2a62c8, 0.5); await A.grow(3000); tagAt(112.98, 35.83, '長平', '#b3261e', 1.8); } },
  { ch: '三、長平對峙', date: '前 260 年　四月', map: 'field', st: 'a', cam: CF0, text: '這就是遊戲的戰場：左（西）是秦，右（東）是趙。趙軍的糧從東北方運進壁壘；秦軍從南邊北上。',
    run: async () => { carts('blue'); carts('red'); await wait(1500); await march('QC', ['rR2', 'rC'], 1800); }, end: 'b' },
  { ch: '三、長平對峙', date: '前 260 年　四月', map: 'field', st: 'b', cam: CFW, text: '王齕先攻下趙軍的前哨，趙軍折損一名副將、四名尉官，退回河東的壁壘。',
    run: async () => { carts('blue'); carts('red'); army('QC', 'red', 'rC', 4, 1, '王齕　秦軍壁壘', { flag: 1 }); army('QA', 'red', 'rC', 3, 0, '秦軍'); setPos(ARM.QA, ND.rC[0] + 1.6, ND.rC[1] - 1);
      await lunge('QA', 'gp', 900, 0.4); const m1 = march('QA', ['gp'], 1600), m2 = march('ZF', ['dv', 'bq'], 1200); await Promise.all([m1, m2]); kill('ZF'); army('ZQ', 'blue', 'bq', 4, 0, '趙軍'); tag('gp', '前哨失守', COL.秦); }, end: 'c' },
  { ch: '三、長平對峙', date: '四月 → 八月', map: 'field', st: 'c', cam: CF0, text: '但廉頗的主壁壘堅固，秦軍攻不動，從四月僵持到八月：雙方的糧道都在自己身後，誰也切不到誰。',
    run: async () => { carts('blue', 3); carts('red', 3); const d = document.getElementById('sdate'), M = ['四月', '五月', '六月', '七月', '八月'];
      for (let i = 0; i < 5; i++) { d.textContent = `前 260 年　${M[i]}`; if (i === 1 || i === 3) { lunge('QA', 'dv', 1600, 0.75).catch(() => {}); } if (i === 2) tag('bq', '壁壘堅固，攻不動', COL.趙); await wait(2000); } } },
  { ch: '三、長平對峙', date: '前 260 年　八月', map: 'field', st: 'c', cam: CFE, text: '趙國派人到秦議和，秦故意隆重接待，讓各國以為快要講和，沒人來救趙；和議最後也沒成。',
    run: async () => { carts('blue'); carts('red'); await wait(1500); tag('bC', '議和不成，沒有救兵', '#52606d', 8.2); } },
  { ch: '三、長平對峙', date: '前 260 年　八月', map: 'field', st: 'c', cam: CFE, text: '趙王嫌廉頗只守不攻，秦又散布假消息：「秦國只怕趙括當將軍。」趙王便用趙括換下廉頗。',
    run: async () => { carts('blue'); carts('red'); await wait(3500); tag('bC', '廉頗 → 趙括', COL.趙, 8.2); relabel('ZM', '趙括　趙軍壁壘'); }, end: 'd' },
  { ch: '三、長平對峙', date: '前 260 年　八月', map: 'field', st: 'd', cam: CFW, text: '秦國得知後，暗中改派白起為主將，並且嚴令軍中不得洩漏。',
    run: async () => { carts('blue'); carts('red'); await wait(1600); tag('rC', '王齕 → 白起（保密）', COL.秦, 8.2); relabel('QC', '白起　秦軍壁壘'); }, end: 'e' },
  { ch: '四、決戰：引出壁壘，切斷後路與糧道', date: '前 260 年　八月', map: 'field', st: 'e', cam: CF0, text: '① 趙括一到任就改號令、換軍官，率主力離開壁壘，向秦軍進攻。',
    run: async () => { carts('blue'); carts('red'); army(...ZW); kill('ZM'); army(...Z1('bC', '趙括　趙前軍')); setPos(ARM.ZA1, ND.bC[0] - 1.4, ND.bC[1] + 1.2); const ar = growArrow('blue', ['bC', 'bq', 'dv'], '出擊').track('ZA1');
      await march('ZA1', ['bq'], 1500); kill('ZQ'); await march('ZA1', ['dv'], 1500); await ar.finish(); army(...Z2('bC', '趙後軍')); await march('ZA2', ['bq'], 1400); }, end: 'f' },
  { ch: '四、決戰：引出壁壘，切斷後路與糧道', date: '前 260 年　八月', map: 'field', st: 'f', cam: CFW, text: '② 白起假裝戰敗後退。趙括一路追到秦軍壁壘前，卻攻不進去。',
    run: async () => { carts('blue'); carts('red'); tag('gp', '假裝戰敗', COL.秦); await march('QA', ['rC'], 1600); kill('QA'); army('QC', 'red', 'rC', 7, 1, '白起　秦軍壁壘', { flag: 1 }); clearTags(); await Promise.all([march('ZA1', ['gp'], 1700), march('ZA2', ['rbD'], 1700)]); await lunge('ZA1', 'rC', 1500, 0.5); tag('rC', '攻不進去', COL.秦, 8.2); await lunge('ZA1', 'rC', 1500, 0.5); }, end: 'g' },
  { ch: '四、決戰：引出壁壘，切斷後路與糧道', date: '前 260 年　八月', map: 'field', st: 'g', cam: { az: 0.05, pol: 0.5, dist: 92, tx: 1.5, tz: -4.5 }, text: '③ 秦軍左翼二萬五千人從北面繞到趙軍背後（原文「絕趙軍之後」）。附圖畫成兩路：一路插進前軍和後軍之間，一路繞到壁壘後方。',
    run: async () => { const bc = carts('blue'); carts('red'); army(...QB); army('QN', 'red', 'rC', 2, 0, '左翼主力'); army('QM', 'red', 'rC', 2, 0, '左翼一部', { up: 2 }); setPos(ARM.QN, ND.rC[0], ND.rC[1] - 2); setPos(ARM.QM, ND.rC[0] - 1.5, ND.rC[1] - 2);
      const a1 = growArrow('red', ['rC', 'lw', 'nh', 'nw', 'ne', 'bR1'], '繞到壁壘後方').track('QN'), a2 = growArrow('red', ['nw', 'xaD', 'xbD', 'xcD'], '插進前後軍之間').track('QM');
      await Promise.all([march('QN', ['lw', 'nh', 'nw'], 1000), march('QM', ['lw', 'nh', 'nw'], 1100)]);
      await Promise.all([march('QN', ['ne', 'bR1'], 1300), march('QM', ['xaD', 'xbD', 'xcD'], 1000)]); await Promise.all([a1.finish(), a2.finish()]); bc.stop(); parked('blue'); tag('xcD', '①前軍和後軍被切開', COL.秦, 9.4); tag('bR1', '②壁壘和後方被切開', COL.秦); }, end: 'h' },
  { ch: '四、決戰：引出壁壘，切斷後路與糧道', date: '前 260 年　八月', map: 'field', st: 'h', cam: CF0, text: '④ 五千騎兵從南面插進趙軍後軍和壁壘之間。原文「絕趙壁間」「趙軍分而為二，糧道絕」：糧食送不進來。',
    run: async () => { parked('blue'); carts('red'); army('QK', 'red', 'rR2', 0, 2, '秦騎 5 千', { up: 2 }); const ar = growArrow('red', ['rR2', 'rw', 'ds', 'bs', 'bq'], '右翼 5 千騎').track('QK');
      await march('QK', ['rw', 'ds', 'bs', 'bq'], 1000); await ar.finish(); tag('bq', '③後軍和壁壘被切開', COL.秦, 9.4); }, end: 'i' },
  { ch: '四、決戰：引出壁壘，切斷後路與糧道', date: '前 260 年　八月', map: 'field', st: 'i', cam: CF0, text: '秦軍一共切了三刀：前軍和後軍之間、後軍和壁壘之間、壁壘和後方補給之間。這就是遊戲裡的「被孤立、糧道不通」。',
    run: async () => { parked('blue'); carts('red'); await wait(900); tag('xcD', '①前軍｜後軍', '#a01414', 9.4); await wait(1500); tag('bq', '②後軍｜壁壘', '#a01414', 9.4); await wait(1500); tag('bR1', '③壁壘｜後方補給', '#a01414', 7.8); relabel('ZA1', '趙前軍'); }, end: 'j' },
  { ch: '四、決戰：引出壁壘，切斷後路與糧道', date: '前 260 年　八～九月', map: 'big', ph: 2, cam: { az: 0, pol: 0.5, dist: 66, tx: bx(114.3), tz: bz(35.85) }, text: '⑤ 秦王親自到河內，徵發十五歲以上的男子全部趕赴長平。趙國向東邊的齊國借糧，齊王不答應。',
    run: async () => { tagAt(113.25, 35.05, '河內：秦王徵發援軍', COL.秦, 1.8); tagAt(112.92, 35.8, '長平', '#b3261e', 2.2); const A = bigArrow([[113.25, 35.1], [113.5, 35.4], [113.45, 35.7], [113.2, 35.9]], 0xc0281e, 0.5); await A.grow(2400); await wait(1200);
      hlSet([{ pts: GEO.S.趙, col: COL.趙 }, { pts: GEO.S.齊, col: COL.齊 }]); const B = bigArrow([[114.6, 36.62], [115.3, 36.75], [116.0, 36.82]], 0x2a62c8, 0.5); tagAt(115.3, 36.95, '趙國借糧', COL.趙, 1.6); await B.grow(2200); tagAt(116.1, 36.35, '✕ 齊王不答應', '#111', 2.0); } },
  { ch: '四、決戰：引出壁壘，切斷後路與糧道', date: '前 260 年　八～九月', map: 'field', st: 'j', dim: ['L1', 'L2', 'R'], cam: { az: -0.04, pol: 0.55, dist: 88, tx: 3, tz: -2.5 }, text: '秦王的增援軍沿戰場東側北上，到趙軍壁壘後方和左翼主力會合，擋住趙國的救兵和糧食。',
    run: async () => { parked('blue'); carts('red'); army('QR', 'red', 'ds', 4, 0, '秦王增援軍'); army(...ZR); const ar = growArrow('red', ['ds', 'em', 'er', 'xrD'], '秦王增援軍').track('QR');
      await march('QR', ['em', 'er', 'xrD'], 1500); await ar.finish(); await lunge('ZR', 'bR1', 1400, 0.4); tag('xrD', '擋住救兵與糧食', '#a01414', 7.6); await lunge('ZR', 'xrD', 1400, 0.4); }, end: 'k' },
  { ch: '五、結局', date: '前 260 年　九月', map: 'field', st: 'k', dim: ['L1', 'L2', 'R'], cam: CF0, text: '九月，趙軍已斷糧四十六天，分成四隊輪番突圍，衝了四五次都衝不出去。',
    run: async () => { parked('blue'); carts('red'); const d = document.getElementById('sdate'); const cnt = tween(9000, k => { d.textContent = `斷糧第 ${Math.max(1, Math.round(46 * k))} 天`; });
      for (const [id, t] of [['ZA1', 'rC'], ['ZA2', 'bq'], ['ZA1', 'dv'], ['ZA2', 'dv']]) await lunge(id, t, 1900, 0.4); await cnt; } },
  { ch: '五、結局', date: '前 260 年　九月', map: 'field', st: 'k', dim: true, cam: CF0, text: '趙括親自率精兵搏戰，被秦軍射死。',
    run: async () => { parked('blue'); await lunge('ZA1', 'rC', 1600, 0.5); tag('gp', '趙括戰死', '#2e3440', 7.8); army(...Z1('gp', '趙前軍（主將戰死）', { flag: 1 }, 4)); }, end: 'm' },
  { ch: '五、結局', date: '前 260 年　九月', map: 'field', st: 'm', dim: true, cam: CF0, text: '趙軍四十萬人投降，被白起坑殺，只放二百四十個年紀小的回趙國。',
    run: async () => { parked('blue'); await wait(1500); grayOut('ZA1'); relabel('ZA1', '趙軍四十萬人投降', '#6b7280'); grayOut('ZA2'); relabel('ZA2', '投降', '#6b7280'); }, end: 'n' },
  { ch: '六、這一仗和「糧道」', date: '回頭看', map: 'big', ph: 2, cam: CB1, text: '起因是路被切斷：韓上黨失去通往本土的路，守不住，只好換主人。',
    run: async () => { hlSet([{ pts: TAIHANG_ROAD, col: '#111', line: 1 }, { pts: GEO.SD, col: COL.趙 }]); tagAt(112.9, 35.3, '路被切斷', '#111', 1.8); } },
  { ch: '六、這一仗和「糧道」', date: '回頭看', map: 'field', st: 'c', cam: CF0, text: '對峙時誰也切不到誰：廉頗守在壁壘裡，背後的糧道是安全的，秦軍四個月都沒辦法。',
    run: async () => { carts('blue', 3); carts('red', 3); await wait(1200); tag('bC', '壁壘在前，糧道在後', COL.趙, 8.4); } },
  { ch: '六、這一仗和「糧道」', date: '回頭看', map: 'field', st: 'i', noArr: true, cam: { az: 0.06, pol: 0.5, dist: 92, tx: 1.5, tz: -4 }, text: '勝負在趙軍離開壁壘的那一刻：大軍一離開，身後露出空隙，秦軍三刀就把前軍、後軍、壁壘和後方的糧食全部隔開。',
    run: async () => { parked('blue'); carts('red'); await wait(1200); await growArrow('red', ['rC', 'lw', 'nh', 'nw', 'ne', 'bR1'], '左翼 2.5 萬').grow(1800); await growArrow('red', ['nw', 'xaD', 'xbD', 'xcD'], '左翼一部').grow(1000); await wait(500); await growArrow('red', ['rR2', 'rw', 'ds', 'bs', 'bq'], '5 千騎').grow(1500); } },
];
// 每一段的長度：依字幕字數（每秒約 5.5 字，讓同學讀得完）
for (const s of SH) s.dur = Math.max(6000, Math.round([...s.text].length / 6.2 * 1000) + 1300);
const TOTAL = SH.reduce((t, s) => t + s.dur, 0) + 9000;
// ───────── 畫面 ─────────
const ui = document.createElement('div'); ui.id = 'story';
ui.innerHTML = `<div id="sfade"></div><div id="shead"><span id="sch"></span><span id="sdate"></span></div>
<div id="sbot"><div id="scap"></div><div id="sctl"><button data-s="prev" title="上一段">⏮</button><button data-s="play" id="splay">⏸</button><button data-s="next" title="下一段">⏭</button><div id="sbar"></div><span id="snum"></span></div></div>
<div id="sstart"><div class="sbox"><h1>長平之戰</h1><button data-s="start">▶ 開始播放</button></div></div>
<div id="send" hidden><div class="sbox"><h1>誰先搶一步切斷、或至少影響敵方的糧道，就有更大的機會贏得戰爭。</h1>
<p class="sm">資料：《中國歷代戰爭史》第三卷第十三章第六節（頁 199–203，附圖六十四、六十五）；《史記‧白起王翦列傳》。地圖都是示意圖。</p><button data-s="again">↺ 從頭再看一次</button></div></div>`;
document.body.appendChild(ui);
const st = document.createElement('style'); st.textContent = `
body.story #gbar{display:none} body.story #c{height:calc(100% - var(--svh,0px))!important} body.story #ov{height:calc(100% - var(--svh,0px))} body.story #cap{display:none}
#story{font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;color:#fff}
#sfade{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .45s}
#shead{position:fixed;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;gap:10px;pointer-events:none}
#shead span{background:#0b1015d9;border-radius:10px;padding:6px 12px;font-weight:800;font-size:clamp(14px,1.7vw,22px)} #shead span:empty{display:none} #sdate{color:#f0c96a}
#sbot{position:fixed;left:0;right:0;bottom:0;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:#0b1015;border-top:2px solid #f0c96a}
#scap{max-width:1180px;margin:0 auto 8px;background:transparent;padding:2px 8px;font-size:clamp(17px,2.35vw,32px);line-height:1.5;font-weight:600;min-height:2.6em}
#sctl{max-width:1180px;margin:0 auto;display:flex;gap:8px;align-items:center}
#sctl button{flex:0 0 auto;min-width:46px;padding:6px 10px;border-radius:9px;border:1px solid #fff;background:#0b1015cc;color:#fff;font-size:18px}
#sbar{flex:1;display:flex;gap:3px;height:14px;cursor:pointer} #sbar i{display:block;height:100%;background:#ffffff40;border-radius:3px;position:relative;overflow:hidden} #sbar i b{position:absolute;inset:0;width:0;background:#f0c96a}
#snum{font-size:13px;white-space:nowrap;color:#cbd2d9}
#sstart,#send{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0b1015b8;padding:20px} #send[hidden],#sstart[hidden]{display:none}
.sbox{max-width:860px;background:#fbf7ee;color:#1f2933;border-radius:16px;padding:26px 30px;border:4px solid #f0c96a;text-align:center}
.sbox h1{font-size:clamp(22px,3.2vw,40px);margin:0 0 12px;line-height:1.35} .sbox p{font-size:clamp(15px,1.8vw,21px);line-height:1.6;margin:8px 0} .sbox .sm{font-size:clamp(13px,1.4vw,16px);color:#52606d}
.sbox button{margin-top:14px;padding:12px 26px;border-radius:12px;border:0;background:#b3261e;color:#fff;font-size:clamp(18px,2.2vw,26px);font-weight:800}`;
document.head.appendChild(st);
const $ = s => document.getElementById(s), bar = $('sbar');
function layout() {   // 量出最長一段字幕要幾行，字幕框固定那個高度；地圖畫面只用字幕列以上的空間
  const sc = $('scap'), keep = sc.textContent; sc.style.minHeight = '0'; let mh = 0; for (const s of SH) { sc.textContent = s.text; mh = Math.max(mh, sc.offsetHeight); } sc.textContent = keep; sc.style.minHeight = mh + 'px';
  window.SVH = $('sbot').offsetHeight; document.body.style.setProperty('--svh', window.SVH + 'px'); drawOverlay(); frame(); }
addEventListener('resize', () => setTimeout(layout, 50));
bar.innerHTML = SH.map(s => `<i style="flex:${s.dur}"><b></b></i>`).join('');
let cur = 0, shotT0 = 0;
ticks.length = 0;
const uiTick = () => { [...bar.children].forEach((el, i) => { el.firstChild.style.width = i < cur ? '100%' : i > cur ? '0' : `${Math.min(100, (clock - shotT0) / SH[cur].dur * 100)}%`; }); };
setInterval(uiTick, 200);
const setPlay = p => { paused = !p; $('splay').textContent = paused ? '▶' : '⏸'; };
let mapNow = 'none';
const ZIN = { az: 0, pol: 0.22, dist: 15, tx: bx(112.92), tz: bz(35.8) }, FTOP = { az: 0, pol: 0.12, dist: 150, tx: 0.5, tz: -1 }, FIELDBOX = [[112.74, 35.96], [113.1, 35.96], [113.1, 35.64], [112.74, 35.64]];
async function setup(i, jump) {   // 把畫面擺成第 i 段開始的樣子
  const s = SH[i], sw = s.map !== mapNow;
  if (sw && mapNow !== 'none' && !jump) { if (mapNow === 'big') { clearTags(); hlSet([{ pts: FIELDBOX, col: '#c0281e', steady: 1 }]); await camTo(ZIN, 2000); await wait(300); } else await camTo(FTOP, 1500); await fade(1); }
  clearTags(); hlSet([]);
  if (sw) { mapNow = s.map; if (s.map === 'big') resetField(); cam = jump ? { ...s.cam } : s.map === 'big' ? { ...ZIN } : { ...FTOP }; }
  sunTo(s.map === 'big');
  if (s.map === 'big') { PHASE = -1; paintBig(s.ph); } else setField(s.st, s);
  if (jump) cam = { ...s.cam };
  if ($('sfade').style.opacity === '1') await fade(0);
}
async function playFrom(i) {
  const tk = ++token; for (const w of [...waits, ...tweens]) { /* 舊的等待會在下一格被取消 */ }
  $('send').hidden = true; let jump = true;
  try {
    for (let k = i; k < SH.length; k++) {
      cur = k; shotT0 = clock; const s = SH[k];
      $('sch').textContent = s.ch; $('sdate').textContent = s.date; $('scap').textContent = s.text; $('snum').textContent = `${k + 1}／${SH.length}`;
      await setup(k, jump); jump = false; if (tk !== token) return;
      const t0 = clock, done = (async () => { const c = camTo(s.cam, 2200); if (s.run) await s.run(); await c; })();
      await done; const left = s.dur - (clock - t0); if (left > 0) await wait(left);
    }
    cur = SH.length; $('send').hidden = false; setPlay(false);
  } catch (e) { if (!(e instanceof Abort)) console.error(e); }
}
ui.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const a = b.dataset.s;
  if (a === 'start') { $('sstart').hidden = true; setPlay(true); playFrom(0); }
  else if (a === 'again') { setPlay(true); mapNow = 'none'; playFrom(0); }
  else if (a === 'play') setPlay(paused);
  else if (a === 'prev') { setPlay(true); playFrom(Math.max(0, Math.min(cur, SH.length) - 1)); }
  else if (a === 'next') { if (cur < SH.length - 1) { setPlay(true); playFrom(cur + 1); } } });
bar.addEventListener('click', e => { const r = bar.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; let acc = 0, i = 0; for (; i < SH.length - 1; i++) { acc += SH[i].dur / (TOTAL - 9000); if (f < acc) break; } setPlay(true); playFrom(i); });
addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); setPlay(paused); } else if (e.key === 'ArrowRight') ui.querySelector('[data-s=next]').click(); else if (e.key === 'ArrowLeft') ui.querySelector('[data-s=prev]').click(); });
// 開場：先建好形勢圖，鏡頭擺在第一段的位置
addEventListener('unhandledrejection', e => { if (e.reason instanceof Abort) e.preventDefault(); });
buildBig(); G.depot('rD'); G.depot('bD'); fieldLabels(); mapNow = 'big'; sunTo(true); layout(); cam = { ...CB0 }; $('sch').textContent = '揭曉';
requestAnimationFrame(t => { last = t; requestAnimationFrame(loop); });
window.STORY = { SH, TOTAL, playFrom, setPlay, get cur() { return cur; }, get clock() { return clock; } };
if (new URLSearchParams(location.search).get('sample')) { $('sstart').hidden = true; $('sch').textContent = BSN[BS]; $('scap').textContent = '開場地圖' + BSN[BS] + '（可以拖動畫面轉視角、滾輪縮放）'; $('sdate').textContent = '韓上黨歸趙之後'; PHASE = -1; paintBig(2); }
else if (new URLSearchParams(location.search).get('autoplay')) { $('sstart').hidden = true; setPlay(true); playFrom(+new URLSearchParams(location.search).get('from') || 0); }
})();
