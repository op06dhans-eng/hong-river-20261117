// 無名之戰（二）．分兵令 —— 規則引擎（純邏輯）
// 每一旬雙方同時、秘密決定五件事：
//   一、正面留多少兵，守壘還是出擊　二、糧隊走大道還是小路　三、派多少兵護糧
//   四、派多少兵埋伏在敵方的大道、小路　五、斥候去探敵營還是探敵糧道

export const DEFAULTS = {
  inf: 7, cav: 3,            // 步卒、騎兵（單位數）
  turns: 8,                  // 回合上限（一回合約一旬＝十天）
  stock0: 2, cap: 6,         // 開局存糧、存糧上限（車）
  eat: 2,                    // 每旬全軍吃掉幾車
  main: 3, path: 2,          // 糧隊走大道／小路，平安時運到幾車
  pathEscort: 2,             // 小路狹窄，護糧最多幾個單位（大道不限）
  escortMult: 1.5,            // 護糧部隊結車為陣的戰力倍數
  harass: 1,                 // 被襲擾時運到幾車（被截斷＝0）
  loot: 1,                   // 截斷糧道時奪回幾車（因糧於敵）
  mult: [1, 0.75, 0.5],      // 飢餓 0、1、2 級時的全軍戰力
  collapse: 3,               // 飢餓到幾級潰散
  fort: 2,                   // 守壘的戰力倍數
  walls: 2,                  // 壁壘幾道：外壘被破退守內壘，內壘再破即敗
  breakLoss: 2, breakLoot: 2, // 外壘被破：守軍折損幾個單位、被奪幾車糧
  hardFight: 0.75,           // 攻壘戰力達守壘戰力幾成時，守軍也有折損
  fieldRout: 1.5,            // 雙方都出擊時，戰力比到多少算擊潰
  cavFront: 0.5,             // 騎兵在正面（攻守營壘）的戰力
};

export const VERSION = 2;
export const ROUTE = { main: '大道', path: '小路' };
const other = s => (s === 'red' ? 'blue' : 'red');
const otherRoute = r => (r === 'main' ? 'path' : 'main');
export const sideName = s => (s === 'red' ? '紅軍' : '藍軍');
export const fmt = n => (Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : String(+n.toFixed(2)));
export const multOf = (cfg, hunger) => cfg.mult[Math.min(hunger, cfg.mult.length - 1)];

export function newGame(opts = {}) {
  const cfg = { ...DEFAULTS, ...opts };
  const side = () => ({ inf: cfg.inf, cav: cfg.cav, stock: cfg.stock0, hunger: 0, lost: 0, cuts: 0, harassed: 0, walls: cfg.walls });
  return { v: VERSION, gid: Math.random().toString(36).slice(2, 8), cfg, turn: 1, status: 'playing', result: '', red: side(), blue: side(), firstCut: null, log: [], hist: [], revealed: false };
}

// 把命令修正成合法：沒有分派出去的兵力一律留在正面
export function sanitize(a, o, cfg) {
  const n = v => Math.max(0, Math.floor(Number(v) || 0));
  let inf = a.inf, cav = a.cav;
  const route = o?.route === 'path' ? 'path' : 'main';
  let room = route === 'path' ? (cfg?.pathEscort ?? 99) : 99;
  const ei = w => { const k = Math.min(n(w), inf, room); inf -= k; room -= k; return k; }, ec = w => { const k = Math.min(n(w), cav, room); cav -= k; room -= k; return k; };
  const ti = w => { const k = Math.min(n(w), inf); inf -= k; return k; }, tc = w => { const k = Math.min(n(w), cav); cav -= k; return k; };
  const out = {
    front: { inf: 0, cav: 0, stance: o?.front?.stance === 'attack' ? 'attack' : 'hold' },
    route,
    escort: { inf: ei(o?.escort?.inf), cav: ec(o?.escort?.cav) },
    raid: { main: { inf: ti(o?.raid?.main?.inf), cav: tc(o?.raid?.main?.cav) }, path: { cav: tc(o?.raid?.path?.cav) } },   // 步卒走得慢，只到得了大道
    scout: o?.scout === 'supply' ? 'supply' : 'camp',
  };
  out.front.inf = inf; out.front.cav = cav;
  return out;
}
export const frontPower = (o, cfg) => o.front.inf + o.front.cav * cfg.cavFront;
export const raidPower = (o, route) => (route === 'main' ? o.raid.main.inf + o.raid.main.cav : o.raid.path.cav);
export const escortPower = o => o.escort.inf + o.escort.cav;
// 奇兵遇上糧隊：cut 截斷、harass 襲擾、repel 被擊退
export const raidOutcome = (R, G) => (R > G ? 'cut' : 2 * R > G ? 'harass' : 'repel');

