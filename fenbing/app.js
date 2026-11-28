// 無名之戰（二）．糧道 —— 極簡試玩版（沒有立體畫面，只驗證規則好不好玩）
import * as R from './rules.js?v=1';

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const role = params.get('role');                       // red | blue | ref | screen
let room = (params.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
const LOCAL = params.get('local') === '1', LQ = LOCAL ? '&local=1' : '';
const SN = { red: '紅軍', blue: '藍軍' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const parse = v => { if (v == null) return null; if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch (e) { return null; } };
const f = R.fmt;
const app = $('#app'), bar = $('#bar');

function toast(msg, color) {
  const t = $('#toast'); t.textContent = msg; t.style.background = color || 'var(--ok)'; t.style.display = 'block';
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.style.display = 'none'), 2600);
}
function setNet(st, msg) {
  const d = $('#net'); d.className = st;
  d.textContent = st === 'ok' ? '● 已連線' : st === 'local' ? '● 單機測試' : st === 'off' ? '● 連線中斷，重連中…' : '● 連線錯誤：' + (msg || '');
}

// ====================== 同步層（和前一款雙盲推演相同的做法） ======================
async function makeBackend() {
  const cfg = LOCAL ? null : window.FIREBASE_CONFIG;
  if (cfg) try {
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    const { getDatabase, ref, onValue, set } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js');
    const db = getDatabase(initializeApp(cfg));
    onValue(ref(db, '.info/connected'), s => setNet(s.val() ? 'ok' : 'off'));
    const P = p => ref(db, `hong/FB_${room}/${p}`);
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
  let bc = null; try { bc = new BroadcastChannel('fenbing'); } catch (e) { }
  const pre = `fenbing:${room}:`, subs = {};
  const read = p => parse(store.get(pre + p));
  const fire = p => (subs[p] || []).forEach(cb => cb(read(p)));
  if (bc) bc.onmessage = e => { if (e.data && e.data.room === room) fire(e.data.p); };
  addEventListener('storage', e => { if (e.key && e.key.startsWith(pre)) fire(e.key.slice(pre.length)); });
  return {
    set: (p, v) => { store.set(pre + p, JSON.stringify(v ?? null)); try { bc?.postMessage({ room, p }); } catch (e) { } fire(p); return Promise.resolve(); },
    on: (p, cb) => { (subs[p] ||= []).push(cb); cb(read(p)); },
  };
}

// ====================== 共用的小元件 ======================
const grain = (n, cap) => `<span class="grain">${Array.from({ length: cap }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const walls = n => `<span class="wall">${'◆'.repeat(n)}${'◇'.repeat(Math.max(0, 2 - n))}</span>`;
const hungerPill = (h, cfg) => (h >= cfg.collapse ? '<span class="pill h2">斷糧潰散</span>' : h <= 0 ? '<span class="pill">吃得飽</span>' : `<span class="pill h${Math.min(h, 2)}">飢餓第 ${h} 級｜戰力 ×${R.multOf(cfg, h)}</span>`);
const units = (i, c) => `步卒 ${i}、騎兵 ${c}`;
const ordText = o => `正面 ${units(o.front.inf, o.front.cav)}（${o.front.stance === 'attack' ? '出擊' : '守壘'}）｜糧隊走${R.ROUTE[o.route]}，護糧 ${units(o.escort.inf, o.escort.cav)}｜奇兵：大道 ${units(o.raid.main.inf, o.raid.main.cav)}、小路 騎兵 ${o.raid.path.cav}｜斥候探${o.scout === 'camp' ? '敵營' : '敵糧道'}`;
const repList = lines => (lines.length ? `<ul class="rep">${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : '<div class="sub">這一旬沒有戰事。</div>');
const RAID = { cut: '截斷', harass: '襲擾', repel: '被擊退', miss: '撲空', none: '—' };

function reviewTable(fin, first = 'red') {
  const one = s => `<div class="scroll"><table><tr><th colspan="5" class="${s === 'red' ? 'tagR' : 'tagB'}">${SN[s]}</th></tr><tr><th>旬</th><th>正面</th><th>糧隊</th><th>奇兵</th><th>糧食</th></tr>
  ${fin.hist.map(h => { const o = h.orders[s], a = h.after[s];
    return `<tr><td>${h.turn}</td><td class="${s[0]}">${o.front.inf}步${o.front.cav}騎<br>${o.front.stance === 'attack' ? '出擊' : '守壘'}</td><td>${R.ROUTE[o.route]}<br>護 ${o.escort.inf + o.escort.cav}</td><td>大 ${o.raid.main.inf + o.raid.main.cav}／小 ${o.raid.path.cav}<br>${RAID[h.raid[s]]}</td><td>到 ${h.delivery[s]}<br>存 ${a.stock}${a.hunger ? `／餓${a.hunger}` : ''}</td></tr>`; }).join('')}</table></div>`;
  const second = first === 'red' ? 'blue' : 'red';
  return `<div class="cols">${one(first)}${one(second)}</div>
  <div class="sub" style="margin-top:6px">糧隊欄「護」是護糧的單位數；奇兵欄是埋伏在對方大道／小路的單位數與結果；糧食欄是這一旬運到幾車、旬末存糧（餓＝飢餓級數）。</div>`;
}
const REVEAL = `<div class="card"><h2>這一仗的原型：長平之戰（西元前 260 年）</h2>
<p><span class="tagR">紅軍是秦軍</span>，<span class="tagB">藍軍是趙軍</span>。兩軍在長平築壘對峙。趙將廉頗堅壁不出，秦軍攻不下來；趙王嫌他怯戰，改派趙括。趙括一到就出壘進攻。</p>
<p>秦將白起假裝敗退，把趙軍引到秦軍壁壘前，另外派出兩支奇兵：<b>二萬五千人繞到趙軍背後，五千騎兵插進趙軍與營壘之間</b>，趙軍被切成兩段，糧道斷絕。秦王聽說趙軍糧道已斷，親自到河內，徵發十五歲以上的男子全數趕赴長平，攔截趙國的援軍與糧食。</p>
<p>趙軍斷糧四十六天，分四隊輪番突圍都衝不出去，趙括親自率精兵搏戰，中箭身亡，趙軍投降。（《史記．白起王翦列傳》）</p>
<p><b>對照你們剛才的對局：</b></p>
<ul class="rep"><li>兩軍堅壁對峙時，正面強攻的代價極高；截斷糧道是打破僵局的另一條路。</li>
<li>截糧要有條件：敢分兵、有跑得快的騎兵、斥候先探清楚、正面還要留夠兵力牽制對方。</li>
<li>被截的一方只有兩條路：護住糧道，或趁還有力氣突圍。餓了才突圍，多半衝不出去。</li></ul></div>`;
function rulesHtml(c) {
  return `<details><summary>規則速查</summary>
  <ul class="rep">
  <li>雙方各有步卒 ${c.inf}、騎兵 ${c.cav}。開局存糧 ${c.stock0} 車，每旬吃掉 ${c.eat} 車，最多存 ${c.cap} 車。最多打 ${c.turns} 旬。</li>
  <li><b>糧隊</b>走大道平安運到 ${c.main} 車；走小路只有 ${c.path} 車，但小路只有騎兵到得了，而且路窄，護糧最多 ${c.pathEscort} 個單位。</li>
  <li><b>護糧</b>部隊結車為陣，戰力 ×${c.escortMult}。<b>奇兵</b>埋伏在對方的大道或小路，對方糧隊沒走那條路就撲空。</li>
  <li>奇兵戰力 ＞ 護糧戰力：<b>截斷</b>，對方這一旬 0 車，你另外奪得 ${c.loot} 車，對方護糧部隊折 1 個單位。</li>
  <li>奇兵戰力不夠，但兩倍 ＞ 護糧戰力：<b>襲擾</b>，對方只運到 ${c.harass} 車。再弱就<b>被擊退</b>，奇兵折 1 個單位。</li>
  <li><b>正面</b>：步卒戰力 1、騎兵 ${c.cavFront}。守壘戰力 ×${c.fort}。出擊的戰力超過對方守壘戰力就攻破一道壁壘；攻不破，出擊方折 2 個單位。雙方都出擊就是野戰，戰力達對方 ${c.fieldRout} 倍才算擊潰。</li>
  <li>壁壘有 ${c.walls} 道。外壘被破：折 ${c.breakLoss} 個單位、被奪走 ${c.breakLoot} 車糧；內壘再破就輸了。</li>
  <li>存糧不夠吃就<b>挨餓</b>：第 1 級全軍戰力 ×${c.mult[1]}，第 2 級 ×${c.mult[2]}，第 ${c.collapse} 級全軍潰散。吃飽一旬減一級。</li>
  <li>打滿 ${c.turns} 旬：存糧多的一方勝（糧食先撐不住的一方只能退兵）。</li>
  <li><b>斥候</b>探敵營：知道對方上一旬正面留多少兵、現在存糧多少。探敵糧道：知道對方上一旬糧隊走哪條路、多少兵護糧。</li>
  </ul></details>`;
}
function qrBlock() {
  const base = location.origin + location.pathname;
  const url = r => `${base}?role=${r}&room=${room}${LQ}`;
  const qr = t => { try { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 3, margin: 1, scalable: true }); } catch (e) { return ''; } };
  return `<div class="qr">${[['red', '紅軍'], ['blue', '藍軍'], ['screen', '投影畫面']].map(([r, n]) => `<div><b class="${r === 'red' ? 'tagR' : r === 'blue' ? 'tagB' : ''}">${n}</b>${qr(url(r))}<a href="${url(r)}" target="_blank">${esc(url(r))}</a></div>`).join('')}</div>`;
}

