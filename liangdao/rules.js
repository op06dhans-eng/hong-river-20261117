// 無名之戰（二）．糧道 —— 棋盤版規則（純邏輯）
// 兩軍隔著河谷築壘對峙；各自的糧食沿著「遠段→近段→本陣」這條糧道運上來。
// 部隊像棋子一樣在點位之間移動：敵軍站上糧道，糧就運不到；斷糧久了全軍潰散。
export const VERSION = 12;
export const DEFAULTS = {
  inf: 8, cav: 2,      // 步卒、騎兵（單位數）
  turns: 12,           // 回合上限
  stock: 2,            // 本陣存糧（回合），也是上限
  starve: 3,           // 斷糧後再撐幾回合就潰散
  fort: 2,             // 有壘可守（本陣，或原地駐守滿一回合）的防守倍數
  ford: 0.5,           // 人在河谷裡（低處）的戰力
  hungry: 0.5,         // 斷糧時的戰力
  sightInf: 1, sightCav: 1,   // 只看得到相鄰一格：兩軍靠近（遭遇）才看得到彼此
  scout: 3,            // 第幾回合結束時，還沒找到敵方糧道的一方會收到斥候回報
  iso: 3,              // 被敵軍隔開（回不了本陣）幾回合就潰散
};
const N = (own, kind, x, y, name, lab) => ({ own, kind, x, y, name, lab });
// 棋盤依《中國歷代戰爭史》附圖六十五的態勢配置：紅軍壁壘在西、藍軍壁壘在東，中間隔著河谷；
// 北路繞山嶺通到藍軍背後的糧道遠段，南路沿河谷南岸通到藍軍陣前，東路從藍軍壁壘東側繞到糧道遠段。
// 紅軍的糧從南邊來，藍軍的糧從東北來。座標：左西右東、上北下南（畫布 460×440）。lab＝地名標籤相對位置。
export const BOARD = { w: 460, h: 440, depot: { red: [118, 424], blue: [424, 14] } };
export const NODES = {
  rC: N('red', 'camp', 66, 250, '紅軍本陣', [10, 44, 'end']), rR2: N('red', 'road2', 88, 322, '南谷口', [-25, 4, 'end']), rR1: N('red', 'road1', 102, 384, '南山道', [26, 4, 'start']),
  bC: N('blue', 'camp', 360, 166, '藍軍本陣', [0, 42, 'middle']), bR2: N('blue', 'road2', 360, 98, '東北谷口', [-20, 22, 'end']), bR1: N('blue', 'road1', 380, 38, '東北山道', [-26, 4, 'end']),
  gp: N(null, 'hill', 150, 214, '前哨高地', [0, 34, 'middle']), dv: N(null, 'ford', 226, 206, '河谷', [0, -22, 'middle']), bq: N(null, 'hill', 296, 190, '藍軍陣前', [0, -26, 'middle']),
  lw: N(null, 'hill', 50, 172, '西北坡', [0, -26, 'middle']), nh: N(null, 'hill', 74, 92, '西北山口', [0, -26, 'middle']), nw: N(null, 'hill', 164, 58, '北嶺西段', [0, -26, 'middle']), ne: N(null, 'hill', 258, 56, '北嶺東段', [0, -26, 'middle']),
  rw: N(null, 'hill', 188, 338, '南坡', [0, 34, 'middle']), ds: N(null, 'hill', 280, 338, '河谷南岸', [0, 34, 'middle']), bs: N(null, 'hill', 306, 262, '陣前南坡', [0, 34, 'middle']), em: N(null, 'hill', 376, 340, '東山道', [0, 34, 'middle']), er: N(null, 'hill', 418, 214, '東嶺', [0, 34, 'middle']),
};
export const EDGES = [['rR1', 'rR2'], ['rR2', 'rC'], ['bR1', 'bR2'], ['bR2', 'bC'],
  ['rC', 'gp'], ['gp', 'dv'], ['dv', 'bq'], ['bq', 'bC'],                    // 正面
  ['rC', 'lw'], ['lw', 'nh'], ['nh', 'nw'], ['nw', 'ne'], ['ne', 'bR1'], ['ne', 'bR2'], ['ne', 'bq'],   // 北路：北嶺東段同時通到藍軍糧道遠段與近段
  ['rR2', 'rw'], ['rR1', 'rw'], ['rw', 'ds'], ['ds', 'bs'], ['bs', 'bq'],                  // 南路：南坡同時通到紅軍糧道近段與遠段
  ['ds', 'em'], ['em', 'er'], ['er', 'bR1']];                                 // 東路
