import * as R from './rules.js?v=15';
import * as B from './bots.js?v=1';

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
// 網址 ?solo=red 或 ?solo=blue：一個人對電腦，不連網路資料庫，裁判由這一頁自己擔任
const SOLO = ['red', 'blue'].includes(params.get('solo')) ? params.get('solo') : '';
const role = SOLO || params.get('role');            // red | blue | ref | screen
let room = SOLO ? 'SOLO' : (params.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
const SIDE_NAME = { red: '紅軍', blue: '藍軍', ref: '裁判', screen: '投影' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const parse = v => (v == null ? null : typeof v === 'string' ? JSON.parse(v) : v);
const NN = n => R.NODES[n].name;
// 網址加 &local=1：同一台電腦、同一個瀏覽器的幾個視窗直接互通，不經過網路資料庫
const LOCAL = params.get('local') === '1';
const LQ = LOCAL ? '&local=1' : '';

// ====================== 同步層 ======================
// 連線狀態：顯示在畫面上方，出問題時一看就知道
function setNet(st, msg) {
  let d = document.getElementById('net');
  if (!d) { d = document.createElement('div'); d.id = 'net'; document.body.appendChild(d); }
  d.className = st;
  d.textContent = st === 'solo' ? '● 對電腦（不需網路）' : st === 'ok' ? '● 已連線' : st === 'off' ? '● 連線中斷，正在重連…' : '● 連線錯誤：' + (msg || '');
  clearTimeout(setNet._t); if (st === 'ok' || st === 'solo') setNet._t = setTimeout(() => d.classList.add('fade'), 2500);
}
async function makeBackend() {
  if (SOLO) {   // 對電腦：資料只放在這一頁的記憶體裡
    setNet('solo');
    const data = {}, subs = {};
    return {
      mode: 'solo',
      set: (p, v) => { data[p] = v ?? null; (subs[p] || []).slice().forEach(cb => cb(data[p])); return Promise.resolve(); },
      on: (p, cb) => { (subs[p] ||= []).push(cb); cb(data[p] ?? null); },
    };
  }
  const cfg = LOCAL ? null : window.FIREBASE_CONFIG;
  if (cfg) try {
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    const { getDatabase, ref, onValue, set } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js');
    const db = getDatabase(initializeApp(cfg));
    // 連線狀態燈
    onValue(ref(db, '.info/connected'), s => setNet(s.val() ? 'ok' : 'off'));
    return {
      mode: 'firebase',
      set: (p, v) => set(ref(db, `hong/${room}/${p}`), v ?? null),
      on: (p, cb) => onValue(ref(db, `hong/${room}/${p}`), s => cb(s.val()), e => setNet('err', e.message)),
    };
  } catch (e) {
    setNet('err', '無法載入連線程式：' + e.message);
    return null;
  }
  // 瀏覽器不准存資料（例如某些預覽視窗）時，改存在記憶體，只限這個視窗
  const mem = {};
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return k in mem ? mem[k] : null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
  };
  let bc = null; try { bc = new BroadcastChannel('hong-river'); } catch (e) { }
  const key = p => `hong:${room}:${p}`;
  const subs = {};
  const read = p => { const v = store.get(key(p)); if (v == null) return null; try { return JSON.parse(v); } catch (e) { return null; } };
  const fire = p => (subs[p] || []).forEach(cb => cb(read(p)));
  if (bc) bc.onmessage = e => { if (e.data && e.data.room === room) fire(e.data.p); };
  addEventListener('storage', e => { const pre = `hong:${room}:`; if (e.key && e.key.startsWith(pre)) fire(e.key.slice(pre.length)); });
  return {
    mode: 'local',
    set: (p, v) => { store.set(key(p), JSON.stringify(v ?? null)); try { bc?.postMessage({ room, p }); } catch (e) { } fire(p); return Promise.resolve(); },
    on: (p, cb) => { (subs[p] ||= []).push(cb); cb(read(p)); },
  };
}

// ====================== 首頁 ======================
if (!['red', 'blue', 'ref', 'screen'].includes(role) || (!room && role !== 'ref')) {
  document.getElementById('loading')?.remove();
  document.body.insertAdjacentHTML('beforeend', `
  <div id="home"><div class="card">
    <h1>無名之戰</h1><div class="muted">雙盲推演．紅軍渡河，藍軍守國</div>
    <p style="margin:16px 0 6px"><b>先自己試一局（對電腦）：</b></p>
    <div class="row"><a class="btn" href="?solo=red" style="flex:1;text-align:center;text-decoration:none;background:var(--red);color:#fff;border-color:var(--red)">我當紅軍</a>
    <a class="btn" href="?solo=blue" style="flex:1;text-align:center;text-decoration:none;background:var(--blue);color:#fff;border-color:var(--blue)">我當藍軍</a></div>
    <div class="muted" style="font-size:13px;margin-top:6px">電腦每局隨機換一種打法，而且只看得到它那一方看得見的部隊，和真人一樣。</div>
    <div class="hline"></div>
    <p><b>課堂對戰：</b>同學請掃描老師畫面上的 QR 碼。或輸入房號：</p>
    <input id="hroom" placeholder="房號（四碼）" maxlength="8" autocapitalize="characters">
    <div class="row"><button class="btn" id="hr" style="flex:1;background:var(--red);color:#fff;border-color:var(--red)">加入紅軍</button>
    <button class="btn" id="hb" style="flex:1;background:var(--blue);color:#fff;border-color:var(--blue)">加入藍軍</button></div>
    <div class="hline"></div>
    <button class="btn main" id="hk">我是老師：開一局新推演</button>
  </div></div>`);
  const go = r => { const code = $('#hroom').value.trim().toUpperCase(); if (!code) { $('#hroom').focus(); $('#hroom').placeholder = '請先輸入房號'; return; } location.search = `?role=${r}&room=${encodeURIComponent(code)}`; };
  $('#hr').onclick = () => go('red'); $('#hb').onclick = () => go('blue');
  $('#hk').onclick = () => { location.search = '?role=ref'; };
  await new Promise(() => { });   // 停在首頁，等使用者點選（不丟出錯誤）
}
if (role === 'ref' && !room) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  room = Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
  history.replaceState(null, '', `?role=ref&room=${room}${LQ}`);
}
document.body.classList.add('role-' + role);

// ====================== 立體場景（world.js） ======================
const THREE = window.THREE;
const COLORS = { red: '#b3261e', blue: '#1f4e9c' };
const VIEW_SIDE = role === 'blue' ? 'blue' : 'red';
bootScene();
const canvas = SCN.canvas;
const NODE_IDS = Object.keys(R.NODES);
const wp = id => { const n = RULES.NODES[id]; return new THREE.Vector3(n.x, Math.max(SCN.H(n.x, n.z), 0.05), n.z); };

// 點位名稱放在點位下方，才不會和部隊標籤疊在一起；與點位同名的地名不重複顯示
for (const k of NODE_IDS) { const L = SCN.NODE_MARK[k].lab; L.below = true; L.pos.y -= 2.0; SCN.NODE_MARK[k].ring.material.opacity = 0; }
{ const names = new Set(NODE_IDS.map(NN)); for (const L of SCN.labels) if (L.cls === 'place' && names.has(L.text)) L.show = false; }