// ====================== 首頁 ======================
if (!['red', 'blue', 'ref', 'screen'].includes(role) || !room) {
  if (role === 'ref') { location.search = `?role=ref&room=${Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('')}${LQ}`; }
  else {
    app.innerHTML = `<div class="card"><h2>無名之戰（二）</h2>
    <div class="sub">兩軍隔河築壘對峙。誰的糧食先撐不住，誰就輸。（極簡試玩版：沒有立體畫面，先試規則。）</div>
    <p>同學請掃描老師畫面上的 QR 碼，或輸入房號：</p>
    <input id="hroom" placeholder="房號（四碼）" maxlength="8" autocapitalize="characters">
    <div class="row"><button class="btn" id="hr" style="flex:1;background:var(--red);border-color:var(--red);color:#fff">加入紅軍</button>
    <button class="btn" id="hb" style="flex:1;background:var(--blue);border-color:var(--blue);color:#fff">加入藍軍</button></div></div>
    <div class="card"><button class="btn go" id="hk" style="width:100%">我是老師：開一局新對戰</button>
    <p class="sub" style="margin:10px 0 0">想在同一台電腦上自己試：<a href="?role=ref&room=TEST&local=1">按這裡開單機測試</a>，再從老師畫面上的連結開紅軍、藍軍視窗（同一個瀏覽器）。</p></div>`;
    const go = r => { const code = $('#hroom').value.trim().toUpperCase(); if (!code) { $('#hroom').focus(); $('#hroom').placeholder = '請先輸入房號'; return; } location.search = `?role=${r}&room=${encodeURIComponent(code)}`; };
    $('#hr').onclick = () => go('red'); $('#hb').onclick = () => go('blue'); $('#hk').onclick = () => (location.search = '?role=ref');
  }
  await new Promise(() => { });
}

