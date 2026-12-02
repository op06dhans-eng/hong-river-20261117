// 無名之戰（二）．糧道 —— 棋盤版：部隊在地圖上移動，站上敵人的糧道就是斷糧
import * as R from './rules.js?v=17';
import { boardSvg, playEvents } from './map.js?v=22';
import * as B from './bots.js?v=17';

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const SOLO = ['red', 'blue'].includes(params.get('solo')) ? params.get('solo') : '';
const role = SOLO || params.get('role');                       // red | blue | ref | screen
let room = SOLO ? 'SOLO' : (params.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
const LOCAL = params.get('local') === '1', LQ = LOCAL ? '&local=1' : '';
const SN = { red: '紅軍', blue: '藍軍' }, OTHER = { red: 'blue', blue: 'red' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const parse = v => { if (v == null) return null; if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch (e) { return null; } };
const f = R.fmt, cnt = u => (u ? u.inf + u.cav : 0);
const app = $('#app'), bar = $('#bar');

function toast(msg, color) {
  const t = $('#toast'); t.textContent = msg; t.style.background = color || 'var(--ok)'; t.style.display = 'block';
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.style.display = 'none'), 2600);
}
function setNet(st, msg) {
  const d = $('#net'); d.className = st;
  d.textContent = st === 'ok' ? '● 已連線' : st === 'local' ? '● 單機測試' : st === 'solo' ? '● 對電腦' : st === 'off' ? '● 連線中斷，重連中…' : '● 連線錯誤：' + (msg || '');
}