// 鏡頭：紅軍從南往北看，藍軍從北往南看
const TH = VIEW_SIDE === 'blue' ? Math.PI : 0;
function focusNodes(ids, instant) {
  ids = ids.filter(n => R.NODES[n]);
  if (!ids.length) return;
  const ps = ids.map(wp);
  const xs = ps.map(p => p.x), zs = ps.map(p => p.z);
  const c = new THREE.Vector3((Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2);
  const wx = Math.max(...xs) - Math.min(...xs) + 40, wz = Math.max(...zs) - Math.min(...zs) + 30;
  const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  // 視角約 42 度、俯角固定：依畫面長寬算出剛好放得下的距離
  const r = Math.max(48, Math.min(300, Math.max(wz * 0.95, wx / aspect * 1.25)));
  SCN.flyOrbit({ target: new THREE.Vector3(c.x, 0, c.z), r, th: TH, ph: 0.85 }, instant);
}
function resetCamera(instant) { focusNodes(NODE_IDS, instant); }

// ---------- 部隊 ----------
// 步卒與戰車模型移植自《陣法立體版》。每個兵力單位畫 12 名步卒，每支部隊前面一乘將車（圖示，算法等同步兵）
const PER_UNIT = 12;
function infOffs(n, disorder) {
  const cols = Math.min(8, n), out = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), c = i % cols;
    const j = disorder ? 0.55 : 0.08, h = k => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return (v - Math.floor(v) - .5) * 2 * j; };
    out.push([(c - (inRow - 1) / 2) * 0.72 + h(1), -1.6 - r * 0.85 + h(2)]);
  }
  return out;
}
function tok(a, kind, animate) {
  const ch = a.side === 'red' ? '紅' : '藍';
  const weak = a.side === 'red' && a.state && a.state !== 'formed';
  const ghost = kind === 'ghost', fallen = kind === 'fallen';
  const label = ghost ? `${ch} ${a.units}？ 第${a.turn}回合目擊` : fallen ? `${ch} ${a.units} 潰散` : `${ch} ${a.units}${a.tag ? ' ' + a.tag : ''}${weak ? ' ' + R.STATE_LABEL[a.state] : ''}`;
  const trail = animate && !ghost && a.trail && a.trail.length > 1 ? a.trail : null;
  return {
    key: (ghost ? 'g' : 'a') + a.id, side: a.side, type: 'zinf_' + a.side, s: a.units * 100 + (weak ? 1 : 0), pos: { n: a.node },
    path: trail ? trail.slice(1, -1).map(n => ({ n })) : [], from: trail ? { n: trail[0] } : null,
    offs: infOffs(a.units * PER_UNIT, weak), extra: { type: 'zchr_' + a.side, offs: [[0, 1.4]] },
    label, labelCls: ghost ? 'ghost' : fallen ? 'ghost' : '', ghost, mine: a.side === VIEW_SIDE,
  };
}
// data: { armies, ghosts, fallen }；animate＝播放這回合的行軍（含戰敗退回、潰散的部隊先走到交戰點再消失）
let sceneGen = 0;
function syncScene(data, animate) {
  const gen = ++sceneGen;
  const live = [...data.armies.map(a => tok(a, 'live', animate)), ...(data.ghosts || []).map(a => tok(a, 'ghost', false))];
  const fallen = animate ? (data.fallen || []).map(a => tok(a, 'fallen', true)) : [];
  SCN.setUnits([...live, ...fallen], animate);
  if (fallen.length) setTimeout(() => { if (gen === sceneGen) SCN.setUnits(live.map(d => ({ ...d, path: [], from: null })), false); }, 3700);
}
function battleBursts(lines) {
  for (const t of lines) { const m = String(t).match(/^【(.+)之戰】/); if (!m) continue; const id = NODE_IDS.find(k => NN(k) === m[1]); if (id) SCN.battleFx(id, m[1] + '接戰'); }
}