document.body.className = role + (role === 'ref' || role === 'screen' ? ' wide' : '');
$('#top .side').textContent = role === 'ref' ? `老師（裁判）｜房號 ${room}` : role === 'screen' ? `投影｜房號 ${room}` : `你是${SN[role]}`;
const net = await makeBackend();
if (!net) {
  app.innerHTML = `<div class="card"><h2>連不上線</h2><p>這台裝置載入不了連線程式，可能是網路不通，或網路擋住了 Google 的服務。請換一個網路（例如手機熱點）再重新整理。</p></div>`;
  await new Promise(() => { });
}
const setTurn = (t, max, over) => ($('#tturn').textContent = over ? '已結束' : `第 ${t}／${max} 旬`);

// ====================== 老師（裁判） ======================
if (role === 'ref') {
  let g = null; const ord = { red: null, blue: null }; let arm = '';
  const publish = () => { net.set('full', g); net.set('view/red', R.viewFor(g, 'red')); net.set('view/blue', R.viewFor(g, 'blue')); net.set('view/public', R.publicView(g)); };
  const fresh = () => { g = R.newGame(); publish(); net.set('orders/red', null); net.set('orders/blue', null); };
  const valid = s => ord[s] && ord[s].gid === g.gid && ord[s].turn === g.turn;
  const resolve = () => {
    g = R.resolveTurn(g, { red: valid('red') ? ord.red.o : R.defaultOrder(), blue: valid('blue') ? ord.blue.o : R.defaultOrder() });
    publish(); net.set('orders/red', null); net.set('orders/blue', null);
    toast(g.status === 'playing' ? `第 ${g.turn - 1} 旬已結算` : '對戰結束');
  };
  const render = () => {
    if (!g) return;
    const over = g.status !== 'playing'; setTurn(g.turn, g.cfg.turns, over);
    const both = valid('red') && valid('blue');
    const row = s => { const a = g[s]; return `<tr><td class="${s[0]}">${SN[s]}</td><td>${a.inf}</td><td>${a.cav}</td><td>${a.stock}</td><td>${a.hunger}</td><td>${a.walls}</td><td>${a.lost}</td><td>${a.cuts}</td></tr>`; };
    const sub = s => (valid(s) ? `<div><b class="${s === 'red' ? 'tagR' : 'tagB'}">${SN[s]}　✓ 已下令</b><div class="sub">${esc(ordText(R.sanitize(g[s], ord[s].o, g.cfg)))}</div></div>` : `<div><b class="${s === 'red' ? 'tagR' : 'tagB'}">${SN[s]}　還在討論…</b><div class="sub">尚未送出命令</div></div>`);
    app.innerHTML = `
    ${over ? `<div class="res">${esc(g.result)}</div>` : ''}
    <div class="cols">
      <div>
        ${over ? `<div class="card"><h2>對戰結束</h2><div class="row">
            <button class="btn go" data-a="reveal" ${g.revealed ? 'disabled' : ''}>${g.revealed ? '已揭曉戰役' : '揭曉這是哪一場戰役'}</button>
            <button class="btn danger" data-a="restart">${arm === 'restart' ? '再按一次確定重新開始' : '重新開始一局'}</button></div>
            <p class="sub">按「揭曉」後，學生手機與投影幕會出現戰役說明。</p></div>`
        : `<div class="card"><h2>第 ${g.turn} 旬：等雙方下令</h2>
            <div class="cols" style="grid-template-columns:1fr 1fr">${sub('red')}${sub('blue')}</div>
            <div class="row" style="margin-top:12px">
              <button class="btn go" data-a="resolve" ${both ? '' : 'disabled'}>結算這一旬</button>
              <button class="btn" data-a="force">${arm === 'force' ? '再按一次確定（沒下令的一方算全軍守壘）' : '不等了，直接結算'}</button>
              <button class="btn danger" data-a="restart">${arm === 'restart' ? '再按一次確定重新開始' : '重新開始'}</button>
            </div></div>`}
        <div class="card"><h2>雙方現況（只有老師看得到）</h2>
          <div class="scroll"><table><tr><th></th><th>步卒</th><th>騎兵</th><th>存糧</th><th>飢餓</th><th>壁壘</th><th>折損</th><th>被截斷</th></tr>${row('red')}${row('blue')}</table></div></div>
        <div class="card"><h2>入口</h2>${qrBlock()}<p class="sub" style="margin-bottom:0">房號 ${room}。學生掃 QR 碼；投影幕開「投影畫面」。${LOCAL ? '（單機測試：請在同一個瀏覽器開這些連結。）' : ''}</p></div>
      </div>
      <div>
        ${g.hist.length ? `<div class="card"><h2>逐旬對照</h2>${reviewTable(g)}</div>` : ''}
        <div class="card"><h2>完整戰報</h2>${g.log.length ? [...g.log].reverse().map(x => `<div style="margin-bottom:8px"><b>第 ${x.turn} 旬</b><ul class="rep">${x.lines.map(l => `<li>${l.vis === 'all' ? '' : `<span class="sub">〔只有${SN[l.vis]}知道〕</span>`}${esc(l.t)}</li>`).join('')}</ul></div>`).join('') : '<div class="sub">還沒有戰報。</div>'}</div>
        ${rulesHtml(g.cfg)}
      </div>
    </div>`;
  };
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
    if (a === 'resolve') { arm = ''; resolve(); }
    else if (a === 'reveal') { g.revealed = true; publish(); toast('已揭曉'); }
    else if (a === 'force' || a === 'restart') {
      if (arm !== a) { arm = a; render(); clearTimeout(render._t); render._t = setTimeout(() => { arm = ''; render(); }, 4000); return; }
      arm = ''; if (a === 'force') resolve(); else { fresh(); toast('已重新開始'); }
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
  let v = null; const ord = { red: null, blue: null };
  const render = () => {
    if (!v) { app.innerHTML = `<div class="card"><h2>等老師開局…</h2>${qrBlock()}</div>`; return; }
    const over = v.status !== 'playing'; setTurn(v.turn, v.cfg.turns, over);
    const ok = s => ord[s] && ord[s].gid === v.gid && ord[s].turn === v.turn;
    const box = s => `<div class="card" style="border-top:6px solid var(--${s})"><div class="big ${s === 'red' ? 'tagR' : 'tagB'}">${SN[s]}</div>
      <div>壁壘 ${walls(v[s].walls)}　折損 ${v[s].lost} 個單位</div>
      ${over ? '' : `<div class="big" style="margin-top:6px;color:${ok(s) ? 'var(--ok)' : 'var(--warn)'}">${ok(s) ? '✓ 已下令' : '討論中…'}</div>`}</div>`;
    app.innerHTML = `${over ? `<div class="res">${esc(v.result)}</div>` : `<div class="res">第 ${v.turn} 旬（共 ${v.cfg.turns} 旬）</div>`}
      <div class="cols">${box('red')}${box('blue')}</div>
      ${v.lastTurn ? `<div class="card"><h2>第 ${v.lastTurn} 旬戰報（雙方都知道的部分）</h2>${repList(v.report)}</div>` : `<div class="card"><h2>掃描加入</h2>${qrBlock()}</div>`}
      ${over && v.final ? `<div class="card"><h2>逐旬對照</h2>${reviewTable(v.final)}</div>` : ''}
      ${over && v.revealed ? REVEAL : ''}
      ${v.history.length > 1 ? `<details><summary>先前各旬戰報</summary>${[...v.history].reverse().slice(1).map(x => `<div><b>第 ${x.turn} 旬</b>${repList(x.lines)}</div>`).join('')}</details>` : ''}`;
  };
  net.on('view/public', x => { v = x && x.v === R.VERSION ? x : null; render(); });
  net.on('orders/red', x => { ord.red = x; render(); });
  net.on('orders/blue', x => { ord.blue = x; render(); });
}

// ====================== 紅軍／藍軍 ======================
if (role === 'red' || role === 'blue') {
  const me = role, en = role === 'red' ? 'blue' : 'red';
  let v = null, d = null, key = '', ordRaw = null, busy = false;
  const toOrder = x => ({ front: { stance: x.stance }, route: x.route, escort: { inf: x.ei, cav: x.ec }, raid: { main: { inf: x.mi, cav: x.mc }, path: { cav: x.pc } }, scout: x.scout });
  const fromOrder = o => ({ route: o.route, ei: o.escort.inf, ec: o.escort.cav, mi: o.raid.main.inf, mc: o.raid.main.cav, pc: o.raid.path.cav, stance: o.front.stance, scout: o.scout });
  const clamp = x => fromOrder(R.sanitize(v.me, toOrder(x), v.cfg));
  const saveDraft = () => { try { localStorage.setItem(`fenbing:draft:${room}:${me}`, JSON.stringify({ key, d })); } catch (e) { } };
  const loadDraft = () => { try { const x = JSON.parse(localStorage.getItem(`fenbing:draft:${room}:${me}`)); return x && x.key === key ? x.d : null; } catch (e) { return null; } };
  const sent = () => ordRaw && v && ordRaw.gid === v.gid && ordRaw.turn === v.turn;

  // 態勢示意圖：左邊是我方，右邊是敵方
  function mapSvg(o, F) {
    const mc = 'var(--me)', ec = 'var(--en)';
    const road = (dpath, on, dash) => `<path d="${dpath}" fill="none" stroke="${on ? '#a8741a' : '#cdbf9c'}" stroke-width="${on ? 5 : 3}" ${dash ? 'stroke-dasharray="7 5"' : ''} stroke-linecap="round"/>`;
    const tag = (x, y, t, fill) => `<g><rect x="${x - 42}" y="${y - 11}" width="84" height="16" rx="8" fill="${fill}"/><text x="${x}" y="${y + 1}" font-size="10.5" fill="#fff" text-anchor="middle" font-weight="700">${t}</text></g>`;
    const esc2 = o.escort.inf + o.escort.cav, rm = o.raid.main.inf + o.raid.main.cav, rp = o.raid.path.cav;
    return `<svg class="map" viewBox="0 0 360 176" role="img" aria-label="態勢示意圖">
      ${road('M30 84 Q 78 22 122 78', o.route === 'main')}${road('M30 96 Q 78 158 122 100', o.route === 'path', true)}
      ${road('M330 84 Q 282 22 238 78', false)}${road('M330 96 Q 282 158 238 100', false, true)}
      <circle cx="22" cy="90" r="11" fill="#a8741a"/><text x="22" y="94" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">糧</text>
      <circle cx="338" cy="90" r="11" fill="#a8741a"/><text x="338" y="94" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">糧</text>
      <text x="78" y="16" font-size="11" text-anchor="middle" fill="#5b4a22">我方大道（${v.cfg.main} 車）</text><text x="78" y="171" font-size="11" text-anchor="middle" fill="#5b4a22">我方小路（${v.cfg.path} 車）</text>
      <text x="282" y="16" font-size="11" text-anchor="middle" fill="#5b4a22">敵方大道</text><text x="282" y="171" font-size="11" text-anchor="middle" fill="#5b4a22">敵方小路</text>
      <rect x="124" y="64" width="44" height="52" rx="5" fill="${mc}"/><rect x="192" y="64" width="44" height="52" rx="5" fill="${ec}"/>
      <text x="146" y="82" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">我方</text><text x="146" y="96" font-size="10.5" fill="#fff" text-anchor="middle">步${o.front.inf} 騎${o.front.cav}</text><text x="146" y="110" font-size="10.5" fill="#fff" text-anchor="middle">${o.front.stance === 'attack' ? '出擊 ▶' : '守壘'}</text>
      <text x="214" y="82" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">敵方</text><text x="214" y="100" font-size="13" fill="#fff" text-anchor="middle">？</text>
      <text x="146" y="58" font-size="11" text-anchor="middle" fill="${mc}">${'◆'.repeat(v.me.walls)}${'◇'.repeat(2 - v.me.walls)}</text><text x="214" y="58" font-size="11" text-anchor="middle" fill="${ec}">${'◆'.repeat(v.enemy.walls)}${'◇'.repeat(2 - v.enemy.walls)}</text>
      ${tag(78, o.route === 'main' ? 40 : 142, `糧隊｜護糧 ${esc2}`, esc2 ? mc : '#7b6a45')}
      ${rm ? tag(282, 40, `埋伏 步${o.raid.main.inf} 騎${o.raid.main.cav}`, mc) : ''}${rp ? tag(282, 142, `埋伏 騎${rp}`, mc) : ''}
    </svg>`;
  }
  const step = (k, lab, val, max, note) => `<div class="step"><div class="lab">${lab}${note ? `<div class="sub">${note}</div>` : ''}</div><div class="ctl"><button data-k="${k}" data-d="-1" ${val <= 0 ? 'disabled' : ''} aria-label="減少">−</button><b>${val}</b><button data-k="${k}" data-d="1" ${val >= max ? 'disabled' : ''} aria-label="增加">＋</button></div></div>`;
  const seg = (k, opts, cur) => `<div class="seg">${opts.map(([val, t, s]) => `<button data-k="${k}" data-v="${val}" class="${cur === val ? 'on' : ''}">${t}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;

  function render() {
    if (!v) { app.innerHTML = `<div class="card"><h2>你是${SN[me]}</h2><p>等老師開局…（房號 ${room}）</p></div>`; bar.style.display = 'none'; return; }
    const c = v.cfg, a = v.me, over = v.status !== 'playing'; setTurn(v.turn, c.turns, over);
    const mm = R.multOf(c, a.hunger);
    let h = `<div class="card"><h2>${SN[me]}現況</h2><div class="stat">
      <div><span class="k">兵力</span><b>${a.inf}</b> 步卒　<b>${a.cav}</b> 騎兵</div>
      <div><span class="k">存糧（每旬吃 ${c.eat} 車）</span><b>${a.stock}</b> 車${grain(a.stock, c.cap)}</div>
      <div><span class="k">士兵</span>${hungerPill(a.hunger, c)}</div>
      <div><span class="k">壁壘（剩幾道）</span>我方 ${walls(a.walls)}<br>敵方 ${walls(v.enemy.walls)}</div></div>
      ${v.enemy.lost ? `<div class="sub" style="margin-top:6px">目前已知敵軍折損 ${v.enemy.lost} 個單位。</div>` : ''}</div>`;
    if (over) {
      const win = v.status === me + '_win', draw = v.status === 'draw';
      h += `<div class="res" style="border-color:${win ? 'var(--ok)' : draw ? 'var(--gold)' : '#a01414'}">${win ? '你們贏了！' : draw ? '不分勝負' : '你們輸了'}<div style="font-size:15px;font-weight:400;margin-top:4px">${esc(v.result)}</div></div>`;
      if (v.lastTurn) h += `<div class="card"><h2>最後一旬（第 ${v.lastTurn} 旬）戰報</h2>${repList(v.report)}</div>`;
      if (v.final) h += `<div class="card"><h2>逐旬對照：雙方其實下了什麼命令</h2>${reviewTable(v.final, me)}</div>`;
      h += v.revealed ? REVEAL : `<div class="card"><div class="sub">這一仗的原型是哪一場戰役？等老師揭曉。</div></div>`;
      app.innerHTML = h + rulesHtml(c); bar.style.display = 'none'; return;
    }
    if (v.lastTurn) {
      const s = v.scout; let sc = '';
      if (s && s.type === 'camp') sc = `<b>斥候回報（探敵營）：</b>第 ${s.turn} 旬敵軍正面有 ${units(s.front.inf, s.front.cav)}，${s.front.stance === 'attack' ? '出擊' : '守壘'}。敵軍現在存糧 ${s.stock} 車，${s.hunger ? `已挨餓第 ${s.hunger} 級（戰力 ×${R.multOf(c, s.hunger)}）` : s.stock < c.eat ? '這一旬糧再不到就要挨餓' : '還吃得飽'}。`;
      if (s && s.type === 'supply') sc = `<b>斥候回報（探敵糧道）：</b>第 ${s.turn} 旬敵軍糧隊走<b>${R.ROUTE[s.route]}</b>，護糧 ${units(s.escort.inf, s.escort.cav)}${s.escort.inf + s.escort.cav ? `（結車為陣，戰力 ${f((s.escort.inf + s.escort.cav) * c.escortMult)}）` : '（沒人護糧）'}。`;
      h += `<div class="card"><h2>第 ${v.lastTurn} 旬戰報</h2>${repList(v.report)}${sc ? `<div class="scout">${sc}</div>` : ''}</div>`;
    } else {
      h += `<div class="card"><h2>怎麼玩</h2><ul class="rep">
        <li>兩軍隔著戰線築壘對峙，兵力相同。<b>誰的糧食先撐不住，誰就輸</b>；壁壘被攻破兩道也輸。</li>
        <li>每一旬全組討論，決定下面五件事，按最下面的「送出命令」。對方看不到你們的命令。</li>
        <li>存糧只有 ${a.stock} 車，一旬就吃 ${c.eat} 車：糧隊一被截斷，馬上見底。</li></ul></div>`;
    }
    const o = R.sanitize(a, toOrder(d), c), lock = sent() ? ' locked' : '';
    const ri = a.inf - d.ei - d.mi, rc = a.cav - d.ec - d.mc - d.pc;
    const room2 = d.route === 'path' ? c.pathEscort - d.ei - d.ec : 99;
    const G = (d.ei + d.ec) * c.escortMult * mm, Rm = (d.mi + d.mc) * mm, Rp = d.pc * mm;
    const F = (o.front.inf + o.front.cav * c.cavFront) * mm, D = F * c.fort;
    const eLeft = Math.max(0, c.inf + c.cav - v.enemy.lost), eInf = Math.min(c.inf, eLeft), eMax = eInf + (eLeft - eInf) * c.cavFront;
    const hungerNote = mm < 1 ? `（挨餓，全軍戰力 ×${mm}）` : '';
    h += `<div class="card${lock}"><h2>第 ${v.turn} 旬命令</h2>${mapSvg(o, F)}<div class="sub" style="margin-top:6px">還沒分派的兵力會留在正面：目前正面 ${units(o.front.inf, o.front.cav)}。</div></div>`;
    h += `<div class="card${lock}"><h2><span class="n">1</span>糧隊走哪條路</h2>${seg('route', [['main', '大道', `運 ${c.main} 車｜步卒騎兵都能來截`], ['path', '小路', `運 ${c.path} 車｜只有騎兵到得了`]], d.route)}</div>`;
    h += `<div class="card${lock}"><h2><span class="n">2</span>派多少兵護糧</h2>
      ${step('ei', '步卒護糧', d.ei, d.ei + Math.min(ri, room2))}${step('ec', '騎兵護糧', d.ec, d.ec + Math.min(rc, room2))}
      ${d.route === 'path' ? `<div class="sub">小路狹窄，護糧最多 ${c.pathEscort} 個單位。</div>` : ''}
      <div class="hint ${G > 0 ? '' : 'bad'}">${G > 0 ? `護糧結車為陣，戰力 ${d.ei + d.ec} ×${c.escortMult}＝<b>${f(G)}</b>${hungerNote}。埋伏的敵軍戰力要超過 ${f(G)} 才能截斷；超過 ${f(G / 2)} 會襲擾（只運到 ${c.harass} 車）。${d.route === 'path' ? `小路上對方最多只有 ${c.cav} 個騎兵。` : ''}` : `沒有人護糧：對方只要有 1 個單位埋伏在${R.ROUTE[d.route]}，這一旬的糧就被截斷。`}</div></div>`;
    h += `<div class="card${lock}"><h2><span class="n">3</span>派多少奇兵去截對方的糧</h2>
      ${step('mi', '步卒埋伏敵方大道', d.mi, d.mi + ri)}${step('mc', '騎兵埋伏敵方大道', d.mc, d.mc + rc)}${step('pc', '騎兵埋伏敵方小路', d.pc, d.pc + rc, '步卒走得慢，到不了小路')}
      <div class="hint">${Rm + Rp > 0 ? `埋伏戰力：大道 <b>${f(Rm)}</b>、小路 <b>${f(Rp)}</b>${hungerNote}。對方糧隊只會走其中一條，沒等到的那一邊撲空。戰力要超過對方護糧戰力才截得斷。` : '不派奇兵：對方的糧隊這一旬一定平安。'}</div></div>`;
    h += `<div class="card${lock}"><h2><span class="n">4</span>正面：守壘還是出擊</h2>
      <div class="front">留在正面：${units(o.front.inf, o.front.cav)}</div>
      ${seg('stance', [['hold', '守壘', `戰力 ×${c.fort}`], ['attack', '出擊', '攻不破折 2 個單位']], d.stance)}
      ${d.stance === 'hold'
        ? `<div class="hint ${D >= eMax ? 'good' : 'bad'}">守壘戰力 ${f(F)} ×${c.fort}＝<b>${f(D)}</b>${hungerNote}。${D >= eMax ? `對方就算全軍來攻（最多約 ${f(eMax)}）也攻不破。` : `對方若集中超過 ${f(D)} 的戰力來攻（全軍最多約 ${f(eMax)}），會攻破一道壁壘；你們還剩 ${a.walls} 道。`}</div>`
        : `<div class="hint ${F > 0 ? '' : 'bad'}">出擊戰力 <b>${f(F)}</b>${hungerNote}（步卒 1、騎兵 ${c.cavFront}）。對方守壘戰力是正面兵力 ×${c.fort}：對方正面只要有 ${Math.ceil(F / c.fort - 1e-9)} 個步卒以上就攻不破，攻不破你們折損 2 個單位。${v.scout && v.scout.type === 'camp' ? `斥候上一旬看到敵軍正面 ${units(v.scout.front.inf, v.scout.front.cav)}。` : ''}</div>`}</div>`;
    h += `<div class="card${lock}"><h2><span class="n">5</span>斥候去哪裡</h2>${seg('scout', [['camp', '探敵營', '正面兵力、存糧'], ['supply', '探敵糧道', '走哪條路、多少護糧']], d.scout)}<div class="sub">斥候是另外一小隊，不占兵力；下一旬回報。</div></div>`;
    h += rulesHtml(c);
    if (v.history.length > 1) h += `<details><summary>先前各旬戰報</summary>${[...v.history].reverse().slice(1).map(x => `<div><b>第 ${x.turn} 旬</b>${repList(x.lines)}</div>`).join('')}</details>`;
    app.innerHTML = h;
    bar.style.display = 'flex';
    bar.innerHTML = sent() ? `<button class="sent" data-a="unsend">✓ 第 ${v.turn} 旬命令已送出，等老師結算（按這裡收回重下）</button>` : `<button data-a="send">送出第 ${v.turn} 旬命令</button>`;
  }
  app.addEventListener('click', e => {
    const b = e.target.closest('button[data-k]'); if (!b || b.disabled || !v || sent()) return;
    const k = b.dataset.k;
    if (b.dataset.d) d[k] = Math.max(0, d[k] + Number(b.dataset.d)); else d[k] = b.dataset.v;
    d = clamp(d); saveDraft(); render();
  });
  bar.addEventListener('click', async e => {
    const b = e.target.closest('button[data-a]'); if (!b || busy || !v) return; busy = true;
    try {
      if (b.dataset.a === 'send') { await net.set(`orders/${me}`, { gid: v.gid, turn: v.turn, o: toOrder(clamp(d)), at: Date.now() }); toast(`第 ${v.turn} 旬命令已送出`); }
      else { await net.set(`orders/${me}`, null); toast('已收回，可以重新下令', 'var(--warn)'); }
    } finally { busy = false; }
  });
  net.on(`view/${me}`, x => {
    const prevTurn = v ? v.turn : 0, prevGid = v ? v.gid : '';
    v = x && x.v === R.VERSION ? x : null;
    if (v) {
      const k = v.gid + ':' + v.turn;
      if (k !== key) {
        key = k;
        d = loadDraft() || (v.myLast ? fromOrder(v.myLast) : fromOrder(R.defaultOrder()));
        d = clamp(d);
        if (v.status === 'playing' && prevGid === v.gid && v.turn > prevTurn && prevTurn) { toast(`第 ${v.turn} 旬開始：已帶入上一旬的命令，請檢查後再送出`, 'var(--gold)'); scrollTo(0, 0); }
        else if (prevGid && prevGid !== v.gid) { toast('老師重新開局了', 'var(--gold)'); scrollTo(0, 0); }
      } else d = clamp(d);
    }
    render();
  });
  net.on(`orders/${me}`, x => { ordRaw = x; render(); });
}