export const ADJ = {}; for (const k in NODES) ADJ[k] = [];
for (const [a, b] of EDGES) { ADJ[a].push(b); ADJ[b].push(a); }
export const CAMP = { red: 'rC', blue: 'bC' };
export const ROAD = { red: ['rR1', 'rR2'], blue: ['bR1', 'bR2'] };
export const ONROAD = n => ROAD.red.includes(n) || ROAD.blue.includes(n);
export const other = s => (s === 'red' ? 'blue' : 'red');
export const sideName = s => (s === 'red' ? '紅軍' : '藍軍');
export const nodeName = n => NODES[n].name;
export const isFord = n => NODES[n].kind === 'ford';
export function dist(a, b) { if (a === b) return 0; const seen = { [a]: 0 }, q = [a]; while (q.length) { const x = q.shift(); for (const y of ADJ[x]) if (!(y in seen)) { seen[y] = seen[x] + 1; if (y === b) return seen[y]; q.push(y); } } return 99; }
export const fmt = n => (Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : String(+n.toFixed(2)));
const ustr = (i, c) => [i ? `步卒 ${i}` : '', c ? `騎兵 ${c}` : ''].filter(Boolean).join('、') || '無';
const cnt = u => (u ? u.inf + u.cav : 0);

export function newGame(opts = {}) {
  const cfg = { ...DEFAULTS, ...opts };
  return { v: VERSION, gid: Math.random().toString(36).slice(2, 8), cfg, turn: 1, status: 'playing', result: '', how: '',
    u: { red: { rC: { inf: cfg.inf, cav: cfg.cav } }, blue: { bC: { inf: cfg.inf, cav: cfg.cav } } }, dug: { red: {}, blue: {} },
    stock: { red: cfg.stock, blue: cfg.stock }, starve: { red: 0, blue: 0 }, cut: { red: null, blue: null }, cutTurns: { red: 0, blue: 0 }, known: { red: [], blue: [] }, pub: { red: false, blue: false }, iso: { red: {}, blue: {} }, lost: { red: 0, blue: 0 }, firstCut: null, log: [], hist: [], revealed: false };
}
export const hasDug = (g, s, n) => !isFord(n) && (n === CAMP[s] || !!g.dug[s][n]);
// 某一方在點位 n 的部隊，能不能不經過敵軍走回自己的本陣（或走到緊鄰糧倉的糧道遠段）；不能就是「被孤立」
export function linked(g, s, n) {
  const e = other(s), blocked = m => cnt(g.u[e][m]) > 0, goal = m => m === CAMP[s] || m === ROAD[s][0];
  if (goal(n)) return true; const seen = new Set([n]), q = [n];
  while (q.length) { const x = q.shift(); for (const y of ADJ[x]) { if (seen.has(y) || blocked(y)) continue; if (goal(y)) return true; seen.add(y); q.push(y); } }
  return false;
}
// 某一方現在看得見哪些點位
export function sightOf(g, s) {
  const see = new Set();
  for (const n in g.u[s]) { const u = g.u[s][n]; if (!cnt(u)) continue; const r = u.cav ? g.cfg.sightCav : g.cfg.sightInf; for (const m in NODES) if (dist(n, m) <= r) see.add(m); }
  return see;
}
// 把命令修正成合法：{ from, path:[一步] 或 [兩步，只限純騎兵], inf, cav }
export function sanitize(g, s, list) {
  const left = {}; for (const n in g.u[s]) left[n] = { ...g.u[s][n] };
  const out = [];
  for (const o of Array.isArray(list) ? list : []) {
    if (!o || !left[o.from] || !Array.isArray(o.path) || !o.path.length) continue;
    let inf = Math.max(0, Math.min(Math.floor(+o.inf || 0), left[o.from].inf)), cav = Math.max(0, Math.min(Math.floor(+o.cav || 0), left[o.from].cav));
    if (inf + cav === 0) continue;
    const p = o.path.slice(0, 2);
    if (!ADJ[o.from].includes(p[0])) continue;
    if (p.length === 2 && (inf > 0 || !ADJ[p[0]].includes(p[1]) || p[1] === o.from)) p.length = 1;
    left[o.from].inf -= inf; left[o.from].cav -= cav; out.push({ from: o.from, path: p, inf, cav });
  }
  return out;
}