// ---------- 點位標記與命令箭頭 ----------
const MK_COL = { here: '#ffd23f', move: '#2ee86b', attack: '#ff5a1f', idle: '#ffffff', red: '#ff4a3d', blue: '#4a9bff', both: '#f0c040' };
const markLayer = new THREE.Group(); SCN.scene.add(markLayer);
const arrowLayer = new THREE.Group(); SCN.scene.add(arrowLayer);
const bobbers = [], flows = [];
const clearLayer = L => L.children.slice().forEach(o => { L.remove(o); o.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); });
// map: { 點位: 'here' | 'move' | 'attack' | 'idle' | 'red' | 'blue' | 'both' }
function drawMarkers(map) {
  clearLayer(markLayer); bobbers.length = 0;
  for (const k of NODE_IDS) {
    const st = map[k], L = SCN.NODE_MARK[k].lab;
    L.show = !!st; L.must = st === 'here' || st === 'move' || st === 'attack'; L.prio = st === 'move' || st === 'attack' ? 7 : st === 'here' ? 6 : 5;
    if (L.d) L.d.className = 'lab node ' + (st || '');
    if (!st) continue;
    const p = wp(k), col = MK_COL[st], strong = st === 'here' || st === 'move' || st === 'attack';
    const g = new THREE.Group(); g.position.set(p.x, p.y + 0.35, p.z);
    const ringG = new THREE.RingGeometry(strong ? 3.4 : 3.0, strong ? 5.8 : 4.8, 48); ringG.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide, fog: false }));
    ring.renderOrder = 20; g.add(ring);
    // 深色外緣，讓圈在草地和油畫濾鏡上都看得清楚
    const rimG = new THREE.RingGeometry(strong ? 5.8 : 4.8, strong ? 6.5 : 5.4, 48); rimG.rotateX(-Math.PI / 2);
    const rim = new THREE.Mesh(rimG, new THREE.MeshBasicMaterial({ color: '#1d140c', transparent: true, opacity: 0.75, depthTest: false, side: THREE.DoubleSide, fog: false }));
    rim.renderOrder = 20; ring.add(rim);
    const discG = new THREE.CircleGeometry(strong ? 3.4 : 3.0, 40); discG.rotateX(-Math.PI / 2);
    const disc = new THREE.Mesh(discG, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: strong ? 0.28 : 0.12, depthTest: false, fog: false }));
    disc.renderOrder = 19; g.add(disc);
    if (st === 'move' || st === 'attack') {
      // 目標點上方浮動的菱形指標（不做直衝天際的光柱）
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(1.5), new THREE.MeshBasicMaterial({ color: col, depthTest: false, fog: false }));
      gem.scale.set(1, 1.6, 1); gem.position.y = 6; gem.renderOrder = 21; g.add(gem);
      bobbers.push({ gem, ring });
    }
    markLayer.add(g);
  }
  SCN.dirty();
}
// items: [{ from, to, side, strike }]
const arrowLabs = [];
function drawArrows(items) {
  clearLayer(arrowLayer); flows.length = 0;
  for (const L of arrowLabs.splice(0)) { L.d.remove(); const i = SCN.labels.indexOf(L); if (i >= 0) SCN.labels.splice(i, 1); }
  const flat = c => new THREE.MeshBasicMaterial({ color: c, depthTest: false, fog: false });
  for (const it of items) {
    if (!R.NODES[it.from] || !R.NODES[it.to]) continue;
    const A = wp(it.from), B = wp(it.to);
    const dir = B.clone().sub(A); dir.y = 0; const len = dir.length(); dir.normalize();
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const d0 = Math.min(3, len * 0.15), d1 = len - Math.min(7, len * 0.3);
      const t = i / 24, d = d0 + (d1 - d0) * t, x = A.x + dir.x * d, z = A.z + dir.z * d;
      pts.push(new THREE.Vector3(x, Math.max(SCN.H(x, z), 0.05) + 2.2 + Math.sin(t * Math.PI) * 3.5, z));
    }
    const col = it.strike ? MK_COL.attack : MK_COL[it.side];
    const g = new THREE.Group(), curve = new THREE.CatmullRomCurve3(pts);
    const edge = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 1.15, 8), flat('#ffffff')); edge.renderOrder = 22; g.add(edge);
    const body = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.8, 8), flat(col)); body.renderOrder = 23; g.add(body);
    const end = pts[pts.length - 1], dirE = end.clone().sub(pts[pts.length - 3]).normalize();
    const headE = new THREE.Mesh(new THREE.ConeGeometry(3.0, 6.0, 16), flat('#ffffff'));
    headE.position.copy(end); headE.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirE); headE.renderOrder = 22; g.add(headE);
    const head = new THREE.Mesh(new THREE.ConeGeometry(2.3, 5.0, 16), flat(col));
    head.position.copy(end).addScaledVector(dirE, 0.3); head.quaternion.copy(headE.quaternion); head.renderOrder = 23; g.add(head);
    const chev = [];
    for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.2, 10), flat('#ffffff')); c.renderOrder = 24; g.add(c); chev.push(c); }
    flows.push({ pts: curve.getPoints(80), chev });
    if (it.text) { const L = SCN.mkLabel(it.text, 'arrow ' + (it.strike ? 'strike' : it.side), 8, pts[14].clone()); L.must = true; L.d.style.display = 'none'; arrowLabs.push(L); }
    arrowLayer.add(g);
  }
  SCN.dirty();
}
(function anim(t) {
  requestAnimationFrame(anim);
  if (!bobbers.length && !flows.length) return;
  const s = t / 1000, up = new THREE.Vector3(0, 1, 0);
  for (const b of bobbers) { b.ring.scale.setScalar(1 + 0.12 * Math.sin(s * 4)); b.gem.position.y = 6 + Math.sin(s * 3) * 0.8; b.gem.rotation.y = s * 1.5; }
  for (const f of flows) f.chev.forEach((c, i) => {
    const u = (s * 0.35 + i / f.chev.length) % 1, k = Math.floor(u * (f.pts.length - 1));
    c.position.copy(f.pts[k]); c.quaternion.setFromUnitVectors(up, f.pts[Math.min(k + 1, f.pts.length - 1)].clone().sub(f.pts[Math.max(k - 1, 0)]).normalize());
  });
  SCN.dirty();
})(0);
// 棋盤上的每一條連線都畫成虛線：相鄰的點位一格可到（渡河的連線畫成藍白色）
{
  // 不被地形遮住、在兩種畫風都看得清楚：深色底線＋亮色虛線
  const mk = c => new THREE.MeshBasicMaterial({ color: c, fog: false, depthTest: false, transparent: true, opacity: 0.95 });
  const land = mk('#ffd76a'), ford = mk('#cfeaff'), under = mk('#2a1d10'); under.opacity = 0.55;
  for (const [a0, b0] of R.BOARD) {
    const A = wp(a0), B = wp(b0), L = Math.hypot(B.x - A.x, B.z - A.z), n = Math.max(4, Math.floor(L / 2.3));
    const wet = R.NODES[a0].kind === 'river' || R.NODES[b0].kind === 'river';
    const yaw = Math.atan2(B.x - A.x, B.z - A.z);
    for (let i = 2; i < n - 1; i++) {
      const t = i / n, x = A.x + (B.x - A.x) * t, z = A.z + (B.z - A.z) * t, y = Math.max(SCN.H(x, z), 0.05) + 0.2;
      const u = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, L / n + 0.05), under); u.position.set(x, y, z); u.rotation.y = yaw; u.renderOrder = 14; SCN.scene.add(u);
      if (i % 2) continue;
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 1.9), wet ? ford : land); m.position.set(x, y + 0.02, z); m.rotation.y = yaw; m.renderOrder = 15; SCN.scene.add(m);
    }
  }
}
const myNodes = side => NODE_IDS.filter(n => !(R.NODES[n].kind === 'camp' && R.NODES[n].side === side)).concat(side === 'red' ? ['S'] : ['H']);
const allNodeMarks = () => Object.fromEntries(NODE_IDS.map(n => [n, n === 'H' ? 'blue' : n === 'S' ? 'red' : R.NODES[n].side]));

let onNodeTap = null;
SCN.onNodeClick = n => { if (R.NODES[n]) onNodeTap?.(n); };

// ---------- 版面：地圖只佔面板以外的區域，面板不蓋住戰場 ----------
let lastW = 0, lastH = 0;
function resize() {
  const dock = $('#panel,#refbox,#screenbox');
  let w = innerWidth, h = innerHeight, dr = 0;
  if (dock && getComputedStyle(dock).display !== 'none' && !dock.classList.contains('mini')) {
    const r = dock.getBoundingClientRect();
    if (r.height >= innerHeight - 2 && r.width < innerWidth - 60) { dr = Math.round(r.width); w -= dr; } else h -= Math.round(r.height);
  }
  document.body.style.setProperty('--dockR', dr + 'px');
  window.LABEL_RESERVED = [[0, 0, w, 46]];
  if (w === lastW && h === lastH) return;
  lastW = w; lastH = h;
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  const lab = $('#labels'); lab.style.width = w + 'px'; lab.style.height = h + 'px';
  SCN.resize();
}
addEventListener('resize', resize);
const dockWatch = new ResizeObserver(() => resize());
let sty = 'B'; try { sty = localStorage.getItem('hong-style') || 'B'; } catch (e) { }
SCN.start(); if (sty === 'D') SCN.applyStyle('D');
resize(); resetCamera(true);
document.getElementById('loading')?.remove();