// lean＝模擬用：直接改動傳入的局面、不寫戰報（規則完全相同）
export function resolveTurn(prev, ordersIn, lean = false) {
  const g = lean ? prev : structuredClone(prev);
  if (g.status !== 'playing') return g;
  const cfg = g.cfg, lines = [];
  const say = lean ? () => { } : (t, vis = 'all', m = null) => lines.push({ t, vis, m });
  const O = { red: sanitize(g.red, ordersIn?.red, cfg), blue: sanitize(g.blue, ordersIn?.blue, cfg) };
  const M = { red: multOf(cfg, g.red.hunger), blue: multOf(cfg, g.blue.hunger) };
  const ev = { raid: { red: null, blue: null }, front: null };
  const lose = (s, kind, n) => { const a = g[s]; const k = Math.min(n, a[kind]); a[kind] -= k; a.lost += k; return k; };

  // 1. 糧道：雙方的奇兵各自埋伏，看對方糧隊走不走這條路
  const delivery = { red: cfg[O.red.route], blue: cfg[O.blue.route] }, loot = { red: 0, blue: 0 };
  for (const s of ['red', 'blue']) {
    const e = other(s), o = O[s], d = O[e], route = d.route;
    const R = raidPower(o, route) * M[s], G = escortPower(d) * cfg.escortMult * M[e];
    ev.raid[s] = { route, R, G, idle: raidPower(o, otherRoute(route)), sent: raidPower(o, 'main') + raidPower(o, 'path'),
      units: route === 'main' ? { ...o.raid.main } : { inf: 0, cav: o.raid.path.cav }, out: R > 0 ? raidOutcome(R, G) : 'none' };
  }
  for (const s of ['red', 'blue']) {
    const e = other(s), r = ev.raid[s];
    if (r.idle > 0) say(`${sideName(s)}埋伏在${ROUTE[otherRoute(r.route)]}的奇兵沒等到糧隊，撲空。`, s, { k: 'miss', by: s, route: otherRoute(r.route) });
    if (r.out === 'none') continue;
    const who = `${sideName(s)}奇兵（${[r.units.cav ? `騎兵 ${r.units.cav}` : '', r.units.inf ? `步卒 ${r.units.inf}` : ''].filter(Boolean).join('、')}，戰力 ${fmt(r.R)}）`;
    const where = `在${ROUTE[r.route]}截住${sideName(e)}糧隊（${r.G > 0 ? `護糧結車為陣，戰力 ${fmt(r.G)}` : '沒人護糧'}）`;
    if (r.out === 'cut') {
      delivery[e] = 0; g[e].cuts++; loot[s] += cfg.loot;
      const d = O[e], hadEscort = r.G > 0; if (d.escort.inf > 0) lose(e, 'inf', 1); else if (d.escort.cav > 0) lose(e, 'cav', 1);
      say(`${who}${where}：截斷！這一旬的糧一車也沒運到${cfg.loot ? `，還被奪走 ${cfg.loot} 車` : ''}${hadEscort ? '；護糧部隊折損 1 個單位' : ''}。`, 'all', { k: 'raid', by: s, route: r.route, out: 'cut' });
      if (!g.firstCut) g.firstCut = { side: s, turn: g.turn }; else if (g.firstCut.turn === g.turn && g.firstCut.side !== s) g.firstCut.side = 'both';
    } else if (r.out === 'harass') {
      delivery[e] = Math.min(delivery[e], cfg.harass); g[e].harassed++;
      say(`${who}${where}：襲擾。糧車被燒掉大半，只運到 ${cfg.harass} 車。`, 'all', { k: 'raid', by: s, route: r.route, out: 'harass' });
    } else {
      if (r.units.inf > 0) lose(s, 'inf', 1); else lose(s, 'cav', 1);
      say(`${who}${where}：被擊退，折損 1 個單位，糧隊平安通過。`, 'all', { k: 'raid', by: s, route: r.route, out: 'repel' });
    }
  }

  // 2. 正面
  const F = { red: frontPower(O.red, cfg) * M.red, blue: frontPower(O.blue, cfg) * M.blue };
  const st = { red: O.red.front.stance, blue: O.blue.front.stance };
  let breaker = null;
  const frontLoss = (s, n) => { const k = Math.min(n, O[s].front.inf, g[s].inf); lose(s, 'inf', k); if (k < n) lose(s, 'cav', Math.min(n - k, O[s].front.cav, g[s].cav)); };
  if (st.red === 'attack' && st.blue === 'attack') {
    const hi = F.red >= F.blue ? 'red' : 'blue', lo = other(hi);
    const head = `【兩軍出壘野戰】紅軍戰力 ${fmt(F.red)} 對藍軍戰力 ${fmt(F.blue)}。`;
    if (F[hi] > 0 && (F[lo] <= 0 || F[hi] >= F[lo] * cfg.fieldRout)) { breaker = hi; say(`${head}${sideName(hi)}擊潰對手，乘勝攻破敵壘。`, 'all', { k: 'field', win: hi }); }
    else if (F.red === F.blue) { frontLoss('red', 1); frontLoss('blue', 1); say(`${head}勢均力敵，雙方各折損 1 個單位，各自回壘。`, 'all', { k: 'field', win: null }); }
    else { frontLoss(lo, 2); frontLoss(hi, 1); say(`${head}${sideName(hi)}小勝：${sideName(lo)}折損 2 個單位，${sideName(hi)}折損 1 個單位。`, 'all', { k: 'field', win: null }); }
    ev.front = { type: 'field', F };
  } else if (st.red === 'attack' || st.blue === 'attack') {
    const a = st.red === 'attack' ? 'red' : 'blue', d = other(a), D = F[d] * cfg.fort;
    const head = `【${sideName(a)}出擊攻壘】${sideName(a)}戰力 ${fmt(F[a])}，對${sideName(d)}守壘戰力 ${fmt(F[d])} ×${cfg.fort}＝${fmt(D)}。`;
    if (F[a] > D) { breaker = a; say(`${head}營壘被攻破！`, 'all', { k: 'assault', by: a, win: true }); }
    else if (F[a] > D * cfg.hardFight) { frontLoss(a, 2); frontLoss(d, 1); say(`${head}攻不下來：${sideName(a)}折損 2 個單位，守軍折損 1 個單位。`, 'all', { k: 'assault', by: a, win: false }); }
    else { frontLoss(a, 2); say(`${head}強攻堅壘失利：${sideName(a)}折損 2 個單位，守軍無損。`, 'all', { k: 'assault', by: a, win: false }); }
    ev.front = { type: 'assault', attacker: a, F, D };
  } else ev.front = { type: 'none', F };

  // 3. 糧食：運到、吃掉、飢餓
  for (const s of ['red', 'blue']) {
    const a = g[s], hit = ev.raid[other(s)].out;
    say(`${sideName(s)}糧隊走${ROUTE[O[s].route]}，${hit === 'cut' ? '被截斷，一車也沒到' : hit === 'harass' ? `遭襲擾，只運到 ${delivery[s]} 車` : `平安運到 ${delivery[s]} 車`}${loot[s] ? `；另外奪得敵糧 ${loot[s]} 車` : ''}。`, s, { k: 'grain', side: s, route: O[s].route, hit, n: delivery[s] });
    a.stock += delivery[s] + loot[s];
    if (a.stock >= cfg.eat) { a.stock = Math.min(cfg.cap, a.stock - cfg.eat); if (a.hunger > 0) { a.hunger--; say(a.hunger ? `${sideName(s)}吃飽了一旬，飢餓減輕為第 ${a.hunger} 級。` : `${sideName(s)}吃飽了一旬，不再挨餓，戰力恢復。`, s, { k: 'fed', side: s }); } }
    else { a.stock = 0; a.hunger++; say(`${sideName(s)}存糧不夠吃，飢餓加重到第 ${a.hunger} 級${a.hunger < cfg.collapse ? `（全軍戰力 ×${multOf(cfg, a.hunger)}）` : ''}。`, s, { k: 'hunger', side: s, level: a.hunger }); }
  }

  // 4. 壘破與勝負
  let broken = null;
  if (breaker) {
    const d = other(breaker); g[d].walls--;
    if (g[d].walls <= 0) broken = d;
    else {
      frontLoss(d, cfg.breakLoss);
      const k = Math.min(cfg.breakLoot, g[d].stock); g[d].stock -= k; g[breaker].stock = Math.min(cfg.cap, g[breaker].stock + k);
      say(`${sideName(d)}外壘失守，折損 ${cfg.breakLoss} 個單位、被奪走 ${k} 車糧，退守內壘。內壘再破就全軍潰敗。`, 'all', { k: 'wall', side: d });
    }
  }
  const units = s => g[s].inf + g[s].cav;
  const dead = s => g[s].hunger >= cfg.collapse || units(s) <= 0;
  if (broken) { g.status = breaker + '_win'; g.result = `${sideName(breaker)}攻破${sideName(broken)}最後一道壁壘，${sideName(breaker)}勝。`; g.how = 'break'; }
  else if (dead('red') && dead('blue')) {
    g.how = 'starve';   // 同時潰散：殘兵多的一方算慘勝；再相同，比誰的糧道被截斷次數少
    const w = units('red') !== units('blue') ? (units('red') > units('blue') ? 'red' : 'blue') : g.red.cuts !== g.blue.cuts ? (g.red.cuts < g.blue.cuts ? 'red' : 'blue') : null;
    if (w) { g.status = w + '_win'; g.close = true; g.result = `雙方同時斷糧潰散；${sideName(w)}收攏的殘兵較多，慘勝。`; }
    else { g.status = 'draw'; g.result = '雙方同時斷糧潰散，兩敗俱傷。'; }
  }
  else if (dead('red') || dead('blue')) { const l = dead('red') ? 'red' : 'blue'; g.status = other(l) + '_win'; const wiped = g[l].hunger < cfg.collapse; g.result = wiped ? `${sideName(l)}兵力耗盡，全軍覆沒，${sideName(other(l))}勝。` : `${sideName(l)}斷糧已久，全軍潰散，${sideName(other(l))}勝。`; g.how = wiped ? 'wiped' : 'starve'; }
  else if (g.turn >= cfg.turns) {
    const score = s => g[s].stock - g[s].hunger * cfg.eat;      // 存糧多寡；挨餓的算負數
    const r = score('red'), b = score('blue');
    const w = r !== b ? (r > b ? 'red' : 'blue') : units('red') !== units('blue') ? (units('red') > units('blue') ? 'red' : 'blue') : g.red.cuts !== g.blue.cuts ? (g.red.cuts < g.blue.cuts ? 'red' : 'blue') : null;
    g.how = 'time';
    if (w) { g.status = w + '_win'; g.result = `對峙 ${cfg.turns} 旬，${sideName(other(w))}糧食先撐不住，只能退兵，${sideName(w)}勝。`; }
    else { g.status = 'draw'; g.result = `對峙 ${cfg.turns} 旬，雙方糧食與兵力相當，不分勝負。`; }
  }
  if (g.status !== 'playing') say(g.result, 'all', { k: 'end' });
  g.last = { orders: O, ev, delivery, M, F };
  if (!lean) { g.log.push({ turn: g.turn, lines }); const snap = s => ({ inf: g[s].inf, cav: g[s].cav, stock: g[s].stock, hunger: g[s].hunger, walls: g[s].walls });
    g.hist.push({ turn: g.turn, orders: O, delivery, raid: { red: ev.raid.red.out === 'none' && ev.raid.red.sent > 0 ? 'miss' : ev.raid.red.out, blue: ev.raid.blue.out === 'none' && ev.raid.blue.sent > 0 ? 'miss' : ev.raid.blue.out }, after: { red: snap('red'), blue: snap('blue') } }); }
  if (g.status === 'playing') g.turn++;
  return g;
}