// ====================== 同步層 ======================
function memBackend() {
  const data = {}, subs = {};
  return { set: (p, v) => { data[p] = v == null ? null : JSON.parse(JSON.stringify(v)); (subs[p] || []).slice().forEach(cb => cb(data[p])); return Promise.resolve(); },
    on: (p, cb) => { (subs[p] ||= []).push(cb); cb(data[p] ?? null); } };
}
async function makeBackend() {
  if (SOLO) { setNet('solo'); return memBackend(); }
  const cfg = LOCAL ? null : window.FIREBASE_CONFIG;
  if (cfg) try {
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    const { getDatabase, ref, onValue, set } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js');
    const db = getDatabase(initializeApp(cfg));
    onValue(ref(db, '.info/connected'), s => setNet(s.val() ? 'ok' : 'off'));
    const P = p => ref(db, `hong/LD_${room}/${p}`);
    return {
      set: (p, v) => set(P(p), v == null ? null : JSON.stringify(v)).catch(e => setNet('err', e.message)),
      on: (p, cb) => onValue(P(p), s => cb(parse(s.val())), e => setNet('err', e.message)),
    };
  } catch (e) { setNet('err', '無法載入連線程式'); return null; }
  setNet('local');
  const mem = {};
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return k in mem ? mem[k] : null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
  };
  let bc = null; try { bc = new BroadcastChannel('liangdao'); } catch (e) { }
  const pre = `liangdao:${room}:`, subs = {};
  const read = p => parse(store.get(pre + p));
  const fire = p => (subs[p] || []).forEach(cb => cb(read(p)));
  if (bc) bc.onmessage = e => { if (e.data && e.data.room === room) fire(e.data.p); };
  addEventListener('storage', e => { if (e.key && e.key.startsWith(pre)) fire(e.key.slice(pre.length)); });
  return {
    set: (p, v) => { store.set(pre + p, JSON.stringify(v ?? null)); try { bc?.postMessage({ room, p }); } catch (e) { } fire(p); return Promise.resolve(); },
    on: (p, cb) => { (subs[p] ||= []).push(cb); cb(read(p)); },
  };
}
// 電腦對手
const SOLO_PLANS = Object.keys(B.PLANS).filter(k => !k.startsWith('正面強攻') && !k.startsWith('龜縮'));
function newBot(any) { const names = any ? Object.keys(B.PLANS) : SOLO_PLANS, name = names[Math.floor(Math.random() * names.length)], fn = B.makeBot(B.PLANS[name]), mem = {}; return { name, order: (g, s) => fn(R.viewFor(g, s), mem) }; }
// 字幕與演出控制
async function runPlayback(box, capEl, lines, label, draw, nm = s => SN[s], lab = R.nodeName, opt = {}) {
  const ctl = { stop: false, manual: !!opt.manual, _res: null, wait(ms) { return new Promise(r => { if (ctl.stop) return r(); if (ctl.manual && ms >= 1000) ms = 1e9; const t = setTimeout(done, ms); function done() { clearTimeout(t); ctl._res = null; r(); } ctl._res = done; }); } };
  runPlayback.ctl = ctl;
  const mv = lines.filter(l => l.m && l.m.k === 'move'), rest = lines.filter(l => !(l.m && l.m.k === 'move')), steps = [];
  if (mv.length) {
    const merged = [];   // 騎兵連走兩格的，接成一條路線
    for (const { m } of mv) { const p = merged.find(x => x.side === m.side && x.pts.at(-1) === m.from && x.inf === m.inf && x.cav === m.cav && x.pts.length === 2 && !m.inf); if (p) p.pts.push(m.to); else merged.push({ k: 'move', side: m.side, pts: [m.from, m.to], inf: m.inf, cav: m.cav }); }
    const part = s => merged.filter(x => x.side === s).map(x => `${units(x.inf, x.cav)}：${x.pts.map(lab).join(' → ')}`).join('；');
    steps.push({ t: '部隊移動。' + ['red', 'blue'].filter(s => part(s)).map(s => `${nm(s)}——${part(s)}。`).join(''), items: merged });
  }
  for (const l of rest) steps.push({ t: l.t, items: l.m ? [l.m] : [] });
  capEl.hidden = false;
  capEl.onclick = e => { const a = e.target.closest('[data-c]'); if (a && a.dataset.c === 'skip') ctl.stop = true; ctl._res && ctl._res(); };
  const cap = (t, i, n) => { capEl.innerHTML = `<div class="capt"><b>${label}（${i + 1}／${n}）</b>${esc(t)}</div><div class="capb"><button data-c="next">下一步 ▶</button><button data-c="skip">${opt.skipText || '略過'}</button>${opt.extra || ''}</div>`; };
  if (!(V3.active() && await V3.play(steps, label, draw, cap, ctl)) && !ctl.stop) await playEvents(box, steps, cap, ctl, draw);
  capEl.hidden = true; runPlayback.ctl = null;
}
const stopPlayback = () => { const c = runPlayback.ctl; if (c) { c.stop = true; c._res && c._res(); } };
// ====================== 共用的小元件 ======================
const units = (i, c) => [i ? `步卒 ${i}` : '', c ? `騎兵 ${c}` : ''].filter(Boolean).join('、') || '沒有部隊';
const repList = lines => (lines.length ? `<ul class="rep">${lines.map(l => `<li>${esc(l.t)}</li>`).join('')}</ul>` : '<div class="sub">這一回合沒有戰事。</div>');
const noMoves = lines => lines.filter(l => !(l.m && l.m.k === 'move'));
const sacks = (n, cap) => `<span class="grain">${Array.from({ length: cap }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const ordHtml = (o, lab, side) => `<span class="ofrom">${esc(lab(o.from))}</span> ${o.path.length > 1 ? `<span class="ovia">經 ${esc(lab(o.path[0]))}</span> ` : ''}<span class="oarrow ${side === 'red' ? 'tagR' : 'tagB'}">➜</span> <b class="odest">${esc(lab(o.path[o.path.length - 1]))}</b> <span class="ounits ${side}">${esc(units(o.inf, o.cav))}</span>`;
const ordText = o => `${R.nodeName(o.from)} → ${o.path.map(R.nodeName).join(' → ')}：${units(o.inf, o.cav)}`;
function reviewTable(fin) {
  const cell = (h, s) => `<td class="${s[0]}">${h.left[s]}</td><td>${h.stock[s]}</td><td>${h.cut[s] ? '被截：' + R.nodeName(h.cut[s]) : '暢通'}</td>`;
  return `<div class="scroll"><table><tr><th rowspan="2">回合</th><th colspan="3" class="tagR">紅軍</th><th colspan="3" class="tagB">藍軍</th></tr><tr><th>兵力</th><th>存糧</th><th>糧道</th><th>兵力</th><th>存糧</th><th>糧道</th></tr>
  ${fin.hist.map(h => `<tr><td>${h.turn}</td>${cell(h, 'red')}${cell(h, 'blue')}</tr>`).join('')}</table></div>`;
}
const STORYBTN = window.LD_BUNDLED ? '' : '<button class="btn go" data-story="1">③ 播放講解動畫</button>';
const REVEAL = `<div class="card"><h2>這一仗的原型：長平之戰（西元前 260 年）</h2>
<p><span class="tagR">紅軍是秦軍</span>，<span class="tagB">藍軍是趙軍</span>。兩軍在長平築壘對峙。趙將廉頗堅壁不出，秦軍攻不下來；趙王嫌他怯戰，改派趙括。趙括一到就出壘進攻。</p>
<p>秦將白起假裝敗退，把趙軍引到秦軍壁壘前，另外派出兩支奇兵：<b>二萬五千人繞到趙軍背後，五千騎兵插進趙軍與壁壘之間</b>，趙軍被切成兩段，糧道斷絕。秦王聽說趙軍糧道已斷，親自到河內，徵發十五歲以上的男子全數趕赴長平，攔截趙國的援軍與糧食。</p>
<p>趙軍斷糧四十六天，分四隊輪番突圍都衝不出去，趙括親自率精兵搏戰，中箭身亡，趙軍投降。（《史記．白起王翦列傳》）</p>
<p><b>對照你們剛才的對局：</b></p>
<ul class="rep"><li>兩軍堅壁對峙時，正面穿過河谷強攻的代價極高；繞到敵後截斷糧道，是打破僵局的另一條路。</li>
<li>棋盤是照這一仗的態勢畫的：紅軍壁壘在西、藍軍壁壘在東，中間是丹水河谷；「前哨高地」相當於高平一帶，北路是秦軍左翼二萬五千人繞行的方向，南路是右翼五千騎兵插入的方向，東路是秦王增援軍北上攔截的方向。</li>
<li>截糧要有條件：敢分兵、有跑得快的騎兵、看得到敵情、本陣還要留夠兵力，免得被對方趁虛而入。</li>
<li>出壘的部隊最怕背後被抄：趙軍主力就是被五千騎兵隔在壁壘外面，回不了本陣、拿不到糧。遊戲裡「被孤立」演的就是這件事。</li>
<li>被截的一方只有兩條路：趁對方還沒完成防禦工事趕快打通糧道，或趁還有力氣突圍。餓了才動手，戰力只剩一半。</li></ul></div>`;
function rulesHtml(c) {
  return `<ul class="rep">
  <li><b>部隊</b>：雙方各有步卒 ${c.inf}、騎兵 ${c.cav}，一開始都在本陣。步卒一回合走一格；<b>只派騎兵</b>時一回合可以走兩格（騎兵和步卒一起走，就跟著步卒走一格）。</li>
  <li><b>地圖</b>：左邊是西、右邊是東。紅軍本陣在西，藍軍本陣在東。兩軍之間有三條路：正面穿過河谷、北路翻山嶺、南路沿河谷南岸（再往東還能繞到藍軍本陣背後）。</li>
  <li><b>糧道</b>：糧車每一回合從後方糧倉出發，經過糧道上的兩個點進本陣（地圖上畫成黃色大路）。<b>敵軍只要站在其中一個點上，糧就進不來。</b>兩個點效果一樣，差別在好不好守：緊貼本陣的那一格，守方下一回合就能反擊；離本陣 2 格的那一格，援兵要走 2 回合才到，截糧的一方來得及完成防禦工事。</li>
  <li><b>找糧道</b>：自己的糧道一開始就看得到。<b>敵方的糧道沒有標示</b>，要派兵走到它旁邊那一格、看到糧車經過才會標出來；第 ${c.scout} 回合結束還沒找到，斥候會回報。</li>
  <li><b>存糧</b>夠吃 ${c.stock} 回合。糧道被截，每回合少 1；吃完後全軍<b>挨餓，戰力減半</b>；再斷糧 ${c.starve} 回合全軍潰散。糧道打通就恢復。</li>
  <li><b>被孤立、糧道不通</b>：一支部隊和自己的本陣之間被敵軍擋住、沒有別的路可以回去，糧就送不到：<b>戰力減半</b>，連續 ${c.iso} 回合沒打通就潰散（棋子上會標「被孤立」）。出擊前先看背後有沒有可能被抄。</li>
  <li><b>先看到，才會打</b>：下令時就看得到那裡有敵軍，走過去才算進攻。騎兵走到第二格才在路上撞見敵軍、或走近才發現那裡有敵軍，<b>會先停下來、不交戰</b>，戰報會寫「遭遇：沒有交戰」；下一回合要打、要守、要退，由你們決定。</li>
  <li><b>不期而遇</b>：雙方<b>同時趕到同一個沒有人的點位</b>，躲不掉，當場打一場遭遇戰，人多的占住那裡；人數一樣就各折 1、各自退回。</li>
  <li><b>路上相遇</b>：相鄰、看得到彼此的兩支部隊<b>互相往對方的位置走</b>，會在半路撞上打一場；不論輸贏，雙方都退回出發的地方。只有一方往前、另一方離開，就不會打（前進的一方撲空）。</li>
  <li><b>交戰</b>：走進<b>看得到敵軍</b>的點位就開打，比戰力（人數）。多的一方贏；輸的折損一半並敗退。贏的一方如果對手戰力達到自己的一半，也折損 1 個單位。平手時進攻方退回，雙方各折 1。進攻輸了退回出發的地方；防守輸了退到旁邊沒有敵軍的點位，<b>四周都是敵軍、無路可退就全數潰散</b>。</li>
  <li><b>防禦工事</b>：本陣永遠有防禦工事，守軍戰力 ×${c.campFort || c.fort}。<b>只有糧道上的點位</b>（自己的或敵人的都算）能建：部隊在那裡停留滿一回合，就完成防禦工事，守軍戰力 ×${c.fort}（棋子外面多一圈柵欄）；其他點位不會建。剛到糧道的部隊還沒完成，棋子旁會標「構築工事中」：這時去打它，它還沒有加成。</li>
  <li><b>河谷</b>：站在河谷低處的部隊，以及從河谷往上進攻的部隊，戰力減半；河谷裡也不能建防禦工事。</li>
  <li><b>視野</b>：所有部隊都只看得到<b>相鄰一格</b>：兩軍靠近了才看得到彼此。<b>地圖上的灰影加問號（立體地圖是變暗的地方）＝戰爭之霧，須待我軍前往該處，方能掌握該區域的敵情動態。</b>自己的糧道在哪裡被截，一定會知道。</li>
  <li><b>勝負</b>：攻進對方本陣；或對方斷糧潰散、全軍覆沒。打滿 ${c.turns} 回合都沒發生，就比<b>誰卡住對方糧道的回合數多</b>；一樣多（或都沒卡到）再比剩下的兵力；兵力也一樣就平手。</li></ul>`;
}
// 給同學掃的網址。在老師電腦上直接打開 HTML 檔時（網址是 file://），手機掃不到那個位置：條碼一律改指向網路版，房號照用
const ONLINE = 'https://op06dhans-eng.github.io/hong-river-20261117/liangdao/', WEBOK = /^https?:$/.test(location.protocol);
function joinUrl(r) { return `${WEBOK ? location.origin + location.pathname : ONLINE}?role=${r}&room=${room}${WEBOK ? LQ : ''}`; }
function qrBlock(list = [['red', '紅軍'], ['blue', '藍軍'], ['screen', '投影畫面']], cls = '') {
  const url = joinUrl;
  const qr = t => { try { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 3, margin: 1, scalable: true }); } catch (e) { return ''; } };
  return `<div class="qr ${cls}">${list.map(([r, n]) => `<div><b class="${r === 'red' ? 'tagR' : r === 'blue' ? 'tagB' : ''}">${n}</b>${qr(url(r))}<a href="${url(r)}" target="_blank">${esc(url(r))}</a></div>`).join('')}</div>`;
}

// ====================== 首頁 ======================
if (!['red', 'blue', 'ref', 'screen'].includes(role) || !room) {
  if (role === 'ref') { location.search = `?role=ref&room=${Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('')}${LQ}`; }
  else {
    app.innerHTML = `<div class="card"><h2>無名之戰（二）</h2>
    <div class="sub">兩軍隔著河谷築壘對峙。糧食要從後方的糧倉沿著糧道一車一車運進本陣。派兵繞到敵人後方、站上他的糧道，他就斷糧；自己的糧道也要有人看著。</div>
    <p style="margin-bottom:6px"><b>先自己試一局（對電腦）：</b></p>
    <div class="row"><a class="btn" href="?solo=red" style="flex:1;text-align:center;background:var(--red);border-color:var(--red);color:#fff;text-decoration:none">我當紅軍</a>
    <a class="btn" href="?solo=blue" style="flex:1;text-align:center;background:var(--blue);border-color:var(--blue);color:#fff;text-decoration:none">我當藍軍</a></div></div>
    <div class="card"><p style="margin-top:0"><b>課堂對戰：</b>同學請掃描老師畫面上的 QR 碼，或輸入房號：</p>
    <input id="hroom" placeholder="房號（四碼）" maxlength="8" autocapitalize="characters">
    <div class="row"><button class="btn" id="hr" style="flex:1;background:var(--red);border-color:var(--red);color:#fff">加入紅軍</button>
    <button class="btn" id="hb" style="flex:1;background:var(--blue);border-color:var(--blue);color:#fff">加入藍軍</button></div>
    <button class="btn go" id="hk" style="width:100%;margin-top:12px">我是老師：開一局新對戰</button>
    <p class="sub" style="margin:10px 0 0">想在同一台電腦上開老師、紅軍、藍軍三個視窗：<a href="?role=ref&room=TEST&local=1">按這裡開單機測試</a>。老師畫面有「電腦代下」按鈕，可以看電腦雙方示範一局。</p></div>`;
    const go = r => { const code = $('#hroom').value.trim().toUpperCase(); if (!code) { $('#hroom').focus(); $('#hroom').placeholder = '請先輸入房號'; return; } location.search = `?role=${r}&room=${encodeURIComponent(code)}`; };
    $('#hr').onclick = () => go('red'); $('#hb').onclick = () => go('blue'); $('#hk').onclick = () => (location.search = '?role=ref');
  }
  await new Promise(() => { });
}
const WIDE = role === 'ref' || role === 'screen';
document.body.className = role + (WIDE ? ' wide' : ' stu');
$('#top .side').textContent = role === 'ref' ? `老師（裁判）｜房號 ${room}` : role === 'screen' ? `投影｜房號 ${room}` : `你是${SN[role]}${SOLO ? '（對電腦）' : ''}`;
const net = await makeBackend();
if (!net) { app.innerHTML = `<div class="card"><h2>連不上線</h2><p>這台裝置載入不了連線程式，可能是網路不通，或網路擋住了 Google 的服務。請換一個網路（例如手機熱點）再重新整理。</p></div>`; await new Promise(() => { }); }
const setTurn = (t, max, over) => ($('#tturn').textContent = over ? '已結束' : `第 ${t}／${max} 回合`);
app.innerHTML = `<div id="hud"></div><div id="main"><div id="mapwrap"><div id="mapbox"></div><div id="map3" hidden></div><div id="cap" hidden></div></div><div id="side"><div id="tabs"></div><div id="pane"></div></div></div>`;
const hud = $('#hud'), mapbox = $('#mapbox'), capEl = $('#cap'), tabsEl = $('#tabs'), pane = $('#pane');
if (WIDE || innerWidth >= 900) $('#side').prepend(capEl);   // 寬螢幕：字幕放在地圖右邊，才不會被擠到畫面外
// ====================== 立體地圖 ======================
// 立體地圖是另一頁 scene.html，放在 #map3 裡的內嵌框（iframe）。平面地圖照常畫在 #mapbox（只是藏起來），
// 這樣點選、下令的程式完全不用改：立體地圖上的輕點，會轉成平面地圖同一個點位的點擊。載入失敗就自動退回平面地圖。
const V3 = (() => {
  const can = location.protocol !== 'file:' && !window.LD_BUNDLED && !!window.WebGLRenderingContext;
  const saved = (() => { try { return localStorage.getItem('ld:view'); } catch (e) { return null; } })();
  let on = can && (params.get('v') || saved || (/github\.io$/.test(location.hostname) ? '3d' : '2d')) === '3d';
  let ready = false, fr = null, last = null, sent = '', hold = false, noDog = false, shown = true, tmr = null, dog = null, onStep = null, onPlayed = null;
  const box = $('#map3'), btn = document.createElement('button'); btn.id = 'vsw';
  if (can) $('#top').insertBefore(btn, $('#net'));
  const post = m => { try { fr && fr.contentWindow.postMessage({ ld: 1, ...m }, '*'); } catch (e) { } };
  const toState = o => ({ pov: o.see ? o.bottom : '', units: o.units, see: o.see ? [...o.see] : null, known: o.knownRoad ? [...o.knownRoad] : null, cut: o.cut || {}, sel: o.sel || null, targets: o.targets || [],
    orders: (o.orders || []).map(x => ({ side: x.side, from: x.from, path: x.path, inf: x.inf, cav: x.cav })), keep: !!o.keepUnits });
  const flush = () => { if (!on || !ready || hold || !last) return; const j = JSON.stringify(last); if (j === sent) return; sent = j; post({ t: 'state', st: last }); };
  const sync = () => {
    btn.textContent = on ? '切到平面' : '切到立體'; document.body.classList.toggle('v3on', on); box.hidden = !on || !shown;
    if (on && !fr && box.offsetWidth > 0) { ready = false; sent = ''; fr = document.createElement('iframe'); fr.title = '立體戰場地圖'; fr.src = 'scene.html?game=1&v=33'; box.appendChild(fr); clearTimeout(tmr); tmr = setTimeout(() => { if (!ready) fail(); }, 25000); }
  };
  const fail = () => { if (!on) return; on = false; clearTimeout(tmr); clearTimeout(dog); if (fr) { fr.remove(); fr = null; } sync(); toast('立體地圖沒有載入成功，已改用平面地圖', '#52606d'); const f = onPlayed; onPlayed = null; f && f(false); };
  btn.onclick = () => { if (onPlayed) return toast('演出中，等這一回合播完再切換', '#52606d'); on = !on; try { localStorage.setItem('ld:view', on ? '3d' : '2d'); } catch (e) { } sent = ''; sync(); flush(); };
  addEventListener('message', e => { const m = e.data; if (!m || !m.ld || !fr || e.source !== fr.contentWindow) return;
    if (m.t === 'ready') { ready = true; clearTimeout(tmr); sent = ''; flush(); }
    else if (m.t === 'fail') { if (!ready) fail(); }
    else if (m.t === 'lost') fail();
    else if (m.t === 'tap') { const el = mapbox.querySelector(`.hot[data-node="${m.node}"]`); if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    else if (m.t === 'step') { clearTimeout(dog); if (!noDog) dog = setTimeout(fail, 30000); onStep && onStep(m.text, m.i, m.n); }
    else if (m.t === 'played') { clearTimeout(dog); const f = onPlayed; onPlayed = null; sent = ''; f && f(true); } });
  sync();
  return {
    active: () => on && ready,
    push(o) { shown = !!o; if (o) last = toState(o); sync(); flush(); },
    // 一回合的演出：先向畫圖的函式要「演出前」和「演出後」兩個局面，再交給立體地圖自己演
    play(steps, label, draw, cap, ctl) { noDog = !!ctl.manual; hold = true; draw('before'); const before = last; draw('after'); const after = last; hold = false;
      return new Promise(res => { onStep = cap; onPlayed = ok => { onStep = null; ctl._res = null; res(ok); }; ctl._res = () => post({ t: ctl.stop ? 'skip' : 'next' }); clearTimeout(dog); if (!noDog) dog = setTimeout(fail, 30000); post({ t: 'play', label, steps, before, after, manual: !!ctl.manual }); }); },
  };
})();
// 講解動畫：蓋滿整個畫面的內嵌框，右上角可關閉
document.addEventListener('click', e => {
  if (!e.target.closest('[data-story]')) return; stopPlayback();
  const ov = document.createElement('div'); ov.id = 'storyov'; ov.innerHTML = '<iframe src="scene.html?story=1&v=29" title="長平之戰講解動畫" allowfullscreen></iframe><button id="storyx">✕ 關閉動畫</button>';
  document.body.appendChild(ov); ov.querySelector('#storyx').onclick = () => ov.remove();
});
function renderMap(o) { mapbox.innerHTML = o ? boardSvg(o) : ''; V3.push(o); }
const playedKey = `liangdao:played:${room}:${role}`;
const getPlayed = () => { try { return sessionStorage.getItem(playedKey) || ''; } catch (e) { return getPlayed._v || ''; } };
const setPlayed = v => { getPlayed._v = v; try { sessionStorage.setItem(playedKey, v); } catch (e) { } };
const withDug = (g, s) => { const o = {}; for (const n in g.u[s]) o[n] = { ...g.u[s][n], dug: R.hasDug(g, s, n), iso: (g.iso && g.iso[s][n]) || 0 }; return o; };

// ====================== 一個人對電腦 ======================
if (SOLO) {
  const me = SOLO, bs = OTHER[me]; let g, bot;
  const publish = () => { const v = R.viewFor(g, me); v.solo = true; if (g.status !== 'playing') { v.revealed = true; v.botName = bot.name; } net.set(`view/${me}`, v); };
  const start = () => { g = R.newGame(); bot = newBot(false); publish(); };
  start();
  net.on(`orders/${me}`, o => { if (!o || o.gid !== g.gid || o.turn !== g.turn || g.status !== 'playing') return; const bo = bot.order(g, bs); g = R.resolveTurn(g, { [me]: o.o, [bs]: bo }); net.set(`orders/${me}`, null); publish(); });
  net.on('cmd', c => { if (c && String(c).startsWith('new')) start(); });
}

// ====================== 老師（裁判） ======================
if (role === 'ref') {
  let lobby = true;   // 一進來先是「掃碼入口」：只有條碼和雙方是否已送出，可以給全班看；按鈕才進到看得到全部的主控畫面
  let g = null, before = null; const ord = { red: null, blue: null }; let arm = '', playing = false, bots = { red: newBot(true), blue: newBot(true) };
  const publish = () => { net.set('full', g); net.set('view/red', R.viewFor(g, 'red')); net.set('view/blue', R.viewFor(g, 'blue')); net.set('view/public', R.publicView(g)); };
  const fresh = () => { g = R.newGame(); bots = { red: newBot(true), blue: newBot(true) }; before = null; setPlayed(''); publish(); net.set('orders/red', null); net.set('orders/blue', null); };
  const valid = s => ord[s] && ord[s].gid === g.gid && ord[s].turn === g.turn;
  const resolve = useBots => {
    const pick = s => (valid(s) ? ord[s].o : useBots ? bots[s].order(g, s) : []);
    before = { red: withDug(g, 'red'), blue: withDug(g, 'blue'), cut: { ...g.cut } };
    g = R.resolveTurn(g, { red: pick('red'), blue: pick('blue') });
    publish(); net.set('orders/red', null); net.set('orders/blue', null);
  };
  const draw = stage => {
    const b = stage === 'before' && before, arrows = [];
    if (!playing && g.status === 'playing') for (const s of ['red', 'blue']) if (valid(s)) for (const o of R.sanitize(g, s, ord[s].o)) arrows.push({ side: s, ...o });
    renderMap({ bottom: 'red', mineName: '紅軍', foeName: '藍軍', units: b ? { red: before.red, blue: before.blue } : { red: withDug(g, 'red'), blue: withDug(g, 'blue') }, see: null, cut: b ? before.cut : g.cut, allCarts: true, orders: arrows, keepUnits: true, hot: false });
  };
  // 戰場重播：用每一回合存下來的命令，從開局重新算一遍，一回合一回合演給全班看（先看雙方的命令，再看行軍、交戰與結果）
  let rp = null;
  const why = m => { if (!m || !m.pw) return ''; const r = m.pw.red, b = m.pw.blue, f = x => (Number.isInteger(x) ? x : x.toFixed(1)); return '　▶ 勝負原因：' + (r === b ? `雙方戰力都是 ${f(r)}，誰也壓不過誰` : `${r > b ? '紅軍' : '藍軍'}戰力 ${f(Math.max(r, b))}，比${r > b ? '藍軍' : '紅軍'}的 ${f(Math.min(r, b))} 大`) + '（戰力＝人數，再乘上括號裡的加成或減半）。'; };
  const capWait = html => new Promise(res => { capEl.hidden = false; capEl.innerHTML = html; capEl.onclick = e => { if (e.target.closest('[data-c]')) res(); }; });
  async function replayAll(from = 1) {
    if (playing || !g.hist.length) return; const S = [R.newGame(g.cfg)]; for (const h of g.hist) S.push(R.resolveTurn(S.at(-1), h.orders));
    if (JSON.stringify(S.at(-1).u) !== JSON.stringify(g.u)) { toast('重播資料和這一局對不上，無法重播', '#a01414'); return; }
    playing = true; rp = { n: g.hist.length, t: from, stop: false, jump: 0 }; const endBtn = '<button data-c="end">結束重播</button>';
    let t = from;
    while (t <= rp.n && !rp.stop) {
      rp.t = t; render(); const b = S[t - 1], a2 = S[t], O = g.hist[t - 1].orders, arrows = ['red', 'blue'].flatMap(s => (O[s] || []).map(o => ({ side: s, ...o })));
      const drawR = stage => { const x = stage === 'after' ? a2 : b; renderMap({ bottom: 'red', mineName: '紅軍', foeName: '藍軍', units: { red: withDug(x, 'red'), blue: withDug(x, 'blue') }, see: null, cut: x.cut, allCarts: true, orders: stage === 'plan' ? arrows : [], hot: false }); };
      drawR('plan'); const ot = s => (O[s] || []).map(o => esc(ordText(o))).join('；') || '全軍原地不動';
      await capWait(`<div class="capt"><b>戰場重播　第 ${t}／${rp.n} 回合　雙方的命令（地圖上的箭頭）</b><span class="tagR">紅軍</span>：${ot('red')}<br><span class="tagB">藍軍</span>：${ot('blue')}</div><div class="capb"><button data-c="next">看這一回合的結果 ▶</button>${endBtn}</div>`);
      if (!rp.stop && !rp.jump) await runPlayback(mapbox, capEl, a2.log.at(-1).lines.map(l => ({ t: (l.vis === 'all' ? '' : `〔當時只有${SN[l.vis]}知道〕`) + l.t + why(l.m), m: l.m })), `戰場重播　第 ${t}／${rp.n} 回合`, drawR, undefined, undefined, { manual: true, skipText: '跳到下一回合', extra: endBtn });
      if (rp.jump) { t = rp.jump; rp.jump = 0; } else t++;
    }
    capEl.hidden = true; playing = false; rp = null; render();
  }
  capEl.addEventListener('click', e => { const b = e.target.closest('[data-c=end]'); if (b && rp) { rp.stop = true; stopPlayback(); } });
  async function playback() {
    const L = g.log.at(-1); if (!L || playing) return; if (lobby) { setPlayed(g.gid + ':' + L.turn); render(); return; } playing = true; setPlayed(g.gid + ':' + L.turn); render();
    await runPlayback(mapbox, capEl, L.lines.map(l => ({ t: (l.vis === 'all' ? '' : `〔只有${SN[l.vis]}知道〕`) + l.t, m: l.m })), `第 ${L.turn} 回合`, draw);
    playing = false; render();
  }
  const render = () => {
    if (!g) return;
    const over = g.status !== 'playing'; setTurn(g.turn, g.cfg.turns, over);
    const both = valid('red') && valid('blue');
    hud.innerHTML = over ? `<div class="res">${esc(g.result)}</div>` : '';
    $('#mapwrap').style.display = lobby ? 'none' : ''; $('#main').style.display = lobby ? 'block' : '';
    if (lobby) {
      const st = s => `<div><b class="${s === 'red' ? 'tagR' : 'tagB'}">${SN[s]}　${valid(s) ? '✓ 已送出命令' : '還在討論…'}</b></div>`, scr = joinUrl('screen');
      tabsEl.innerHTML = '';
      pane.innerHTML = `<div class="card"><h2>掃條碼加入（房號 ${room}）</h2><p class="sub">每一組用一台手機或平板，掃自己那一隊的條碼。<b>這個畫面可以給全班看</b>，不會顯示雙方的部隊和糧道。</p>${qrBlock([['red', '紅軍'], ['blue', '藍軍']], 'big')}
          <p class="sub" style="margin:12px 0 0">要把戰況投影給全班看：<a href="${scr}" target="_blank">開啟投影畫面</a>（另開分頁；不會洩漏部隊位置和還沒被發現的糧道）。${LOCAL ? '（單機測試：請在同一個瀏覽器開這些連結。）' : ''}</p></div>
        <div class="card"><h2>${over ? '對戰結束' : `第 ${g.turn}／${g.cfg.turns} 回合`}</h2>
          ${over ? `<div class="row"><button class="btn go" data-a="reveal" ${g.revealed ? 'disabled' : ''}>${g.revealed ? '已揭曉戰役' : '揭曉這是哪一場戰役'}</button><button class="btn danger" data-a="restart">${arm === 'restart' ? '再按一次確定重新開始' : '重新開始一局'}</button></div>`
          : `<div class="cols" style="grid-template-columns:1fr 1fr">${st('red')}${st('blue')}</div><div class="row" style="margin-top:12px">
            <button class="btn go" data-a="resolve" ${both ? '' : 'disabled'}>結算這一回合</button>
            ${both ? '' : '<button class="btn" data-a="bots">電腦代下（沒下令的一方）並結算</button>'}
            <button class="btn" data-a="force">${arm === 'force' ? '再按一次確定（沒下令的一方原地不動）' : '不等了，直接結算'}</button>
            <button class="btn danger" data-a="restart">${arm === 'restart' ? '再按一次確定重新開始' : '重新開始'}</button></div>`}
          <div class="row" style="margin-top:12px"><button class="btn${over ? ' go' : ''}" data-a="enter">${over ? '進入主控畫面：戰場重播、揭曉、講解動畫' : '進入主控畫面（看得到雙方全部，只給老師看）'}</button></div>
          <p class="sub" style="margin-bottom:0">在這個畫面也可以結算每一回合；經過會在同學的裝置和投影畫面上播放。</p></div>`;
      return;
    }
    if (!playing) draw('after');
    const row = s => `<tr><td class="${s[0]}">${SN[s]}</td><td>${R.unitsLeft(g, s)}</td><td>${g.lost[s]}</td><td>${g.stock[s]}</td><td>${g.cut[s] ? '被截：' + R.nodeName(g.cut[s]) : '暢通'}</td><td>${g.starve[s]}</td></tr>`;
    const sub = s => (valid(s) ? `<div><b class="${s === 'red' ? 'tagR' : 'tagB'}">${SN[s]}　✓ 已下令</b><div class="sub">${R.sanitize(g, s, ord[s].o).map(o => esc(ordText(o))).join('<br>') || '全軍原地駐守'}</div></div>` : `<div><b class="${s === 'red' ? 'tagR' : 'tagB'}">${SN[s]}　還在討論…</b><div class="sub">尚未送出命令</div></div>`);
    tabsEl.innerHTML = '';
    pane.innerHTML = `
      ${over ? `<div class="card"><h2>對戰結束</h2><div class="row">
          <button class="btn go" data-a="replayall" ${playing ? 'disabled' : ''}>① 戰場重播（整局，從第 1 回合）</button>
          <button class="btn go" data-a="reveal" ${g.revealed ? 'disabled' : ''}>${g.revealed ? '② 已揭曉戰役' : '② 揭曉這是哪一場戰役'}</button>
          ${STORYBTN}</div>
          ${rp ? `<div class="row" style="margin-top:10px"><span class="sub">重播中，跳到第幾回合：</span>${Array.from({ length: rp.n }, (_, i) => `<button class="btn" style="padding:6px 11px;${rp.t === i + 1 ? 'background:#f0c96a' : ''}" data-rt="${i + 1}">${i + 1}</button>`).join('')}<button class="btn danger" data-a="replayend">結束重播</button></div>` : ''}
          <div class="row" style="margin-top:10px"><button class="btn" data-a="replay" ${playing ? 'disabled' : ''}>只重播最後一回合</button>
          <button class="btn danger" data-a="restart">${arm === 'restart' ? '再按一次確定重新開始' : '重新開始一局'}</button>
          <button class="btn" data-a="lobby">回到掃碼畫面</button></div>
          <p class="sub" style="margin-bottom:0">這三項只有老師這一頁有，學生的手機上沒有。重播時由你按「下一步」控制節奏，不會自己往下跳。按「揭曉」後，學生手機與投影幕會出現戰役的文字說明。</p></div>`
      : `<div class="card"><h2>第 ${g.turn} 回合：等雙方下令</h2>
          <div class="cols" style="grid-template-columns:1fr 1fr">${sub('red')}${sub('blue')}</div>
          <div class="row" style="margin-top:12px">
            <button class="btn go" data-a="resolve" ${both && !playing ? '' : 'disabled'}>結算這一回合</button>
            ${both ? '' : `<button class="btn" data-a="bots" ${playing ? 'disabled' : ''}>電腦代下（沒下令的一方）並結算</button>`}
            <button class="btn" data-a="force">${arm === 'force' ? '再按一次確定（沒下令的一方原地不動）' : '不等了，直接結算'}</button>
            ${g.log.length ? '<button class="btn" data-a="replay">重播上一回合</button>' : ''}
            <button class="btn danger" data-a="restart">${arm === 'restart' ? '再按一次確定重新開始' : '重新開始'}</button>
            <button class="btn" data-a="lobby">回到掃碼畫面（可以給全班看）</button>
          </div><p class="sub" style="margin-bottom:0"><b>這一頁是老師專用</b>：看得到雙方全部的部隊、糧道和糧倉，請不要給同學看到。要讓同學掃條碼，請按「回到掃碼畫面」；要投影戰況，請開「投影畫面」。地圖左邊是西（紅軍），右邊是東（藍軍）。雙方送出後，箭頭是他們這一回合的命令。</p></div>`}
      <div class="card"><h2>雙方現況（只有老師看得到）</h2>
        <div class="scroll"><table><tr><th></th><th>兵力</th><th>折損</th><th>存糧（回合）</th><th>糧道</th><th>已斷糧（回合）</th></tr>${row('red')}${row('blue')}</table></div></div>
      ${g.hist.length ? `<div class="card"><h2>逐回合對照</h2>${reviewTable(g)}</div>` : ''}
      <div class="card"><h2>入口</h2>${qrBlock()}<p class="sub" style="margin-bottom:0">房號 ${room}。學生掃 QR 碼；投影幕開「投影畫面」。${LOCAL ? '（單機測試：請在同一個瀏覽器開這些連結。）' : ''}</p></div>
      <div class="card"><h2>完整戰報</h2>${g.log.length ? [...g.log].reverse().map(x => `<div style="margin-bottom:8px"><b>第 ${x.turn} 回合</b><ul class="rep">${x.lines.map(l => `<li>${l.vis === 'all' ? '' : `<span class="sub">〔只有${SN[l.vis]}知道〕</span>`}${esc(l.t)}</li>`).join('')}</ul></div>`).join('') : '<div class="sub">還沒有戰報。</div>'}</div>
      <details><summary>規則速查</summary>${rulesHtml(g.cfg)}</details>`;
  };
  pane.addEventListener('click', e => {
    const jt = e.target.closest('[data-rt]'); if (jt && rp) { rp.jump = +jt.dataset.rt; stopPlayback(); capEl.querySelector('[data-c]')?.click(); return; }
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === 'resolve' || a === 'bots') { arm = ''; resolve(a === 'bots'); playback(); return; }
    if (a === 'replay') { playback(); return; }
    if (a === 'replayall') { replayAll(1); return; }
    if (a === 'replayend') { if (rp) { rp.stop = true; stopPlayback(); capEl.querySelector('[data-c]')?.click(); } return; }
    if (a === 'restart' && arm === 'restart' && rp) { rp.stop = true; stopPlayback(); capEl.querySelector('[data-c]')?.click(); }
    const endRp = () => { if (rp) { rp.stop = true; stopPlayback(); capEl.querySelector('[data-c]')?.click(); } };
    if (a === 'enter' || a === 'lobby') { endRp(); stopPlayback(); playing = false; lobby = a === 'lobby'; render(); return; }
    if (a === 'reveal') { g.revealed = true; publish(); toast('已揭曉'); }
    else if (a === 'force' || a === 'restart') {
      if (arm !== a) { arm = a; render(); clearTimeout(render._t); render._t = setTimeout(() => { arm = ''; render(); }, 4000); return; }
      arm = ''; if (a === 'force') { resolve(false); playback(); return; } else { stopPlayback(); fresh(); toast('已重新開始'); }
    }
    render();
  });
  let first = true;
  net.on('full', v => { if (!v || v.v !== R.VERSION || !v.gid) { if (first || !g) fresh(); } else g = v; first = false; render(); });
  net.on('orders/red', v => { ord.red = v; render(); });
  net.on('orders/blue', v => { ord.blue = v; render(); });
}

// ====================== 投影幕 ======================
if (role === 'screen') {
  let v = null; const ord = { red: null, blue: null }; let playing = false, firstLoad = true;
  const draw = () => { renderMap({ bottom: 'red', mineName: '紅軍', foeName: '藍軍', units: { red: v.red, blue: v.blue }, see: null, cut: v.cut, allCarts: true, hot: false, knownRoad: new Set(['red', 'blue'].flatMap(s => (v.pub && v.pub[s] ? R.ROAD[s] : []))) }); };
  async function playback() { if (!v || !v.lastTurn || playing) return; playing = true; setPlayed(v.gid + ':' + v.lastTurn); render(); await runPlayback(mapbox, capEl, v.report, `第 ${v.lastTurn} 回合`, draw); playing = false; render(); }
  const render = () => {
    if (!v) { hud.innerHTML = ''; renderMap(null); tabsEl.innerHTML = ''; pane.innerHTML = `<div class="card"><h2>等老師開局…</h2>${qrBlock()}</div>`; return; }
    const over = v.status !== 'playing'; setTurn(v.turn, v.cfg.turns, over);
    const ok = s => ord[s] && ord[s].gid === v.gid && ord[s].turn === v.turn;
    hud.innerHTML = `<div class="res">${over ? esc(v.result) : `第 ${v.turn} 回合（共 ${v.cfg.turns} 回合）`}</div>`;
    if (!playing) draw();
    const box = s => `<div class="card" style="border-top:6px solid var(--${s})"><div class="big ${s === 'red' ? 'tagR' : 'tagB'}">${SN[s]}</div><div>折損 ${v.lost[s]} 個單位　糧道${v.cut[s] ? '<b style="color:#a01414">被截</b>' : '暢通'}</div>
      ${over ? '' : `<div class="big" style="margin-top:6px;color:${ok(s) ? 'var(--ok)' : 'var(--warn)'}">${ok(s) ? '✓ 已下令' : '討論中…'}</div>`}</div>`;
    tabsEl.innerHTML = '';
    pane.innerHTML = `<div class="cols" style="grid-template-columns:1fr 1fr">${box('red')}${box('blue')}</div>
      ${v.lastTurn ? `<div class="card"><h2>第 ${v.lastTurn} 回合戰報（雙方都知道的部分）</h2>${repList(noMoves(v.report))}<button class="btn" data-a="replay" style="margin-top:8px">重播</button></div>` : `<div class="card"><h2>掃描加入</h2>${qrBlock()}</div>`}
      ${over && v.final ? `<div class="card"><h2>逐回合對照</h2>${reviewTable(v.final)}</div>` : ''}${over && v.revealed ? REVEAL : ''}
      ${!over ? '<div class="card"><div class="sub">投影幕不顯示雙方的部隊位置；結束後才公開。</div></div>' : ''}`;
  };
  pane.addEventListener('click', e => { if (e.target.closest('[data-a=replay]')) playback(); });
  net.on('view/public', x => { v = x && x.v === R.VERSION ? x : null; render(); if (v && v.lastTurn) { const k = v.gid + ':' + v.lastTurn; if (firstLoad) setPlayed(k); else if (getPlayed() !== k) playback(); } firstLoad = false; });
  net.on('orders/red', x => { ord.red = x; render(); });
  net.on('orders/blue', x => { ord.blue = x; render(); });
}

// ====================== 紅軍／藍軍 ======================
if (role === 'red' || role === 'blue') {
  const me = role, foe = OTHER[me];
  let v = null, prev = null, orders = [], sel = null, pick = { inf: 0, cav: 0 }, key = '', ordRaw = null, busy = false, tab = 'report', playing = false, firstLoad = true;
  const sent = () => !!(ordRaw && v && ordRaw.gid === v.gid && ordRaw.turn === v.turn);
  const remain = n => { const u = v.mine[n] || { inf: 0, cav: 0 }; let i = u.inf, c = u.cav; for (const o of orders) if (o.from === n) { i -= o.inf; c -= o.cav; } return { inf: i, cav: c }; };
  const label = n => (R.NODES[n].kind === 'camp' ? (R.NODES[n].own === me ? '我方本陣' : '敵方本陣') : R.nodeName(n));
  const knows = n => v.status !== 'playing' || (v.known || []).includes(n);
  const reach = () => { if (!sel || pick.inf + pick.cav <= 0) return []; const one = R.ADJ[sel].slice(); if (pick.inf > 0) return one; const two = []; for (const a of one) for (const b of R.ADJ[a]) if (b !== sel && !one.includes(b) && !two.includes(b)) two.push(b); return [...one, ...two]; };
  const pathTo = n => { if (R.ADJ[sel].includes(n)) return [n]; const mids = R.ADJ[sel].filter(a => R.ADJ[a].includes(n)); mids.sort((a, b) => (v.enemy[a] ? 1 : 0) - (v.enemy[b] ? 1 : 0)); return [mids[0], n]; };
  const cutOff = () => !!(v.mine[sel] && v.mine[sel].iso), mult = () => (v.stock <= 0 || cutOff() ? v.cfg.hungry : 1);
  const destNote = n => {
    const c = v.cfg, e = v.enemy[n], notes = [], myP = (pick.inf + pick.cav) * mult() * (R.isFord(sel) ? c.ford : 1); let warn = false;
    if (e) { const d = (e.inf + e.cav) * (e.dug ? (n === R.CAMP[foe] ? (c.campFort || c.fort) : c.fort) : 1) * (R.isFord(n) ? c.ford : 1); notes.push(`有敵軍 ${units(e.inf, e.cav)}${e.dug ? '（有防禦工事）' : ''}，守方戰力約 ${f(d)}；你派去的戰力 ${f(myP)}${R.isFord(sel) ? '（從河谷往上攻減半）' : ''}${v.stock <= 0 ? '（挨餓減半）' : cutOff() ? '（被孤立、挨餓減半）' : ''}：${myP > d ? '打得下來' : '打不下來，會折損一半'}`); warn = myP <= d; }
    else if (!v.see.includes(n)) notes.push('看不到那裡有沒有敵軍');
    if (R.isFord(n)) notes.push('進入河谷：在河谷低處戰力減半');
    if (n === R.ROAD[foe][1] && knows(n)) notes.push('敵方糧道（緊貼敵方本陣的一格）：站上去敵軍就斷糧。但敵軍下一回合就能出兵反擊，你還來不及完成防禦工事');
    if (n === R.ROAD[foe][0] && knows(n)) notes.push('敵方糧道（離敵方本陣 2 格的一格）：站上去敵軍就斷糧。敵軍援兵要走 2 回合才到，你有時間完成防禦工事');
    if (R.ROAD[me].includes(n)) notes.push('我方糧道：派兵守在這裡，敵軍就不容易站上來');
    if (n === R.CAMP[foe]) notes.push('敵方本陣：攻下來就贏了，但本陣有防禦工事，守軍戰力 ×' + (c.campFort || c.fort));
    return { t: notes.join('；'), warn };
  };
  const draw = stage => {
    const b = stage === 'before' && prev && prev.gid === v.gid ? prev : null, over = v.status !== 'playing';
    const arrows = playing || over ? [] : orders.map(o => ({ side: me, ...o }));
    renderMap({ bottom: me, mineName: '我方', foeName: '敵方', units: { [me]: b ? b.mine : v.mine, [foe]: b ? b.enemy : v.enemy }, see: over ? null : new Set(b ? b.see : v.see), knownRoad: new Set([...R.ROAD[me], ...R.ROAD[foe].filter(knows)]),
      cut: { [me]: b ? b.cut : v.cut, [foe]: b ? b.cutting : v.cutting }, showFoeCut: true, sel: playing ? null : sel, targets: playing || sent() || over ? [] : reach(), orders: arrows, hot: !playing && !over && !sent() });
  };
  async function playback() { if (!v || !v.lastTurn || playing) return; playing = true; sel = null; setPlayed(v.gid + ':' + v.lastTurn); render(); await runPlayback(mapbox, capEl, v.report, `第 ${v.lastTurn} 回合`, draw, s => (s === me ? '我方' : '敵方（看得到的）'), label); playing = false; tab = 'report'; render(); }
  function render() {
    if (!v) { hud.innerHTML = ''; renderMap(null); tabsEl.innerHTML = ''; pane.innerHTML = `<div class="card"><h2>你是${SN[me]}</h2><p>等老師開局…（房號 ${room}）</p></div>`; bar.style.display = 'none'; return; }
    const c = v.cfg, over = v.status !== 'playing'; setTurn(v.turn, c.turns, over);
    const tot = Object.values(v.mine).reduce((t, u) => ({ inf: t.inf + u.inf, cav: t.cav + u.cav }), { inf: 0, cav: 0 });
    const state = v.stock <= 0 ? `<span class="pill h2">挨餓中｜戰力減半${v.cut ? `｜已斷糧 ${v.starve}／${c.starve} 回合` : ''}</span>` : v.cut ? '<span class="pill h1">糧道被截</span>' : '<span class="pill">糧道暢通</span>';
    hud.innerHTML = `<div class="hudrow"><span><b>${tot.inf}</b> 步卒　<b>${tot.cav}</b> 騎兵</span><span>存糧 <b>${v.stock}</b> 回合${sacks(v.stock, c.stock)}</span><span>${state}</span></div>`;
    if (!playing) draw('after');
    if (over) {
      const win = v.status === me + '_win', dr = v.status === 'draw'; tabsEl.innerHTML = '';
      pane.innerHTML = playing ? '' : `<div class="res" style="border-color:${win ? 'var(--ok)' : dr ? 'var(--gold)' : '#a01414'}">${win ? '你們贏了！' : dr ? '不分勝負' : '你們輸了'}<div style="font-size:15px;font-weight:400;margin-top:4px">${esc(v.result)}</div></div>
        ${v.solo ? `<div class="card"><div>電腦這一局的打法：<b>${esc(v.botName || '')}</b></div><button class="btn go" data-a="again" style="width:100%;margin-top:8px">再來一局</button></div>` : ''}
        <div class="card"><div class="sub">地圖上現在公開雙方所有部隊的位置。</div>${v.lastTurn ? `<h2 style="margin-top:8px">最後一回合（第 ${v.lastTurn} 回合）戰報</h2>${repList(noMoves(v.report))}<button class="btn" data-a="replay" style="margin-top:8px">在地圖上重播</button>` : ''}</div>
        ${v.final ? `<div class="card"><h2>逐回合對照</h2>${reviewTable(v.final)}</div>` : ''}${v.revealed ? REVEAL : `<div class="card"><div class="sub">這一仗的原型是哪一場戰役？等老師揭曉。</div></div>`}`;
      bar.style.display = 'none'; return;
    }
    const lock = sent(); let h = '';
    if (playing) { tabsEl.innerHTML = ''; pane.innerHTML = ''; bar.style.display = 'none'; return; }
    const alert = v.cut ? `<div class="alert">糧道在「${label(v.cut)}」被敵軍截斷！${v.stock > 0 ? `存糧只剩 ${v.stock} 回合。` : `已經斷糧，再 ${c.starve - v.starve} 回合全軍潰散。`}派兵把那個點打下來，糧道才會通。</div>` : v.cutting ? `<div class="hint good" style="margin:0 0 5px">你們正截住敵軍糧道（${label(v.cutting)}）。在那裡停留滿一回合，就會完成防禦工事（防守戰力加倍），更難被趕走。</div>` : '';
    if (sel && !lock) {
      const r = remain(sel), u = v.mine[sel], tg = reach();
      const mine = orders.map((o, i) => [o, i]).filter(([o]) => o.from === sel);
      const leftAfter = r.inf + r.cav - pick.inf - pick.cav;
      tabsEl.innerHTML = '';
      h = `${alert}<div class="card"><h2>${r.inf + r.cav > 0 ? `${label(sel)}：這裡還有 ${units(r.inf, r.cav)}${u.dug ? '（有防禦工事）' : ''}` : `${label(sel)}：這裡的部隊都已經下令`}</h2>
        ${r.inf + r.cav > 0 ? `<div class="step"><div class="lab">派出步卒<div class="sub">一回合走一格</div></div><div class="ctl"><button data-p="inf" data-d="-1" ${pick.inf <= 0 ? 'disabled' : ''}>−</button><b>${pick.inf}</b><button data-p="inf" data-d="1" ${pick.inf >= r.inf ? 'disabled' : ''}>＋</button></div></div>
        <div class="step"><div class="lab">派出騎兵<div class="sub">只派騎兵時一回合可走兩格</div></div><div class="ctl"><button data-p="cav" data-d="-1" ${pick.cav <= 0 ? 'disabled' : ''}>−</button><b>${pick.cav}</b><button data-p="cav" data-d="1" ${pick.cav >= r.cav ? 'disabled' : ''}>＋</button></div></div>
        <div class="row qpick">${r.inf && r.cav ? '<button class="btn" data-q="all">全部派出</button>' : `<button class="btn" data-q="all">全部派出（${units(r.inf, r.cav)}）</button>`}${r.inf && r.cav ? '<button class="btn" data-q="inf">只派步卒</button><button class="btn" data-q="cav">只派騎兵</button>' : ''}</div>
        ${pick.inf + pick.cav <= 0 ? '<div class="hint">先選要派幾個（用 ＋ －，或上面的快捷鈕），再選目的地。不派的就留在原地駐守；同一個點位的部隊可以分好幾次派往不同地方。</div>' : `<div class="hint ${sel === R.CAMP[me] && leftAfter <= 0 ? 'bad' : ''}">${sel === R.CAMP[me] && leftAfter <= 0 ? '本陣會沒有人守——敵軍一進來就輸了！' : `派出 ${units(pick.inf, pick.cav)}，這裡留下 ${leftAfter} 個單位。`}<b>點地圖上發亮的點位</b>，或按下面的目的地：</div>
          ${tg.map(n => { const d = destNote(n); return `<button class="dest ${d.warn ? 'warn' : ''}" data-go="${n}">→ ${label(n)}${R.ADJ[sel].includes(n) ? '' : '（騎兵走兩格）'}${d.t ? `<small>${esc(d.t)}</small>` : ''}</button>`; }).join('')}`}` : '<div class="sub">地圖上半透明的棋子，就是他們這一回合要去的地方。想改的話，按下面的「取消」，部隊會回到這裡，再重新下令。</div>'}
        ${mine.length ? `<ul class="olist">${mine.map(([o, i]) => `<li><span>${ordHtml(o, label, me)}</span><button data-del="${i}">取消</button></li>`).join('')}</ul>` : ''}
        <button class="btn" data-a="unsel" style="margin-top:10px;width:100%">好了，看別的地方</button></div>`;
    } else {
      const chips = [['report', v.lastTurn ? '戰報' : '怎麼玩'], ['orders', `命令（${orders.length}）`], ['rules', '規則']];
      tabsEl.innerHTML = chips.map(([k, t]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${t}</button>`).join('');
      if (tab === 'rules') h = `<div class="card">${rulesHtml(c)}</div>`;
      else if (tab === 'orders') h = `${alert}<div class="card${lock ? ' locked' : ''}"><h2>第 ${v.turn} 回合的命令</h2>${orders.length ? `<ul class="olist">${orders.map((o, i) => `<li><span>${ordHtml(o, label, me)}</span><button data-del="${i}">取消</button></li>`).join('')}</ul>` : '<div class="sub">還沒有命令：所有部隊原地駐守。</div>'}<div class="hint" style="margin-top:8px">點地圖上自己的部隊來下令。沒下令的部隊留在原地駐守。<b>只有站在糧道上的部隊</b>，停留滿一回合才會完成防禦工事（防守戰力加倍）；其他地方不會。</div></div>`;
      else if (v.lastTurn) h = `${alert}<div class="card"><h2>第 ${v.lastTurn} 回合戰報</h2>${repList(noMoves(v.report))}<div class="row" style="margin-top:8px"><button class="btn" data-a="replay">在地圖上重播</button></div><div class="hint" style="margin-top:10px">接著下第 ${v.turn} 回合的命令：<b>點地圖上自己的部隊</b>。</div></div>
        ${v.history.length > 1 ? `<details><summary>先前各回合戰報</summary>${[...v.history].reverse().slice(1).map(x => `<div><b>第 ${x.turn} 回合</b>${repList(x.lines)}</div>`).join('')}</details>` : ''}`;
      else h = `<div class="card"><h2>你是${SN[me]}：三句話看懂</h2><ul class="rep">
        <li><b>${me === 'red' ? '左邊（西）是我方，右邊（東）是敵方。' : '右邊（東）是我方，左邊（西）是敵方。'}</b>部隊都在本陣裡。糧車每一回合從${me === 'red' ? '南邊' : '東北邊'}的糧倉，沿著那條黃色大路（糧道）運進本陣。<b>敵方的糧道在哪裡，地圖上沒有標</b>：派兵走到它旁邊那一格，看到糧車經過，那條路才會標出來。</li>
        <li><b>敵軍站上你的糧道，你就斷糧。</b>存糧只夠 ${c.stock} 回合；吃完全軍戰力減半，再 ${c.starve} 回合就潰散。反過來，你也可以派兵走北路或南路繞過去，站上敵人的糧道。</li>
        <li><b>點自己的部隊，選要派幾個，再點要去的地方。</b>步卒一回合走一格，騎兵走兩格。走進<b>看得到敵軍</b>的點位就開打，人多的贏（騎兵半路才撞見的敵軍不會打，先停下；但雙方同時趕到同一個空點位會當場開打）；有防禦工事的守軍戰力加倍（本陣三倍），站在河谷低處的減半。</li></ul>
        <div class="hint">灰影加問號＝看不到的地方。下好命令按最下面「送出」。</div></div>`;
    }
    pane.innerHTML = h;
    bar.style.display = 'flex';
    bar.innerHTML = lock ? `<button class="sent" data-a="unsend">✓ 第 ${v.turn} 回合命令已送出${SOLO ? '' : '，等老師結算'}（按這裡收回重下）</button>` : `<button data-a="send">送出第 ${v.turn} 回合命令（${orders.length ? orders.length + ' 道' : '全軍原地駐守'}）</button>`;
  }
  const select = n => { sel = n; pick = { inf: 0, cav: 0 }; };
  const go = n => { if (!sel || !reach().includes(n)) return false; orders.push({ from: sel, path: pathTo(n), inf: pick.inf, cav: pick.cav }); toast(`已下令：${units(pick.inf, pick.cav)} → ${label(n)}`); const r = remain(sel); if (r.inf + r.cav > 0) pick = { inf: 0, cav: 0 }; else sel = null; tab = 'orders'; return true; };
  tabsEl.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b || playing) return; tab = b.dataset.tab; render(); pane.scrollTop = 0; });
  mapbox.addEventListener('click', e => {
    const hsp = e.target.closest('.hot'); if (!hsp || !v || playing || sent()) return; const n = hsp.dataset.node;
    if (sel && n !== sel && go(n)) { render(); return; }
    if (v.mine[n]) { if (sel === n) sel = null; else select(n); } else { sel = null; if (v.enemy[n]) toast(`敵軍 ${units(v.enemy[n].inf, v.enemy[n].cav)}${v.enemy[n].dug ? '（有防禦工事）' : ''}`, '#52606d'); else { const inc = orders.filter(o => o.path[o.path.length - 1] === n); if (inc.length) { tab = 'orders'; toast(`${label(n)}：你已經下令 ${inc.map(o => units(o.inf, o.cav) + '（從' + label(o.from) + '）').join('、')} 到這裡。要改請在下面按「取消」`, '#52606d'); } else toast(v.see.includes(n) ? `${label(n)}：這裡沒有我方部隊。先點自己的棋子，再點要去的地方` : `${label(n)}：看不到`, '#52606d'); } }
    render(); pane.scrollTop = 0;
  });
  pane.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t || t.disabled || !v) return;
    if (t.dataset.a === 'replay') return void playback();
    if (t.dataset.a === 'again') { setPlayed(''); prev = null; net.set('cmd', 'new' + Date.now()); return; }
    if (sent()) return;
    if (t.dataset.a === 'unsel') sel = null;
    else if (t.dataset.p) { const r = remain(sel); pick[t.dataset.p] = Math.max(0, Math.min(r[t.dataset.p], pick[t.dataset.p] + Number(t.dataset.d))); }
    else if (t.dataset.q) { const r = remain(sel), q = t.dataset.q; pick = { inf: q === 'cav' ? 0 : r.inf, cav: q === 'inf' ? 0 : r.cav }; }
    else if (t.dataset.go) go(t.dataset.go);
    else if (t.dataset.del != null) orders.splice(Number(t.dataset.del), 1);
    else return;
    render();
  });
  bar.addEventListener('click', async e => {
    const b = e.target.closest('button[data-a]'); if (!b || busy || !v) return; busy = true;
    try {
      if (b.dataset.a === 'send') {
        const cp = R.CAMP[me], r = remain(cp), comingHome = orders.some(o => o.path[o.path.length - 1] === cp);
        if (r.inf + r.cav <= 0 && !comingHome && !confirm('注意：送出後我方本陣將無人防守。\n敵軍只要進入本陣，我方立即戰敗。\n\n確定要送出這些命令嗎？')) { toast('已取消送出，可以調整命令', 'var(--warn)'); return; }
        sel = null; toast(`第 ${v.turn} 回合命令已送出`); await net.set(`orders/${me}`, { gid: v.gid, turn: v.turn, o: orders, at: Date.now() }); }
      else { await net.set(`orders/${me}`, null); toast('已收回，可以重新下令', 'var(--warn)'); }
    } finally { busy = false; }
  });
  net.on(`view/${me}`, x => {
    const old = v; v = x && x.v === R.VERSION ? x : null;
    if (v) { const k = v.gid + ':' + v.turn + ':' + v.lastTurn + ':' + v.status; if (k !== key) { key = k; if (old && old.gid === v.gid) { if (old.lastTurn !== v.lastTurn) prev = old; } else { prev = null; if (old) { tab = 'report'; toast(SOLO ? '新的一局開始' : '老師重新開局了', 'var(--gold)'); } } orders = []; sel = null; } }
    render();
    if (v && v.lastTurn) { const pk = v.gid + ':' + v.lastTurn; if (firstLoad) setPlayed(pk); else if (getPlayed() !== pk) playback(); }
    firstLoad = false;
  });
  net.on(`orders/${me}`, x => { ordRaw = x; render(); });
}