// ====================== 共用介面 ======================
function topBar(extra = '') {
  $('#top').innerHTML = `<span class="side ${role === 'red' || role === 'blue' ? role : 'ref'}">${SIDE_NAME[role]}</span>
    <span class="room">${SOLO ? '<b>對電腦</b>' : `房號 <b>${esc(room)}</b>`}</span><span class="grow"></span>${extra}
    <button id="sty">換畫風</button><button id="cam">全圖</button>`;
  $('#cam').onclick = () => resetCamera();
  $('#sty').onclick = () => { const k = document.body.dataset.style === 'B' ? 'D' : 'B'; SCN.applyStyle(k); try { localStorage.setItem('hong-style', k); } catch (e) { } };
}
function modal(html, onClose) {
  document.querySelectorAll('.modal').forEach(m => m.remove());
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="card">${html}<button class="btn main" style="margin-top:12px">知道了</button></div>`;
  m.querySelector('.btn.main').onclick = () => { m.remove(); onClose?.(); };
  document.body.appendChild(m);
}
function confirmBox(text, yes) {
  document.querySelectorAll('.modal').forEach(m => m.remove());
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="card"><p style="font-size:16px">${esc(text)}</p><div class="row" style="margin-top:12px"><button class="btn main" id="cy" style="flex:1;margin:0">確定</button><button class="btn" id="cn" style="flex:1;padding:12px">取消</button></div></div>`;
  m.querySelector('#cy').onclick = () => { m.remove(); yes(); };
  m.querySelector('#cn').onclick = () => m.remove();
  document.body.appendChild(m);
}
function toast(t, ms = 2200) {
  let d = $('#toast'); if (!d) { d = document.createElement('div'); d.id = 'toast'; document.body.appendChild(d); }
  d.textContent = t; d.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(() => d.style.display = 'none', ms);
}
function prestigeBar(p, max) {
  let h = '<span class="pbar">';
  for (let i = 0; i < max; i++) h += `<i class="${i < p ? (p <= max * 0.6 ? 'on low' : 'on') : ''}"></i>`;
  return h + `</span><b class="pnum ${p <= max * 0.6 ? 'low' : ''}">國君聲望 ${p}／${max}</b>`;
}
function logHtml(log) {
  return log.map(l => `<div class="log-turn">第 ${l.turn} 回合</div>${l.lines.map(x => `<p>${esc(x.t ?? x)}</p>`).join('')}`).join('') || '<p class="muted">尚無紀錄。</p>';
}
function orderText(raw, a) {
  const { movers, stay, regroup } = R.parseOrders(a, raw);
  if (!movers.length) return regroup ? '重新列陣' : '原地固守';
  const one = m => (m.type === 'strike' ? `出擊${NN(m.to)}` : `前往${NN(m.to)}`);
  if (movers.length === 1 && !stay) return one(movers[0]);
  return [...movers.map(m => `${m.count} 個單位${one(m)}`), ...(stay ? [`${stay} 個單位${regroup ? '重新列陣' : '留守'}`] : [])].join('；');
}
// 把一支部隊的命令變成地圖上的箭頭
function orderArrows(a, raw, side) {
  const { movers, stay } = R.parseOrders(a, raw), split = movers.length > 1 || stay > 0;
  return movers.map(m => ({ from: a.node, to: m.to, side, strike: m.type === 'strike', text: split ? `${m.count} 個單位` : '' }));
}
const stBadge = a => a.side === 'red' ? `<span class="badge ${a.state !== 'formed' ? 'warn' : ''}">${R.STATE_LABEL[a.state]}</span>` : '';
// 推演結束才揭曉是哪一場戰役
const REVEAL = `<div class="reveal"><h2>揭曉：這是泓之戰</h2>
  <p>西元前 638 年（魯僖公二十二年），楚國伐宋以救鄭，宋襄公迎戰於泓水。<b>紅軍是楚，藍軍是宋，藍軍國君就是宋襄公。</b></p>
  <p class="yw">「宋人既成列，楚人未既濟。司馬曰：『彼眾我寡，及其未既濟也，請擊之。』公曰：『不可。』既濟而未成列，又以告。公曰：『未可。』既陳而後擊之，宋師敗績。」（《左傳・僖公二十二年》）</p>
  <p class="muted">白話：宋軍已經列好陣，楚軍還沒渡完河。司馬子魚說：「敵眾我寡，趁他們還沒渡完，請下令攻擊。」襄公說：「不行。」楚軍渡完河還沒列陣，子魚又請戰，襄公說：「還不行。」等楚軍列好陣才進攻，宋軍大敗。</p>
  <p>想一想：剛才你們的藍軍在哪一刻出手？和宋襄公的選擇一樣嗎？如果「打贏」和「聲望滿分」只能選一個，你會選哪個？宋襄公又為什麼這樣選？</p></div>`;
// 須知的數字一律取自這一局的參數
function helpHtml(side, c) {
  const pct = Math.round(c.disorderFactor * 100);
  const common = `<p>• 每回合每支部隊可移動一格（一個圈到相鄰的圈）。</p>
    <p>• 下令：點部隊，面板會列出它能去的每個地方和「留在原地」，用＋－決定每個地方派幾個單位；派往兩處以上就是分兵。</p>
    <p>• 地圖像棋盤：虛線連著的兩個點位都相鄰，一回合走一格，可以互相支援。</p>
    <p>• 只看得到相距 ${c.sightRange} 格以內的敵軍；看不到不代表沒有。面板上的「戰場態勢」會提醒敵我的強弱。</p>
    <p>• ${SOLO ? '送出命令後，電腦同時下令並立刻結算，雙方<b>同時</b>行動。電腦也只看得到它那一方看得見的部隊。' : '送出命令後，要等老師結算，雙方才會<b>同時</b>行動。'}</p>
    <p>• 看地圖：手機一指拖動轉視角，兩指捏合縮放、兩指拖動平移、兩指扭轉旋轉；電腦左鍵轉視角、右鍵平移、滾輪縮放。按「我軍」「全圖」回到預設視角。</p>`;
  if (side === 'red') return `<h2>你是紅軍</h2>
    <p>你率紅軍 ${c.redUnits} 個單位自南方來，必須渡過南河。<b>任何一支部隊攻入藍軍本陣就獲勝。</b></p>${common}
    <p>• 站在渡口（河中）時戰力只剩 ${pct}%；登上北岸後也只有 ${pct}%，要按「重新列陣」原地停一回合才恢復。列陣時被攻擊，列陣會被打斷。</p>
    <p>• 在河中、或剛登岸還沒列陣就吃了敗仗，會被逐回南岸。</p>
    <p>• 藍軍也可以渡河來攻。藍軍在河中時，你站在南岸點可以「出擊」渡口打他。</p>
    <p>• 全軍覆沒、藍軍攻入你的營地，或第 ${c.maxTurns} 回合結束還沒攻入藍軍本陣，就算戰敗。折損多少不會直接判輸。</p>`;
  return `<h2>你是藍軍</h2>
    <p>你率藍軍 ${c.blueUnits} 個單位守國都，敵眾我寡。<b>消滅全部紅軍、攻入紅軍營地，或守到第 ${c.maxTurns} 回合結束，就獲勝。</b></p>${common}
    <p>• 紅軍在河中或上岸還沒列陣時，戰力只剩 ${pct}%，而你打這種敵人戰力 ×${c.strikeBonus}。站在河岸點可以「出擊」對岸渡口。</p>
    <p>• 你也可以渡河突擊南岸。但渡河中、登上南岸還沒列陣時，你同樣只有 ${pct}% 戰力，紅軍也能出擊渡口打你；吃了敗仗會被逐回北岸。</p>
    <p>• 紅軍列好陣後和你正面交戰，你多半打不過。</p>
    <p>• <b>聲望</b>：你是以諸侯盟主自居的國君，聲望滿分 ${c.prestige}。只要和還在渡河、或上岸還沒列陣的紅軍交戰（出擊渡口、走進他們所在的點位，或守在河岸等他們登岸撞上來），就算打贏，也會被諸侯議論不仁，每次交戰聲望 −${c.prestigeHit}。想保住聲望，就得在紅軍登岸前退開，等他們列好陣再戰。出擊撲空不扣。結算時同時看<b>戰果</b>與<b>聲望</b>。</p>`;
}