export function resolveTurn(prev, ordersIn, lean = false) {
  const g = lean ? prev : structuredClone(prev);
  if (g.status !== 'playing') return g;
  const cfg = g.cfg, lines = [], S = ['red', 'blue'];
  const say = lean ? () => { } : (t, vis, m) => lines.push({ t, vis, m: m || null });
  const O = { red: sanitize(g, 'red', ordersIn?.red), blue: sanitize(g, 'blue', ordersIn?.blue) };
  const hungry = { red: g.stock.red <= 0, blue: g.stock.blue <= 0 };
  const sight0 = { red: sightOf(g, 'red'), blue: sightOf(g, 'blue') };
  const iso0 = { red: {}, blue: {} }; for (const s of S) for (const n in NODES) iso0[s][n] = !linked(g, s, n);
  const H = (s, n) => hungry[s] || iso0[s][n];   // 這一回合開始時，在 n 的部隊是不是挨餓（全軍斷糧，或被孤立）
  const startHad = { red: {}, blue: {} }, movedOut = { red: {}, blue: {} };
  for (const s of S) for (const n in g.u[s]) startHad[s][n] = cnt(g.u[s][n]);
  const U = (s, n) => (g.u[s][n] ||= { inf: 0, cav: 0 });
  const add = (s, n, i, c) => { const u = U(s, n); u.inf += i; u.cav += c; };
  const lose = (grp, k) => { const di = Math.min(k, grp.inf); grp.inf -= di; const dc = Math.min(k - di, grp.cav); grp.cav -= dc; g.lost[grp.side] += di + dc; return di + dc; };
  const power = (s, n, i, c, defending, hg) => (i + c) * (hg ? cfg.hungry : 1) * (isFord(n) ? cfg.ford : 1) * (defending && hasDug(g, s, n) ? cfg.fort : 1);
  const why = (s, n, defending) => [defending && hasDug(g, s, n) ? `有壘 ×${cfg.fort}` : '', isFord(n) ? `人在河谷低處 ×${cfg.ford}` : '', H(s, n) ? `${iso0[s][n] && !hungry[s] ? '被孤立、' : ''}斷糧 ×${cfg.hungry}` : ''].filter(Boolean).join('、');
  const battles = [];
  // 先看到，才會打：出發時就看得到那裡有敵軍，走過去才算進攻；半路才撞見的，先停下來、不交戰，下一回合再決定
  const knew = (s, n) => sight0[s].has(n) && (startHad[other(s)][n] || 0) > 0;
  const meet0 = new Set(g.meet || []), meetNow = [];   // meet：上一回合雙方同時趕到、各自退回的點位（這一回合又同時趕到，就打）
  const sumOf = L => L.reduce((t, x) => ({ inf: t.inf + x.inf, cav: t.cav + x.cav }), { inf: 0, cav: 0 });
  const NEXT = '現在互相看得到了；下一回合誰再往前，就是進攻。';
  // 每一方的移動群
  const groups = []; for (const s of S) for (const o of O[s]) groups.push({ side: s, at: o.from, from: o.from, hg: H(s, o.from), path: o.path, inf: o.inf, cav: o.cav, engaged: false, moves: [] });
  for (const grp of groups) movedOut[grp.side][grp.at] = (movedOut[grp.side][grp.at] || 0) + grp.inf + grp.cav;
  for (let step = 0; step < 2; step++) {
    const mv = groups.filter(x => x.path.length > step && !x.engaged && x.inf + x.cav > 0);
    if (!mv.length) continue;
    for (const x of mv) { const u = U(x.side, x.at); u.inf -= x.inf; u.cav -= x.cav; x.to = x.path[step]; x.org = x.at; }
    const retreats = [];   // { side, to, inf, cav, kind }
    // 一、兩軍在路上迎面相遇：誰也過不去，就地打一場遭遇戰
    const done = new Set();
    for (const a of mv) {
      if (done.has(a) || a.side !== 'red') continue;
      const A = mv.filter(x => x.side === 'red' && x.org === a.org && x.to === a.to), B = mv.filter(x => x.side === 'blue' && x.org === a.to && x.to === a.org);
      if (!B.length) continue;
      if (!(knew('red', a.to) && knew('blue', a.org))) {   // 出發時互相沒看到（騎兵走到第二格才撞見）：不打，各自停在撞見前的那一格
        [...A, ...B].forEach(x => { done.add(x); x.engaged = true; }); const ra = sumOf(A), rb = sumOf(B);
        say(`【遭遇：沒有交戰】紅軍（${ustr(ra.inf, ra.cav)}）從${nodeName(a.org)}、藍軍（${ustr(rb.inf, rb.cav)}）從${nodeName(a.to)}出發，在半路迎面遇上。出發時雙方都沒看到對方，所以都停下來，各自退回${nodeName(a.org)}和${nodeName(a.to)}。${NEXT}`, 'all', { k: 'meet', a: a.org, b: a.to });
        for (const x of [...A, ...B]) retreats.push({ side: x.side, to: x.org, inf: x.inf, cav: x.cav, back: true, soft: true });
        continue;
      }
      [...A, ...B].forEach(x => { done.add(x); x.engaged = true; }); const L0 = { ...g.lost }, LS = () => ({ red: g.lost.red - L0.red, blue: g.lost.blue - L0.blue }), V = (h, v) => h.replace('】', `：${v}】`);
      const sum = L => L.reduce((t, x) => ({ inf: t.inf + x.inf, cav: t.cav + x.cav }), { inf: 0, cav: 0 });
      const ra = sum(A), rb = sum(B), pa = power('red', a.org, ra.inf, ra.cav, false, A[0].hg), pb = power('blue', a.to, rb.inf, rb.cav, false, B[0].hg);
      const head = `【遭遇戰】紅軍（${ustr(ra.inf, ra.cav)}，戰力 ${fmt(pa)}）從${nodeName(a.org)}出發，藍軍（${ustr(rb.inf, rb.cav)}，戰力 ${fmt(pb)}）從${nodeName(a.to)}出發，在半路迎面撞上。`;
      const hit = (L, k) => { for (const x of L) { if (k <= 0) break; k -= lose(x, k); } };
      let w = null;
      if (pa === pb) { hit(A, 1); hit(B, 1); say(`${V(head, '不分勝負')}勢均力敵，各折損 1 個單位，各自退回原地。`, 'all', { k: 'clash', a: a.org, b: a.to, pw: { red: pa, blue: pb }, win: null, v: '不分勝負', loss: LS() }); }
      else { w = pa > pb ? 'red' : 'blue'; const LW = w === 'red' ? A : B, LL = w === 'red' ? B : A, tot = sum(LL), hard = Math.min(pa, pb) * 2 >= Math.max(pa, pb); hit(LL, Math.ceil((tot.inf + tot.cav) / 2)); if (hard) hit(LW, 1);
        say(`${V(head, sideName(w) + '占上風')}${sideName(w)}占上風：${sideName(other(w))}折損一半${hard ? `，${sideName(w)}折損 1 個單位` : ''}，雙方退回原地。`, 'all', { k: 'clash', a: a.org, b: a.to, pw: { red: pa, blue: pb }, win: w, v: sideName(w) + '占上風', loss: LS() }); }
      for (const x of [...A, ...B]) retreats.push({ side: x.side, to: x.org, inf: x.inf, cav: x.cav, back: true });
      battles.push({ node: a.org }, { node: a.to });
    }
    // 二、抵達
    const arr = {}; for (const x of mv) if (!x.engaged) { (arr[x.to] ||= { red: [], blue: [] })[x.side].push(x); x.moves.push([x.org, x.to, x.inf, x.cav]); }
    for (const n in arr) {
      const stay = { red: cnt(g.u.red[n]), blue: cnt(g.u.blue[n]) }, come = { red: arr[n].red, blue: arr[n].blue };
      const present = s => stay[s] > 0 || come[s].length > 0;
      if (!(present('red') && present('blue'))) { for (const s of S) for (const x of come[s]) { add(s, n, x.inf, x.cav); x.at = n; } continue; }
      // 交戰：原本就在這裡的一方是守軍
      const def = stay.red > 0 ? 'red' : stay.blue > 0 ? 'blue' : null;
      const tot = s => { const u = g.u[s][n] || { inf: 0, cav: 0 }; return come[s].reduce((t, x) => ({ inf: t.inf + x.inf, cav: t.cav + x.cav }), { inf: u.inf, cav: u.cav }); };
      const T = { red: tot('red'), blue: tot('blue') };
      const attPow = s => come[s].reduce((t, x) => t + power(s, def ? x.org : n, x.inf, x.cav, false, x.hg), 0);
      const P = { red: def === 'red' ? power('red', n, T.red.inf, T.red.cav, true, H('red', n)) : attPow('red'), blue: def === 'blue' ? power('blue', n, T.blue.inf, T.blue.cav, true, H('blue', n)) : attPow('blue') };
      const wet = s => (def ? come[s].some(x => isFord(x.org)) : isFord(n));
      const hitSide = (s, k) => { const u = g.u[s][n]; if (u && cnt(u) && def === s) { const fake = { side: s, inf: u.inf, cav: u.cav }; const d = lose(fake, k); u.inf = fake.inf; u.cav = fake.cav; k -= d; } for (const x of come[s]) { if (k <= 0) break; k -= lose(x, k); } };
      const backHome = s => { for (const x of come[s]) { retreats.push({ side: s, to: x.org, inf: x.inf, cav: x.cav, back: true }); x.engaged = true; x.inf = x.cav = 0; } };
      const note = s => (def === s ? why(s, n, true) : [wet(s) ? `從河谷往上攻 ×${cfg.ford}` : '', come[s].some(x => x.hg) ? `${hungry[s] ? '' : '被孤立、'}斷糧 ×${cfg.hungry}` : ''].filter(Boolean).join('、'));
      const desc = s => `${sideName(s)}（${ustr(T[s].inf, T[s].cav)}，戰力 ${fmt(P[s])}${note(s) ? '：' + note(s) : ''}）`;
      const softBack = s => { for (const x of come[s]) { x.moves.pop(); retreats.push({ side: s, to: x.org, inf: x.inf, cav: x.cav, back: true, soft: true }); x.engaged = true; x.inf = x.cav = 0; } };
      if (def && !knew(other(def), n)) {   // 走近才發現那裡有敵軍：不打，停在前一格
        const att = other(def), ta = sumOf(come[att]), from = [...new Set(come[att].map(x => nodeName(x.org)))].join('、');
        for (const x of come[def]) { add(def, n, x.inf, x.cav); x.at = n; }
        say(`【遭遇：沒有交戰】${sideName(att)}（${ustr(ta.inf, ta.cav)}）從${from}往${nodeName(n)}前進，走近才發現${sideName(def)}（${ustr(T[def].inf, T[def].cav)}）在那裡。出發時沒看到對方，所以先停在${from}，沒有交戰。${NEXT}`, 'all', { k: 'meet', node: n });
        softBack(att); continue;
      }
      if (!def && !meet0.has(n)) {   // 雙方同時趕到一個空的點位：第一次不打，各自退回
        say(`【遭遇：沒有交戰】紅軍（${ustr(T.red.inf, T.red.cav)}）和藍軍（${ustr(T.blue.inf, T.blue.cav)}）同時趕到${nodeName(n)}。出發時雙方都沒看到對方，所以都停下來，各自退回原地。下一回合如果雙方又同時進到${nodeName(n)}，就會打起來；只有一方進去，就直接占住。`, 'all', { k: 'meet', node: n });
        softBack('red'); softBack('blue'); meetNow.push(n); continue;
      }
      battles.push({ node: n });
      for (const s of S) for (const x of come[s]) x.engaged = true;
      const L0 = { ...g.lost }, LS = () => ({ red: g.lost.red - L0.red, blue: g.lost.blue - L0.blue }), V = (h, v) => h.replace('】', `：${v}】`);
      if (def) {
        const att = other(def), from = [...new Set(come[att].map(x => nodeName(x.org)))].join('、');
        const head = `【${nodeName(n)}之戰】${desc(att)}從${from}來攻，${desc(def)}防守。`;
        if (P[att] > P[def]) {
          const hard = P[def] * 2 >= P[att]; hitSide(def, Math.ceil((T[def].inf + T[def].cav) / 2)); if (hard) hitSide(att, 1);
          const u = g.u[def][n] || { inf: 0, cav: 0 }; const rest = { inf: u.inf + come[def].reduce((t, x) => t + x.inf, 0), cav: u.cav + come[def].reduce((t, x) => t + x.cav, 0) };
          if (g.u[def][n]) g.u[def][n] = { inf: 0, cav: 0 }; for (const x of come[def]) x.inf = x.cav = 0;
          retreats.push({ side: def, from: n, inf: rest.inf, cav: rest.cav, back: false, avoid: come[att].map(x => x.org) });
          for (const x of come[att]) { add(att, n, x.inf, x.cav); x.at = n; }
          say(`${V(head, sideName(att) + '攻下')}${sideName(att)}攻下來了：守軍折損一半、敗退${hard ? `；${sideName(att)}折損 1 個單位` : ''}。`, 'all', { k: 'battle', node: n, pw: { red: P.red, blue: P.blue }, win: att, att, v: sideName(att) + '攻下', loss: LS() });
        } else {
          const tie = P[att] === P[def], hard = tie || P[att] * 2 >= P[def];
          hitSide(att, tie ? 1 : Math.ceil((T[att].inf + T[att].cav) / 2)); if (hard) hitSide(def, 1);
          backHome(att); for (const x of come[def]) { add(def, n, x.inf, x.cav); x.at = n; }
          say(`${V(head, sideName(def) + '守住')}攻不下來：${sideName(att)}${tie ? '折損 1 個單位' : '折損一半'}、退回原地${hard ? `；守軍折損 1 個單位` : ''}。`, 'all', { k: 'battle', node: n, pw: { red: P.red, blue: P.blue }, win: def, att, v: sideName(def) + '守住', loss: LS() });
        }
      } else {
        const head = `【${nodeName(n)}遭遇戰】${desc('red')}與${desc('blue')}同時趕到。`;
        if (P.red === P.blue) { hitSide('red', 1); hitSide('blue', 1); backHome('red'); backHome('blue'); say(`${V(head, '不分勝負')}勢均力敵，各折損 1 個單位，各自退回原地。`, 'all', { k: 'battle', node: n, pw: { red: P.red, blue: P.blue }, win: null, v: '不分勝負', loss: LS() }); }
        else { const w = P.red > P.blue ? 'red' : 'blue', l = other(w), hard = P[l] * 2 >= P[w]; hitSide(l, Math.ceil((T[l].inf + T[l].cav) / 2)); if (hard) hitSide(w, 1); backHome(l); for (const x of come[w]) { add(w, n, x.inf, x.cav); x.at = n; }
          say(`${V(head, sideName(w) + '占住')}${sideName(w)}占住了這裡：${sideName(l)}折損一半、退回原地${hard ? `；${sideName(w)}折損 1 個單位` : ''}。`, 'all', { k: 'battle', node: n, pw: { red: P.red, blue: P.blue }, win: w, v: sideName(w) + '占住', loss: LS() }); }
      }
    }
    // 三、敗退
    for (const r of retreats) {
      if (r.inf + r.cav <= 0) continue;
      if (r.soft && cnt(g.u[other(r.side)][r.to])) { r.from = r.to; r.back = false; }   // 沒交戰而退回，原地卻被敵軍占了：改退到旁邊沒有敵軍的點位
      let to = r.to;
      if (!r.back) { const e = other(r.side); const cand = ADJ[r.from].filter(m => !cnt(g.u[e][m]) && !(r.avoid || []).includes(m) && m !== CAMP[e]); cand.sort((a, b) => dist(a, CAMP[r.side]) - dist(b, CAMP[r.side])); to = cand[0] || null; }
      if (!to || cnt(g.u[other(r.side)][to])) { g.lost[r.side] += r.inf + r.cav; say(`${sideName(r.side)}敗兵（${ustr(r.inf, r.cav)}）退路被截，全數潰散。`, 'all', { k: 'rout', side: r.side, node: r.from || r.to }); continue; }
      add(r.side, to, r.inf, r.cav); if (!r.back) say(r.soft ? `${sideName(r.side)}（${ustr(r.inf, r.cav)}）原本的位置被敵軍占住，改退到${nodeName(to)}。` : `${sideName(r.side)}敗兵（${ustr(r.inf, r.cav)}）退到${nodeName(to)}。`, 'all', { k: 'retreat', side: r.side, from: r.from, to, soft: !!r.soft });
    }
  }
  for (const s of S) for (const n in g.u[s]) if (!cnt(g.u[s][n])) delete g.u[s][n];
  g.meet = meetNow;
  // 行軍紀錄（對方看不看得到，看起點與終點在不在視野內）
  const sight1 = { red: sightOf(g, 'red'), blue: sightOf(g, 'blue') };
  if (!lean) { const mvs = []; for (const x of groups) for (const [a, b, i, c] of x.moves) { const e = other(x.side), seen = sight0[e].has(a) || sight1[e].has(b);
    mvs.push({ t: `${sideName(x.side)}（${ustr(i, c)}）從${nodeName(a)}移動到${nodeName(b)}。`, vis: seen ? 'all' : x.side, m: { k: 'move', side: x.side, from: a, to: b, inf: i, cav: c } }); } lines.unshift(...mvs); }
  // 被孤立：回本陣的路全被敵軍擋住的部隊拿不到糧；連續滿 cfg.iso 回合就潰散
  { const old = g.iso || { red: {}, blue: {} }, now = { red: {}, blue: {} };
    for (const s of S) for (const n of Object.keys(g.u[s])) {
      if (linked(g, s, n)) continue;
      let t = (startHad[s][n] || 0) - (movedOut[s][n] || 0) > 0 ? (old[s][n] || 0) : 0;
      for (const x of groups) if (x.side === s && (x.at === n || x.from === n)) t = Math.max(t, old[s][x.from] || 0);
      t++; const u = g.u[s][n];
      if (t >= cfg.iso) { g.lost[s] += cnt(u); say(`${sideName(s)}在${nodeName(n)}的部隊（${ustr(u.inf, u.cav)}）被孤立、糧道不通 ${cfg.iso} 回合，糧盡潰散。`, 'all', { k: 'rout', side: s, node: n }); delete g.u[s][n]; }
      else { now[s][n] = t; say(`${sideName(s)}在${nodeName(n)}的部隊（${ustr(u.inf, u.cav)}）被孤立：回本陣的路被敵軍擋住，糧道不通，戰力減半（已 ${t} 回合，滿 ${cfg.iso} 回合就潰散）。`, sightOf(g, other(s)).has(n) ? 'all' : s, { k: 'iso', side: s, node: n, t }); }
    }
    g.iso = now; }
  // 築壘（只有糧道上的點位能築）：這一回合有人留在原地沒動，下一回合起有壘可守
  for (const s of S) { const d = {}; for (const n in g.u[s]) if (ONROAD(n) && (startHad[s][n] || 0) - (movedOut[s][n] || 0) > 0) d[n] = true; g.dug[s] = d; }
  // 糧道
  let ended = null;
  const capt = s => !cnt(g.u[s][CAMP[s]]) && cnt(g.u[other(s)][CAMP[s]]) > 0;
  for (const s of S) {
    const e = other(s), at = ROAD[s].find(n => cnt(g.u[e][n]) > 0) || null; g.cut[s] = at;
    if (at) {
      g.cutTurns[s]++;
      if (!g.firstCut) g.firstCut = { side: e, turn: g.turn }; else if (g.firstCut.turn === g.turn && g.firstCut.side !== e) g.firstCut.side = 'both';
      if (g.stock[s] > 0) { g.stock[s]--; say(`${sideName(s)}的糧車在${nodeName(at)}被${sideName(e)}攔下，這一回合沒有糧運到。${g.stock[s] > 0 ? `本陣存糧只剩 ${g.stock[s]} 回合。` : `本陣存糧吃完了，下一回合起全軍挨餓，戰力減半。`}`, 'all', { k: 'supply', side: s, open: false, at, stock: g.stock[s] }); }
      else { g.starve[s]++; say(`${sideName(s)}糧道仍被截在${nodeName(at)}，已經斷糧 ${g.starve[s]} 回合${g.starve[s] < cfg.starve ? `（再 ${cfg.starve - g.starve[s]} 回合就撐不住）` : ''}。`, 'all', { k: 'supply', side: s, open: false, at, starve: g.starve[s] }); }
    } else {
      const was = g.stock[s]; g.stock[s] = Math.min(cfg.stock, g.stock[s] + 1); g.starve[s] = 0;
      say(was <= 0 ? `${sideName(s)}糧道打通了，糧車進本陣，不再挨餓。` : `${sideName(s)}糧車平安進本陣。`, was <= 0 ? 'all' : s, { k: 'supply', side: s, open: true });
    }
  }
  // 敵方的糧道一開始不標示：部隊看得到那個點（看到糧車經過）、或截到了，才算發現；第 cfg.scout 回合結束還沒找齊，斥候回報
  for (const s of S) { const e = other(s), K = new Set(g.known[s]), see = sightOf(g, s);
    for (const n of ROAD[e]) if (see.has(n)) K.add(n);
    if (g.cut[e]) { ROAD[e].forEach(n => K.add(n)); g.pub[e] = true; }
    if (g.turn >= cfg.scout && K.size < 2) { ROAD[e].forEach(n => K.add(n)); say(`${sideName(s)}斥候回報：${sideName(e)}的糧車經過${nodeName(ROAD[e][0])}、${nodeName(ROAD[e][1])}進本陣。`, s, { k: 'scout', side: s }); }
    g.known[s] = [...K]; }
  const left = s => Object.values(g.u[s]).reduce((t, u) => t + cnt(u), 0);
  const dead = s => capt(s) || g.starve[s] >= cfg.starve || left(s) <= 0;
  const reason = s => (capt(s) ? `${sideName(s)}本陣失守` : left(s) <= 0 ? `${sideName(s)}全軍覆沒` : `${sideName(s)}斷糧 ${cfg.starve} 回合，全軍潰散`);
  if (dead('red') && dead('blue')) { g.status = 'draw'; g.how = 'both'; g.result = `${reason('red')}，${reason('blue')}，兩敗俱傷。`; }
  else if (dead('red') || dead('blue')) { const l = dead('red') ? 'red' : 'blue'; g.status = other(l) + '_win'; g.how = capt(l) ? 'camp' : left(l) <= 0 ? 'wiped' : 'starve'; g.result = `${reason(l)}，${sideName(other(l))}勝。`; }
  else if (g.turn >= cfg.turns) {
    g.how = 'time'; const r = g.cutTurns.blue, b = g.cutTurns.red, ur = left('red'), ub = left('blue'), head = `打滿 ${cfg.turns} 回合，沒有一方潰散。`;
    const same = r ? `雙方卡住對方糧道都是 ${r} 回合` : '雙方都沒有卡住對方的糧道';
    if (r !== b) { const w = r > b ? 'red' : 'blue'; g.status = w + '_win'; g.result = `${head}紅軍卡住藍軍糧道 ${r} 回合，藍軍卡住紅軍糧道 ${b} 回合；${sideName(w)}卡住對方糧道比較久，${sideName(w)}勝。`; }
    else if (ur !== ub) { const w = ur > ub ? 'red' : 'blue'; g.status = w + '_win'; g.result = `${head}${same}，改比剩下的兵力：紅軍 ${ur}、藍軍 ${ub}，${sideName(w)}勝。`; }
    else { g.status = 'draw'; g.result = `${head}${same}，剩下的兵力也一樣（各 ${ur}），平手。`; }
  }
  if (g.status !== 'playing') say(g.result, 'all', { k: 'end' });
  g.last = { orders: O };
  if (!lean) { g.log.push({ turn: g.turn, lines }); g.hist.push({ turn: g.turn, orders: O, stock: { ...g.stock }, cut: { ...g.cut }, left: { red: left('red'), blue: left('blue') } }); }
  if (g.status === 'playing') g.turn++;
  return g;
}
export const unitsLeft = (g, s) => Object.values(g.u[s]).reduce((t, u) => t + cnt(u), 0);