// 沒下令時的預設：全軍守壘、糧隊走大道、不護糧、不出奇兵
export const defaultOrder = () => ({ front: { stance: 'hold' }, route: 'main', escort: { inf: 0, cav: 0 }, raid: { main: { inf: 0, cav: 0 }, path: { cav: 0 } }, scout: 'camp' });

// 某一方看得到的資訊（雙盲：對方的存糧、命令一律不給，除非斥候探到）
export function viewFor(g, s) {
  const e = other(s), L = g.last, lastLog = g.log.at(-1), cfg = g.cfg;
  const pick = lines => lines.filter(l => l.vis === 'all' || l.vis === s).map(l => ({ t: l.t, m: l.m || null }));
  let scout = null;
  if (L) {
    const en = L.orders[e];
    scout = L.orders[s].scout === 'camp'
      ? { type: 'camp', turn: lastLog.turn, front: en.front, stock: g[e].stock, hunger: g[e].hunger }
      : { type: 'supply', turn: lastLog.turn, route: en.route, escort: en.escort };
  }
  const over = g.status !== 'playing';
  return { v: VERSION, gid: g.gid, side: s, turn: g.turn, status: g.status, result: g.result, how: g.how || '', cfg,
    me: { ...g[s] }, enemy: { walls: g[e].walls, lost: g[e].lost }, lastTurn: lastLog ? lastLog.turn : 0, report: lastLog ? pick(lastLog.lines) : [], scout,
    myLast: L ? L.orders[s] : null, history: g.log.map(x => ({ turn: x.turn, lines: pick(x.lines) })),
    revealed: !!g.revealed, final: over ? { hist: g.hist, red: g.red, blue: g.blue } : null };
}
// 投影幕：只有雙方都已經知道的事
export function publicView(g) {
  const lastLog = g.log.at(-1), over = g.status !== 'playing';
  const pub = lines => lines.filter(l => l.vis === 'all').map(l => ({ t: l.t, m: l.m || null }));
  return { v: VERSION, gid: g.gid, turn: g.turn, status: g.status, result: g.result, how: g.how || '', cfg: g.cfg,
    red: { walls: g.red.walls, lost: g.red.lost }, blue: { walls: g.blue.walls, lost: g.blue.lost },
    lastTurn: lastLog ? lastLog.turn : 0, report: lastLog ? pub(lastLog.lines) : [], history: g.log.map(x => ({ turn: x.turn, lines: pub(x.lines) })),
    revealed: !!g.revealed, final: over ? { hist: g.hist, red: g.red, blue: g.blue } : null };
}