const be = await makeBackend();
if (!be) {
  document.getElementById('loading')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="modal"><div class="card"><h2>連不上網路資料庫</h2>
    <p>這台裝置載入不了連線程式，可能是網路不通，或學校網路擋住了 Google 的服務（gstatic.com、firebasedatabase.app）。</p>
    <p>請確認可以上網後重新整理。老師若只是要在同一台電腦上測試，可以在網址最後加上 <b>&amp;local=1</b>。</p></div></div>`);
  await new Promise(() => { });
}
if (be.mode === 'local') document.body.insertAdjacentHTML('beforeend', '<div id="banner">單機模式：只和同一個瀏覽器的視窗互通</div>');

let soloNew = () => { };
// ====================== 學生（紅／藍） ======================
if (role === 'red' || role === 'blue') {
  const side = role;
  topBar(`${SOLO ? '<button id="newb">重來</button>' : ''}<button id="logb">戰報</button><button id="helpb">規則</button><button id="mineb">我軍</button>`);
  if (SOLO) $('#newb').onclick = () => confirmBox('重新開一局？電腦會隨機換一種打法。', () => soloNew());
  $('#ui').innerHTML = '<div id="panel"><div class="muted">連線中…</div></div>';
  dockWatch.observe($('#panel'));
  // draft[部隊] = [{ n, type, to }]：這支部隊分成幾隊、每隊幾個單位、各自的命令；沒有紀錄＝整支固守
  let view = null, draft = {}, sel = null, submitted = null, pendingT = 0, helped = false, shownKey = '';
  const gTag = g => g.type === 'hold' ? '留守' : g.type === 'regroup' ? '列陣' : g.type === 'strike' ? `出擊${NN(g.to)}` : `往${NN(g.to)}`;

  const groups = a => draft[a.id] || [{ n: a.units, type: 'hold' }];
  const isSplit = a => groups(a).length > 1;
  const toOrders = () => {   // 送給裁判的格式
    const out = {};
    for (const a of view.mine) {
      const list = groups(a).filter(g => g.type !== 'hold').map(g => (g.type === 'regroup' ? { type: 'regroup' } : { type: g.type, to: g.to, count: g.n }));
      if (list.length) out[a.id] = list;
    }
    return out;
  };
  const fromOrders = orders => {   // 重新整理頁面後，把已送出的命令還原成分隊
    const d = {};
    for (const a of view.mine) {
      const { movers, stay, regroup } = R.parseOrders(a, orders?.[a.id]);
      if (!movers.length && !regroup) continue;
      d[a.id] = [...movers.map(m => ({ n: m.count, type: m.type, to: m.to })), ...(stay ? [{ n: stay, type: regroup ? 'regroup' : 'hold' }] : [])];
    }
    return d;
  };
  const gText = g => g.type === 'hold' ? '原地固守' : g.type === 'regroup' ? '重新列陣' : g.type === 'strike' ? `出擊${NN(g.to)}` : `前往${NN(g.to)}`;

  const reach = a => [a.node, ...R.legalOrders(null, a).filter(o => o.to).map(o => o.to)];
  const focusMine = instant => view && view.mine.length && focusNodes(view.mine.flatMap(reach), instant);
  const focusSel = () => { const a = view.mine.find(x => x.id === sel); if (a) focusNodes(reach(a)); };
  const showHelp = () => view && modal(helpHtml(side, view.cfg));
  $('#mineb').onclick = () => focusMine();
  $('#logb').onclick = () => view && modal(`<h2>戰報</h2>${logHtml(view.log)}`);
  $('#helpb').onclick = showHelp;

  // 地圖上的部隊：分了隊的部隊，每一隊各畫一個方陣並排，標上隊名
  function sceneData() {
    const mine = view.status !== 'playing' ? view.mine : view.mine.flatMap(a => !isSplit(a) ? [a] : groups(a).map((g, i) => ({ ...a, id: `${a.id}#${i}`, units: g.n, tag: gTag(g), trail: null })));
    return { armies: [...mine, ...view.enemies], ghosts: view.ghosts.map(gh => ({ ...gh, side: side === 'red' ? 'blue' : 'red' })), fallen: view.fallen };
  }
  let mini = false; try { mini = localStorage.getItem('hong-mini') === '1'; } catch (e) { }   // 面板收合
  const splitKey = () => (view.status === 'playing' ? view.mine.filter(isSplit).map(a => a.id + ':' + groups(a).map(g => g.n).join('/')).join(',') : '');

  be.on(`view/${side}`, v => {
    v = parse(v);
    if (!v || v.ver !== R.VERSION) { $('#panel').innerHTML = '<div class="muted">等待老師開局…（如果老師已經開局，請重新整理這個頁面）</div>'; resize(); return; }
    const prev = view; view = v;
    const first = !prev;
    const rewound = prev && (v.turn < prev.turn || (prev.status !== 'playing' && v.status === 'playing'));
    const advanced = prev && !rewound && (v.turn > prev.turn || (prev.status === 'playing' && v.status !== 'playing'));
    if (first || rewound || advanced) { draft = {}; sel = null; }
    if (submitted && submitted.turn === v.turn && v.status === 'playing' && !Object.keys(draft).length) draft = fromOrders(submitted.orders);
    shownKey = splitKey();
    syncScene(sceneData(), !!advanced);
    render();
    clearTimeout(pendingT);
    if (first) {
      focusMine(true);
      try { if (!localStorage.getItem(`hong-help-${side}-${room}`)) { localStorage.setItem(`hong-help-${side}-${room}`, '1'); helped = true; setTimeout(showHelp, 300); } } catch (e) { }
      if (!helped && v.status !== 'playing') modal(`<h2>${esc(v.result)}</h2>${logHtml(v.log.slice(-1))}${REVEAL}`);
    } else if (rewound) {
      document.querySelectorAll('.modal').forEach(m => m.remove());
      toast(SOLO ? '新的一局開始了' : '老師已重新開局或回到上一回合'); focusMine();
    } else if (advanced) {
      const rep = v.log.filter(l => l.turn === prev.turn), lines = rep.flatMap(l => l.lines);
      const sit = v.status === 'playing' ? R.situation(v, side).filter(x => x.kind !== 'info' || /已成列/.test(x.t)) : [];
      const sitBox = sit.length ? `<div class="sit"><b>戰場態勢</b>${sit.map(x => `<div class="s ${x.kind}">${esc(x.t)}</div>`).join('')}</div>` : '';
      const battle = lines.some(t => /之戰】|潰散/.test(t)) || sit.some(x => x.kind === 'danger' || x.kind === 'chance');
      setTimeout(() => battleBursts(lines), 1500);
      // 先讓大家看完行軍，再跳出戰報，不擋住戰場
      if (v.status !== 'playing') pendingT = setTimeout(() => modal(`<h2>${esc(v.result)}</h2><p class="muted">地圖上已顯示雙方全部位置。</p>${logHtml(rep)}${REVEAL}`), 3900);
      else if (battle) pendingT = setTimeout(() => modal(`<h2>第 ${prev.turn} 回合戰報</h2>${logHtml(rep)}${sitBox}`, () => focusMine()), 3900);
      else { toast(`第 ${prev.turn} 回合：${lines.find(t => !/分兵/.test(t)) || '沒有發現敵軍'}`, 3200); pendingT = setTimeout(() => focusMine(), 2600); }
    }
  });
  be.on(`orders/${side}`, v => {
    submitted = parse(v);
    if (view && view.status === 'playing' && submitted && submitted.turn === view.turn && !Object.keys(draft).length) draft = fromOrders(submitted.orders);
    render();
  });

  const tidy = a => {   // 整支都固守就不用記
    const gs = draft[a.id];
    if (gs && gs.length === 1 && gs[0].type === 'hold') delete draft[a.id];
  };
  // ---------- 兵力分配：每個去處一列，留在原地是蓄水池 ----------
  const okey = o => o.type === 'move' || o.type === 'strike' ? o.type + ':' + o.to : 'stay';
  function alloc(a) {   // 由目前草稿算出：每個去處幾個單位、留守幾個、留守方式
    const m = {}; let stay = a.units, stayType = 'hold';
    for (const g of groups(a)) { if (g.type === 'move' || g.type === 'strike') { m[okey(g)] = (m[okey(g)] || 0) + g.n; stay -= g.n; } else if (g.type === 'regroup') stayType = 'regroup'; }
    return { m, stay, stayType };
  }
  function writeAlloc(a, m, stayType) {
    const gs = []; let used = 0;
    for (const o of R.legalOrders(null, a)) { if (o.type !== 'move' && o.type !== 'strike') continue; const n = m[okey(o)] || 0; if (n > 0) { gs.push({ n, type: o.type, to: o.to }); used += n; } }
    const stay = a.units - used; if (stay > 0) gs.push({ n: stay, type: stayType });
    if (!gs.length || (gs.length === 1 && gs[0].type === 'hold')) delete draft[a.id]; else draft[a.id] = gs;
  }
  function addTo(a, key, d) {   // 某個去處加減一個單位，多的從留守撥、少的回到留守
    const { m, stay, stayType } = alloc(a);
    if (d > 0 && stay < 1) { toast('留在原地的兵力已經派完了；要先從別的去處減少'); return; }
    const n = (m[key] || 0) + d; if (n < 0) return;
    m[key] = n; writeAlloc(a, m, stayType); render();
  }
  function allTo(a, key) {   // 全部派往某處（或全部留下）
    const { stayType } = alloc(a); const m = {}; if (key !== 'stay') m[key] = a.units; writeAlloc(a, m, stayType); render();
  }
  function setStay(a, type) { const { m } = alloc(a); writeAlloc(a, m, type); render(); }

  onNodeTap = n => {
    if (!view || view.status !== 'playing') return;
    const sa = view.mine.find(x => x.id === sel);
    const o = sa && R.legalOrders(null, sa).find(x => x.to === n);
    if (o) { const { m } = alloc(sa); if (Object.values(m).some(v => v > 0) && !m[okey(o)]) addTo(sa, okey(o), 1); else allTo(sa, okey(o)); return; }
    const mine = view.mine.find(x => x.node === n);
    if (mine) { sel = mine.id; render(); focusSel(); return; }
    sel = null; render();
  };

  function render() {
    if (!view) return;
    const playing = view.status === 'playing';
    const sub = playing && submitted && submitted.turn === view.turn;
    const changed = sub && JSON.stringify(toOrders()) !== JSON.stringify(fromThenTo(submitted.orders));
    const sa = playing ? view.mine.find(a => a.id === sel) : null;
    // 分隊有變動時，重畫地圖上的部隊（不播動畫）
    const key = splitKey();
    if (key !== shownKey) { shownKey = key; syncScene(sceneData(), false); }
    // 地圖標記
    const mk = {};
    if (playing) {
      for (const n of myNodes(side)) mk[n] = 'idle';
      for (const a of view.mine) mk[a.node] = 'here';
      if (sa) for (const o of R.legalOrders(null, sa)) if (o.to) mk[o.to] = o.type === 'strike' ? 'attack' : 'move';
    } else Object.assign(mk, allNodeMarks());
    drawMarkers(mk);
    drawArrows(playing ? view.mine.flatMap(a => groups(a).map((g, i) => g.to ? { from: a.node, to: g.to, side, strike: g.type === 'strike', text: isSplit(a) ? `${g.n}` : '' } : null).filter(Boolean)) : []);
    // 面板
    const c = view.cfg;
    const tog = `<button class="tog" id="tog">${mini ? '展開' : '收合'}</button>`;
    let h = `<div class="phead"><b>第 ${view.turn}／${c.maxTurns} 回合</b><span class="muted">${side === 'red' ? `我軍折損 ${view.lost.red}` : `我軍折損 ${view.lost.blue}，紅軍折損 ${view.lost.red}`}</span>${tog}</div>`;
    if (view.prestige != null) h += `<div class="prest">${prestigeBar(view.prestige, c.prestige)}</div>`;
    if (!playing) {
      h = h.replace(tog, ''); $('#panel').classList.remove('mini');
      h += `<p class="result"><b>${esc(view.result)}</b></p>`;
      if (SOLO && view.botName) h += `<p class="muted" style="margin:4px 0">電腦這一局的打法：<b>${esc(view.botName)}</b></p>`;
      h += `<button class="btn main" id="again">看結果與揭曉</button>`;
      if (SOLO) h += `<button class="btn" id="again2" style="width:100%;margin-top:8px">再來一局</button>`;
      $('#panel').innerHTML = h; resize();
      if (SOLO) $('#again2').onclick = () => soloNew();
      $('#again').onclick = () => modal(`<h2>${esc(view.result)}</h2>${logHtml(view.log.slice(-1))}${REVEAL}`);
      return;
    }
    // 戰場態勢：依看得見的敵我位置與還沒送出的命令
    const moves = view.mine.flatMap(a => groups(a).filter(g => g.to && g.type === 'move').map(g => ({ from: a.node, to: g.to, n: g.n })));
    const sit = R.situation(view, side, moves);
    const sitHtml = list => list.length ? `<div class="sit"><b>戰場態勢</b>${list.map(x => `<div class="s ${x.kind}">${esc(x.t)}</div>`).join('')}</div>` : '';
    if (mini) {
      h += sitHtml(sit.filter(x => x.kind === 'danger' || x.kind === 'order').slice(0, 2));
      h += `<button class="btn main ${sub && !changed ? 'sent' : ''}" id="send">${!sub ? '送出本回合命令' : changed ? '命令有修改：重新送出' : '✓ 已送出（可修改後再送）'}</button>`;
      $('#panel').innerHTML = h; $('#panel').classList.add('mini'); resize(); bindPanel(); return;
    }
    $('#panel').classList.remove('mini');
    h += sitHtml(sit);
    h += '<div class="chips">';
    for (const a of view.mine) {
      const gs = groups(a);
      const ord = gs.length === 1 ? `命令：${gText(gs[0])}` : gs.map(g => `${gText(g)} ${g.n}`).join('、');
      h += `<div class="chip ${a.id === sel ? 'sel' : ''}" data-id="${a.id}"><b>${NN(a.node)}</b>　${a.units} 單位${stBadge(a)}${gs.length > 1 ? `<span class="badge split">分 ${gs.length} 路</span>` : ''}<br><span class="ord">${ord}</span></div>`;
    }
    if (!view.mine.length) h += '<span class="muted">你已沒有部隊。</span>';
    h += '</div>';
    if (sa) {
      const { m, stay, stayType } = alloc(sa);
      const row = (key, label, n, extra, cls) => `<div class="arow2 ${n > 0 ? 'on' : ''} ${cls || ''}"><span class="dst">${label}</span><button class="pm" data-k="${key}" data-d="-1" ${n > 0 && key !== 'stay' ? '' : 'disabled'}>－</button><b class="tn">${n}</b><button class="pm" data-k="${key}" data-d="1" ${key !== 'stay' && stay > 0 ? '' : 'disabled'}>＋</button><button class="all" data-k="${key}">${n === sa.units ? '✓ 全部' : '全部'}</button>${extra || ''}</div>`;
      h += `<div class="teamhead"><b>${NN(sa.node)}的 ${sa.units} 個單位要去哪裡？</b></div><div class="alloc">`;
      const canRe = R.legalOrders(null, sa).some(o => o.type === 'regroup');
      const stayLabel = canRe ? `留在原地・<button class="st ${stayType === 'hold' ? 'on' : ''}" data-st="hold">固守</button><button class="st ${stayType === 'regroup' ? 'on' : ''}" data-st="regroup">重新列陣</button>` : '留在原地固守';
      for (const o of R.legalOrders(null, sa)) {
        if (o.type !== 'move' && o.type !== 'strike') continue;
        const k = okey(o);
        h += row(k, o.type === 'strike' ? `出擊 ${NN(o.to)}<small>（打完回原地${side === 'blue' ? `；打到紅軍聲望 −${c.prestigeHit}` : ''}）</small>` : R.NODES[o.to].kind === 'river' && R.bankOf(sa.node) !== 'W' ? `渡河 → ${NN(o.to)}` : `→ ${NN(o.to)}`, m[k] || 0, '', o.type === 'strike' ? 'strike' : '');
      }
      h += row('stay', stayLabel, stay, '', 'stay');
      h += '</div><div class="muted hint">按＋把兵力從「留在原地」撥過去；撥到兩處以上就是分兵。也可以直接點地圖上的綠圈。</div>';
    } else if (view.mine.length) h += '<div class="muted hint">點部隊（上面的卡片，或地圖上的黃圈）下令。白圈是你能走的點位，綠圈是這支部隊現在能去的地方。</div>';
    h += `<button class="btn main ${sub && !changed ? 'sent' : ''}" id="send">${!sub ? '送出本回合命令' : changed ? '命令有修改：重新送出' : '✓ 已送出（可修改後再送）'}</button>`;
    if (sub && !changed) h += SOLO ? '<div class="waitnote">電腦正在下令…</div>' : '<div class="waitnote">命令已送達。<b>老師結算後，雙方部隊才會同時行動</b>，在那之前部隊會留在原地。</div>';
    $('#panel').innerHTML = h;
    resize(); bindPanel();
  }
  function bindPanel() {
    const playing = view.status === 'playing'; const sa = playing ? view.mine.find(a => a.id === sel) : null;
    const P = $('#panel');
    $('#tog').onclick = () => { mini = !mini; try { localStorage.setItem('hong-mini', mini ? '1' : '0'); } catch (e) { } render(); };
    P.querySelectorAll('.chip').forEach(el => el.onclick = () => { if (sel === el.dataset.id) sel = null; else { sel = el.dataset.id; } render(); if (sel) focusSel(); else focusMine(); });
    P.querySelectorAll('.alloc .pm').forEach(el => el.onclick = () => addTo(sa, el.dataset.k, +el.dataset.d));
    P.querySelectorAll('.alloc .all').forEach(el => el.onclick = () => allTo(sa, el.dataset.k));
    P.querySelectorAll('.alloc .st').forEach(el => el.onclick = () => setStay(sa, el.dataset.st));
    $('#send').onclick = async () => {
      const turn = view.turn, orders = toOrders();
      try { await be.set(`orders/${side}`, JSON.stringify({ turn, orders, at: Date.now() })); sel = null; render(); toast('✓ 命令已送出'); focusMine(); }
      catch (e) { toast('送出失敗，請檢查網路後再試一次', 4000); }
    };
  }
  // 已送出的命令換成同一種寫法，才能和目前的草稿比較
  function fromThenTo(orders) { const keep = draft; draft = fromOrders(orders); const out = toOrders(); draft = keep; return out; }
}