// 某一方看得到的資訊（雙盲）
export function viewFor(g, s) {
  const e = other(s), see = sightOf(g, s), L = g.log.at(-1), over = g.status !== 'playing';
  const enemy = {}; for (const n in g.u[e]) if (over || see.has(n)) enemy[n] = { ...g.u[e][n], dug: hasDug(g, e, n), iso: g.iso[e][n] || 0 };
  const mine = {}; for (const n in g.u[s]) mine[n] = { ...g.u[s][n], dug: hasDug(g, s, n), iso: g.iso[s][n] || 0 };
  const pick = lines => lines.filter(l => l.vis === 'all' || l.vis === s).map(l => ({ t: l.t, m: l.m }));
  return { v: VERSION, gid: g.gid, side: s, turn: g.turn, status: g.status, result: g.result, how: g.how, cfg: g.cfg, mine, enemy, see: [...see],
    stock: g.stock[s], starve: g.starve[s], cut: g.cut[s], cutting: g.cut[e], cutTurns: { ...g.cutTurns }, known: over ? [...ROAD[e]] : [...g.known[s]], lost: { ...g.lost }, lastTurn: L ? L.turn : 0, report: L ? pick(L.lines) : [], myLast: g.last ? g.last.orders[s] : [],
    history: g.log.map(x => ({ turn: x.turn, lines: pick(x.lines).filter(l => !l.m || l.m.k !== 'move') })), revealed: !!g.revealed,
    final: over ? { stock: g.stock, starve: g.starve, hist: g.hist } : null };
}
export function publicView(g) {
  const L = g.log.at(-1), over = g.status !== 'playing', pub = lines => lines.filter(l => l.vis === 'all').map(l => ({ t: l.t, m: l.m }));
  const both = s => { const o = {}; if (over) for (const n in g.u[s]) o[n] = { ...g.u[s][n], dug: hasDug(g, s, n), iso: g.iso[s][n] || 0 }; return o; };
  return { v: VERSION, gid: g.gid, turn: g.turn, status: g.status, result: g.result, how: g.how, cfg: g.cfg, red: both('red'), blue: both('blue'), lost: { ...g.lost }, cut: { ...g.cut }, cutTurns: { ...g.cutTurns }, pub: over ? { red: true, blue: true } : { ...g.pub },
    lastTurn: L ? L.turn : 0, report: L ? pub(L.lines) : [], history: g.log.map(x => ({ turn: x.turn, lines: pub(x.lines).filter(l => !l.m || l.m.k !== 'move') })), revealed: !!g.revealed, final: over ? { stock: g.stock, starve: g.starve, hist: g.hist } : null };
}