// ====================== 一個人對電腦：這一頁自己當裁判 ======================
if (SOLO) {
  const me = SOLO, foe = me === 'red' ? 'blue' : 'red';
  let g = null, bot = null, busy = false, gen = 0;
  const publish = () => { const v = R.viewFor(g, me); if (g.status !== 'playing') v.botName = bot.name; return be.set(`view/${me}`, JSON.stringify(v)); };
  soloNew = async () => { gen++; busy = false; g = R.newGame(); bot = B.newBot(foe); await publish(); await be.set(`orders/${me}`, null); };
  be.on(`orders/${me}`, v => {
    const o = parse(v);
    if (!o || !g || busy || o.turn !== g.turn || g.status !== 'playing') return;
    busy = true; const my = gen;
    setTimeout(async () => {   // 稍等一下再結算，像是電腦在想
      if (my !== gen) return;
      g = R.resolveTurn(g, { ...(o.orders || {}), ...bot.order(g) });
      busy = false;
      await publish(); await be.set(`orders/${me}`, null);
    }, 700);
  });
  soloNew();
}

// ====================== 裁判 ======================
if (role === 'ref') {
  topBar('<button id="hide">收合面板</button>');
  $('#ui').innerHTML = '<div id="refbox"></div>';
  dockWatch.observe($('#refbox')); resize(); resetCamera(true);
  let game = null, shown = null, ord = { red: null, blue: null }, hist = [], showQR = true, autoRes = false, busy = false, autoT = 0;
  try { autoRes = localStorage.getItem('hong-auto') === '1'; } catch (e) { }
  $('#hide').onclick = () => { const b = $('#refbox'), off = b.style.display === 'none'; b.style.display = off ? '' : 'none'; $('#hide').textContent = off ? '收合面板' : '顯示面板'; resize(); };

  // 直接打開 HTML 檔（file://）時，手機掃不到老師電腦裡的檔案：條碼一律指向網路版
  const base = /^https?:$/.test(location.protocol) ? location.href.split('?')[0] : 'https://op06dhans-eng.github.io/hong-river-20261117/';
  const link = r => `${base}?role=${r}&room=${room}${LQ}`;
  const qr = txt => { const q = qrcode(0, 'M'); q.addData(txt); q.make(); return q.createSvgTag({ cellSize: 3, margin: 1 }); };

  async function publish(g, pushHist = true) {
    if (pushHist && game) hist = [...hist, game].slice(-30);
    game = g;
    await be.set('history', JSON.stringify(hist));
    await be.set('view/red', JSON.stringify(R.viewFor(g, 'red')));
    await be.set('view/blue', JSON.stringify(R.viewFor(g, 'blue')));
    await be.set('view/public', JSON.stringify(R.publicView(g)));
    await be.set('full', JSON.stringify(g));
  }
  be.on('history', v => { hist = parse(v) || []; });
  let started = false;
  be.on('full', v => {
    v = parse(v);
    if (!v && !started) { started = true; publish(R.newGame(), false); return; }
    started = true;
    if (!v) return;
    if (v.ver !== R.VERSION) { toast('這個房號留有舊版的戰局，已自動重新開局', 4000); restart({}); return; }
    game = v;
    const advanced = shown && v.log.length > shown.log.length;
    syncScene({ armies: v.armies, fallen: v.fallen }, !!advanced);
    if (advanced) { const lines = v.log.at(-1).lines.map(x => x.t); setTimeout(() => battleBursts(lines), 1500); }
    shown = v;
    render();
  });
  be.on('orders/red', v => { ord.red = parse(v); render(); });
  be.on('orders/blue', v => { ord.blue = parse(v); render(); });

  function cur(s) { return game && ord[s] && ord[s].turn === game.turn ? ord[s] : null; }
  async function resolve() {
    if (busy || !game || game.status !== 'playing') return;
    busy = true; clearTimeout(autoT);
    try { await publish(R.resolveTurn(game, { ...(cur('red')?.orders || {}), ...(cur('blue')?.orders || {}) })); }
    catch (e) { toast('結算失敗：' + e.message, 5000); }
    busy = false; render();
  }
  async function restart(opts) {
    hist = []; clearTimeout(autoT);
    await be.set('orders/red', null); await be.set('orders/blue', null);
    shown = null;
    await publish(R.newGame(opts), false);
    toast('已重新開局');
  }

  function render() {
    if (!game) return;
    const playing = game.status === 'playing', c = game.cfg;
    drawMarkers(allNodeMarks());
    const arrows = [];
    for (const s of ['red', 'blue']) {
      const o = playing && cur(s); if (!o) continue;
      for (const [id, x] of Object.entries(o.orders || {})) { const a = game.armies.find(y => y.id === id && y.side === s); if (a) arrows.push(...orderArrows(a, x, s)); }
    }
    drawArrows(arrows);
    const armyList = s => game.armies.filter(a => a.side === s).map(a => {
      const o = cur(s)?.orders?.[a.id];
      return `<div class="arow"><b>${NN(a.node)}</b> ${a.units} 單位${stBadge(a)}${playing ? `<span class="ord">${cur(s) ? orderText(o, a) : '尚未下令'}</span>` : ''}</div>`;
    }).join('') || '<div class="muted">已無部隊</div>';
    const both = cur('red') && cur('blue');
    let h = `<div class="row" style="justify-content:space-between"><b style="font-size:18px">第 ${game.turn}／${c.maxTurns} 回合</b><span class="muted">紅軍折損 ${game.lost.red}　藍軍折損 ${game.lost.blue}</span></div>
      <div class="prest">${prestigeBar(game.prestige, c.prestige)}</div>`;
    if (!playing) h += `<p class="result"><b>${esc(game.result)}</b></p>`;
    h += `<h4>學生入口　房號 ${esc(room)} <button class="btn sm" id="qrt">${showQR ? '隱藏 QR 碼' : '顯示 QR 碼'}</button></h4>`;
    if (showQR) h += `<div class="qrs"><div>${qr(link('red'))}<br><b style="color:var(--red)">紅軍</b></div><div>${qr(link('blue'))}<br><b style="color:var(--blue)">藍軍</b></div><div>${qr(link('screen'))}<br><b>投影畫面</b></div></div>`;
    if (playing) h += `<div class="stat"><span class="${cur('red') ? 'ok' : 'wait'}">紅軍${cur('red') ? '已下令' : '尚未下令'}</span><span class="${cur('blue') ? 'ok' : 'wait'}">藍軍${cur('blue') ? '已下令' : '尚未下令'}</span></div>`;
    h += `<h4 style="color:var(--red)">紅軍</h4>${armyList('red')}<h4 style="color:var(--blue)">藍軍</h4>${armyList('blue')}`;
    if (playing) h += `<button class="btn main" id="res">${both ? '結算本回合' : '結算本回合（未下令的一方原地固守）'}</button>
      <label class="auto"><input type="checkbox" id="autoR" ${autoRes ? 'checked' : ''}> 雙方都送出命令後，3 秒自動結算</label>`;
    h += `<div class="row" style="margin-top:8px">${hist.length ? '<button class="btn" id="undo">回上一回合</button>' : ''}<button class="btn" id="new">重新開局</button><button class="btn" id="lg">完整戰報</button></div>`;
    const L = R.LIMITS, inp = (id, k, step = 1) => `<input id="${id}" type="number" step="${step}" value="${c[k]}" min="${L[k][0]}" max="${L[k][1]}">`;
    h += `<details id="cfg"><summary>參數設定（按「套用並重新開局」才生效）</summary>
      <div class="count">紅軍兵力 ${inp('sRed', 'redUnits')} 個單位</div>
      <div class="count">藍軍兵力 ${inp('sBlue', 'blueUnits')} 個單位</div>
      <div class="count">回合上限 ${inp('sMax', 'maxTurns')} 回合</div>
      <div class="count">擊其不整加成 ×${inp('sBonus', 'strikeBonus', 0.25)}</div>
      <div class="count">發現距離 ${inp('sSight', 'sightRange')} 格</div>
      <div class="count">聲望每次扣 ${inp('sPH', 'prestigeHit')} 點</div>
      <button class="btn" id="apply">套用並重新開局</button>
      <div class="muted">學生手機上的規則說明會自動跟著這些數字改。</div></details>
      <div class="muted legend">地圖：虛線相連的點位一回合可到；紅圈＝紅軍營地，藍圈＝藍軍本陣，金圈＝一般點位。</div>`;
    const last = game.log.at(-1);
    if (last) h += `<h4>最近戰報</h4>${logHtml([last])}`;
    if (!playing) h += REVEAL;
    const open = $('#cfg')?.open, sc = $('#refbox').scrollTop;
    $('#refbox').innerHTML = h;
    if (open) $('#cfg').open = true;
    $('#refbox').scrollTop = sc;
    resize();
    $('#qrt').onclick = () => { showQR = !showQR; render(); };
    $('#lg').onclick = () => modal(`<h2>完整戰報</h2>${logHtml(game.log)}`);
    if ($('#res')) $('#res').onclick = () => (both ? resolve() : confirmBox('還有一方沒下令，沒下令的部隊會原地固守。確定結算？', resolve));
    const ar = $('#autoR'); if (ar) ar.onchange = () => { autoRes = ar.checked; try { localStorage.setItem('hong-auto', autoRes ? '1' : '0'); } catch (e) { } render(); };
    clearTimeout(autoT);
    if (autoRes && both && playing && !busy) { const t0 = game.turn; autoT = setTimeout(() => { if (game.turn === t0 && cur('red') && cur('blue')) resolve(); }, 3000); }
    if ($('#undo')) $('#undo').onclick = () => confirmBox('回到上一回合的局面？雙方這回合已送出的命令會清掉。', async () => {
      if (!hist.length) return;
      const prev = hist[hist.length - 1]; hist = hist.slice(0, -1); shown = null;
      await be.set('orders/red', null); await be.set('orders/blue', null);
      await publish(prev, false); toast('已回到上一回合');
    });
    $('#new').onclick = () => confirmBox('重新開局？目前的戰局會清除，參數維持這一局的設定。', () => restart(c));
    $('#apply').onclick = () => {
      const n = id => Number($(id).value);
      confirmBox('套用新參數並重新開局？目前的戰局會清除。', () => restart({ redUnits: n('#sRed'), blueUnits: n('#sBlue'), maxTurns: n('#sMax'), strikeBonus: n('#sBonus'), sightRange: n('#sSight'), prestigeHit: n('#sPH') }));
    };
  }
}

// ====================== 投影畫面 ======================
if (role === 'screen') {
  topBar('');
  $('#ui').innerHTML = '<div id="screenbox"></div>';
  dockWatch.observe($('#screenbox')); resize(); resetCamera(true);
  let pub = null, shown = null, ord = { red: null, blue: null };
  be.on('view/public', v => {
    pub = parse(v);
    if (pub && pub.ver !== R.VERSION) pub = null;
    if (pub) {
      const advanced = shown && pub.log.length > shown.log.length;
      syncScene({ armies: pub.armies, fallen: pub.fallen }, false);
      if (advanced) battleBursts(pub.log.at(-1).lines);
      shown = pub;
    }
    render();
  });
  be.on('orders/red', v => { ord.red = parse(v); render(); });
  be.on('orders/blue', v => { ord.blue = parse(v); render(); });
  function render() {
    if (!pub) { $('#screenbox').innerHTML = '<div class="muted">等待老師開局…</div>'; resize(); return; }
    const playing = pub.status === 'playing', c = pub.cfg;
    drawMarkers(allNodeMarks());
    const ok = s => ord[s] && ord[s].turn === pub.turn;
    let h = playing
      ? `<div class="big">第 ${pub.turn}／${c.maxTurns} 回合</div><div class="stat"><span class="${ok('red') ? 'ok' : 'wait'}">紅軍${ok('red') ? '已下令' : '思考中'}</span><span class="${ok('blue') ? 'ok' : 'wait'}">藍軍${ok('blue') ? '已下令' : '思考中'}</span></div>
         <div class="muted">戰場上的兵力只在各隊手機上顯示。紅軍折損 ${pub.lost.red}，藍軍折損 ${pub.lost.blue}。</div>`
      : `<div class="big">${esc(pub.result)}</div><div class="prest">${prestigeBar(pub.prestige, c.prestige)}</div><div class="muted">雙方全部部隊已揭曉。</div>`;
    h += `<div class="muted legend">地圖：虛線相連的點位一回合可到；紅圈＝紅軍營地，藍圈＝藍軍本陣，金圈＝一般點位。</div>`;
    if (pub.log.length) h += logHtml(playing ? pub.log.slice(-1) : pub.log);
    if (!playing) h += REVEAL;
    $('#screenbox').innerHTML = h;
    resize();
  }
}
