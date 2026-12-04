// 電腦對手：只用自己這一方看得到的資訊（viewFor 給的，和真人玩家一樣）下令
// 用法：const bot = makeBot(side, plan)；每回合 bot(R.viewFor(g, side), mem) 回傳 { 部隊id: [{type,to,count}] }
import * as R from './rules.js?v=15';

const LANES = { W: ['S', 'W1', 'W2', 'W3', 'W4', 'W5', 'H'], C: ['S', 'C1', 'C2', 'C3', 'C4', 'H'], E: ['S', 'C1', 'E1', 'E2', 'E3', 'E4', 'E5', 'H'] };
const BANK = { W: 'W1', C: 'C1', E: 'E1' }, FORD = { W: 'W2', C: 'C2', E: 'E2' }, LAND = { W: 'W3', C: 'C3', E: 'E3' };
const laneOf = n => ('WCE'.includes(n[0]) ? n[0] : null);
const isRiver = n => R.NODES[n].kind === 'river';
const nbrs = n => Object.keys(R.ADJ.red[n] || {});
// 最短路（回傳不含起點的點位序列），ok(n) 決定哪些點可以走
function path(a, b, ok = () => true) {
  if (a === b) return [];
  const prev = { [a]: null }, q = [a];
  while (q.length) {
    const x = q.shift();
    for (const y of nbrs(x)) {
      if (y in prev || (y !== b && !ok(y))) continue;
      prev[y] = x;
      if (y === b) { const p = [y]; let k = x; while (k !== a) { p.unshift(k); k = prev[k]; } return p; }
      q.push(y);
    }
  }
  return [];
}
const landPath = (a, b) => path(a, b, n => !isRiver(n));
const weak = e => e.state === 'crossing' || e.state === 'disordered';

// ====================== 紅軍 ======================
// lanes：開局怎麼分兵、各走哪一路（W 上游、C 主渡口、E 下游）；n 省略＝剩下的全部
// adapt：要渡的渡口對岸看得到藍軍，就改走別的渡口；feint：這一隊在南岸佯動，主力上岸後才跟進
// rush：上岸時附近看不到敵軍就不列陣直接前進
export const RED_PLANS = {
  '主渡口強渡（全軍走主渡口，上岸列陣後直取國都）': { lanes: [{ via: 'C' }] },
  '上游迂迴（全軍繞到上游淺灘渡河，對岸有人就改道）': { lanes: [{ via: 'W' }], adapt: true },
  '下游迂迴（全軍繞到下游渡口渡河，對岸有人就改道）': { lanes: [{ via: 'E' }], adapt: true },
  '兩路並進（兵分兩路，上游、下游同一回合渡河）': { lanes: [{ via: 'W', n: 3, hold: 1 }, { via: 'E' }] },
  '聲東擊西（2 個單位在主渡口佯動，主力從上游偷渡）': { lanes: [{ via: 'C', n: 2, feint: true }, { via: 'W' }], adapt: true },
  '見機渡河（先在南岸觀察，哪個渡口沒人守就從哪裡渡）': { lanes: [{ via: 'C' }], adapt: true, patience: 3, rush: true },
};

function redBot(p) {
  return (v, m) => {
    const c = v.cfg, left = c.maxTurns - v.turn + 1, orders = {}, intent = {};
    const foes = v.enemies || [], ghosts = (v.ghosts || []).filter(gh => v.turn - gh.turn <= 2);
    const foeAt = n => foes.filter(e => e.node === n);
    const powOf = list => list.reduce((s, e) => s + e.units * (weak(e) ? c.disorderFactor : 1), 0);
    // 某一路的登岸點附近（一格內）有沒有藍軍：看得見的，加上兩回合內看過的
    const guard = L => [...foes, ...ghosts].filter(e => R.bankOf(e.node) === 'N' && R.routeDistance(e.node, LAND[L]) <= 1).reduce((s, e) => s + e.units, 0);
    const landed = v.mine.some(a => R.bankOf(a.node) === 'N' && a.state === 'formed') || v.turn >= (p.feintUntil || 6);
    const give = (a, o, g) => { (orders[a.id] ||= []).push(o); (intent[o.type === 'move' ? o.to : a.node] ||= []).push({ lane: g.lane, feint: g.feint, hold: g.hold, n: o.count }); };
    const stay = (a, g) => (intent[a.node] ||= []).push(g);
    const rnd = m.rnd || Math.random;
    m.wait ||= {};

    for (const a of v.mine) {
      // 這支部隊裡有哪幾隊、各要走哪一路（上一回合記下的；沒有記錄就看所在位置）
      let want = a.node === 'S' && v.turn === 1 ? p.lanes.map(l => ({ lane: l.via, feint: !!l.feint, n: l.n ?? 99, hold: l.hold || 0 })) : (m.intent?.[a.node] || []).map(x => ({ ...x }));
      if (!want.length) want = [{ lane: laneOf(a.node) || p.lanes[p.lanes.length - 1].via, n: 99 }];
      let rest = a.units; const groups = [];
      want.forEach((w, i) => { const n = i === want.length - 1 ? rest : Math.min(w.n, rest); if (n > 0) { rest -= n; const same = groups.find(g => g.lane === w.lane && g.feint === !!w.feint); if (same) same.n += n; else groups.push({ lane: w.lane, feint: !!w.feint, hold: w.hold || 0, n }); } });
      if (rest > 0) groups[groups.length - 1].n += rest;
      const bank = R.bankOf(a.node);

      // 上岸還沒列陣：附近有敵或打法要求列陣，就停一回合列陣
      if (a.state === 'disordered') {
        const near = foes.some(e => R.routeDistance(e.node, a.node) <= 2);
        if (near || !p.rush) { orders[a.id] = [{ type: 'regroup' }]; (intent[a.node] ||= []).push(...groups); continue; }
      }
      for (const g of groups) {
        const L = g.lane;
        // 在河中：對岸的敵軍太強就退回南岸，否則登岸
        if (bank === 'W') {
          const land = LAND[laneOf(a.node)], f = foes.filter(e => R.routeDistance(e.node, land) <= 1 && R.bankOf(e.node) === 'N'), back = BANK[laneOf(a.node)];
          m.back ||= {};
          if (f.length && g.n * c.disorderFactor <= powOf(f) * c.strikeBonus && left > 6 && !m.back[a.node] && (m.back[a.node] = 1)) give(a, { type: 'move', to: back, count: g.n }, g);
          else give(a, { type: 'move', to: land, count: g.n }, { ...g, lane: laneOf(a.node) });
          continue;
        }
        if (bank === 'S') {
          // 南岸：敵軍在渡口渡河，就出擊
          const sk = R.STRIKE.red[a.node];
          if (sk && foeAt(sk).length) { give(a, { type: 'strike', to: sk, count: g.n }, g); continue; }
          if (a.node !== BANK[L]) { const nx = path(a.node, BANK[L], n => R.bankOf(n) === 'S')[0]; if (nx) give(a, { type: 'move', to: nx, count: g.n }, g); else (intent[a.node] ||= []).push(g); continue; }
          if (g.feint && !landed) { stay(a, g); continue; }                          // 佯動：在南岸等
          if (g.hold > 0) { stay(a, { ...g, hold: g.hold - 1 }); continue; }          // 等另一路到齊
          if (left > 6 && rnd() < 0.2) { stay(a, g); continue; }                      // 偶爾多觀望一回合，讓對手摸不準
          const gd = guard(L), key = a.node;
          if (gd > 0 && p.adapt && left > 5) {
            const alt = ['W', 'C', 'E'].filter(x => x !== L && guard(x) === 0).sort((x, y) => R.routeDistance(a.node, BANK[x]) - R.routeDistance(a.node, BANK[y]))[0];
            if (alt) { const nx = path(a.node, BANK[alt], n => R.bankOf(n) === 'S')[0]; give(a, { type: 'move', to: nx, count: g.n }, { ...g, lane: alt }); continue; }
            m.wait[key] = (m.wait[key] || 0) + 1;
            if (m.wait[key] <= (p.patience || 1)) { stay(a, g); continue; }
          }
          give(a, { type: 'move', to: FORD[L], count: g.n }, g);
          continue;
        }
        // 北岸：沿陸路往藍軍本陣走；前面有打不過的敵軍就先等（時間不夠了就硬打）
        const pth = landPath(a.node, 'H'), nx = pth[0];
        if (!nx) { (intent[a.node] ||= []).push(g); continue; }
        const f = foeAt(nx), mine = g.n * (a.state === 'formed' ? 1 : c.disorderFactor) * (f.some(weak) ? c.strikeBonus : 1);
        if (f.length && mine <= powOf(f) && left > pth.length + 1) {
          // 換一條同樣近的路繞過去
          const alt = nbrs(a.node).filter(n => !isRiver(n) && n !== nx && !foeAt(n).length && R.routeDistance(n, 'H') < R.routeDistance(a.node, 'H'))[0];
          if (alt) give(a, { type: 'move', to: alt, count: g.n }, g); else (intent[a.node] ||= []).push(g);
          continue;
        }
        give(a, { type: 'move', to: nx, count: g.n }, g);
      }
    }
    m.intent = intent;
    return orders;
  };
}

// ====================== 藍軍 ======================
// post：沒看到紅軍時守在哪裡（spread＝三個渡口北岸各一部；patrol＝沿北岸巡防）
// react：看到紅軍準備渡河，就移到那個渡口的北岸迎擊
// strike：要不要趁紅軍渡河、未成列時出手（false＝宋襄公：等紅軍列好陣才打，避開半渡與未陣）
export const BLUE_PLANS = {
  '半渡而擊（扼守主渡口北岸，紅軍往哪個渡口來就迎上去，趁其渡河出擊）': { post: 'C3', react: true, strike: true },
  '分兵守三渡（三個渡口北岸各派一部，發現紅軍再集中）': { post: 'spread', react: true, strike: true },
  '沿河巡防（在北岸來回巡視，哪裡有紅軍渡河就迎上去）': { post: 'patrol', react: true, strike: true },
  '據守中路（守在中路，等紅軍登岸未成列時才出擊）': { post: 'C4', react: false, strike: true },
  '待其成列（宋襄公的打法：不擊半渡、不擊未陣，等紅軍列好陣再決戰）': { post: 'C4', react: false, strike: false },
};

function blueBot(p) {
  return (v, m) => {
    const c = v.cfg, orders = {};
    const reds = v.enemies || [], ghosts = (v.ghosts || []).filter(gh => v.turn - gh.turn <= 1);
    const redsAt = n => reds.filter(e => e.node === n);
    const powOf = list => list.reduce((s, e) => s + e.units * (weak(e) ? c.disorderFactor : 1), 0);
    const total = v.mine.reduce((s, a) => s + a.units, 0);
    // 紅軍準備從哪個渡口過來：看得見（或剛看過）的紅軍在南岸或河中，取兵最多、離河最近的
    const threats = [...reds, ...ghosts].filter(e => (R.bankOf(e.node) === 'S' || R.bankOf(e.node) === 'W') && laneOf(e.node));
    threats.sort((x, y) => (y.units - x.units) || ((R.bankOf(y.node) === 'W') - (R.bankOf(x.node) === 'W')));
    const threatLand = threats.length ? LAND[laneOf(threats[0].node)] : null;
    const landedReds = reds.filter(e => R.bankOf(e.node) === 'N');
    const rnd = m.rnd || Math.random;
    if (m.ph == null) m.ph = Math.floor(rnd() * 4);
    const patrol = ['C3', 'W3', 'C3', 'E3'][(v.turn - 1 + m.ph) % 4];
    const alert = rnd() < (p.alert ?? 0.85);   // 偶爾判斷慢一步
    const step = (a, target) => {
      if (a.node === target) return null;
      const nx = landPath(a.node, target)[0];
      if (!nx) return null;
      const f = redsAt(nx);
      if (f.length && (!p.strike && f.some(weak))) return null;
      if (f.length && a.units * (f.some(weak) ? c.strikeBonus : 1) <= powOf(f)) return null;
      return nx;
    };

    for (const a of v.mine) {
      // 自己在河中或南岸（極少見）：回北岸
      if (R.bankOf(a.node) !== 'N') {
        const back = nbrs(a.node).find(n => R.bankOf(n) === 'N') || nbrs(a.node).find(n => isRiver(n));
        if (a.state === 'disordered' && !back) orders[a.id] = [{ type: 'regroup' }];
        else if (back) orders[a.id] = [{ type: 'move', to: back }];
        continue;
      }
      // 一、半渡而擊：對岸渡口裡有紅軍
      const sk = R.STRIKE.blue[a.node], inF = sk ? redsAt(sk) : [];
      if (inF.length && p.strike && a.units * c.strikeBonus > powOf(inF)) { orders[a.id] = [{ type: 'strike', to: sk }]; continue; }
      // 二、相鄰點位的紅軍：打得過就打（宋襄公只打已成列的）
      let best = null;
      for (const n of nbrs(a.node)) {
        if (isRiver(n)) continue;
        const f = redsAt(n); if (!f.length) continue;
        const wk = f.some(weak); if (wk && !p.strike) continue;
        const ratio = a.units * (wk ? c.strikeBonus : 1) / powOf(f);
        if (ratio > 1.05 && (!best || ratio > best.ratio)) best = { n, ratio };
      }
      if (best) { orders[a.id] = [{ type: 'move', to: best.n }]; continue; }
      // 三、宋襄公：紅軍要上岸了就退開，不在河岸迎擊
      if (!p.strike) {
        const close = reds.some(e => weak(e) && R.routeDistance(e.node, a.node) <= 1) || (inF.length > 0);
        if (close) { const back = nbrs(a.node).filter(n => !isRiver(n) && !redsAt(n).length).sort((x, y) => R.routeDistance(x, 'H') - R.routeDistance(y, 'H'))[0]; if (back) orders[a.id] = [{ type: 'move', to: back }]; continue; }
      }
      // 四、打不過的紅軍逼近：退回本陣固守
      const danger = reds.filter(e => !weak(e) && R.routeDistance(e.node, a.node) <= 1).reduce((s, e) => s + e.units, 0);
      if (danger >= a.units) { const nx = a.node === 'H' ? null : landPath(a.node, 'H')[0]; if (nx && !redsAt(nx).length) orders[a.id] = [{ type: 'move', to: nx }]; continue; }
      // 五、決定要守哪裡
      let target;
      const landedTarget = landedReds.filter(e => !p.strike ? !weak(e) : true).sort((x, y) => R.routeDistance(a.node, x.node) - R.routeDistance(a.node, y.node))[0];
      if (landedReds.some(e => !weak(e) && e.units > total)) target = 'H';                            // 列好陣的紅軍比我全軍還多：回守國都
      else if (landedTarget) target = landedTarget.node;
      else if (threatLand && p.react && alert) target = threatLand;
      else if (p.post === 'spread') target = LAND[laneOf(a.node)] || 'C3';
      else if (p.post === 'patrol') target = patrol;
      else target = p.post;
      // 開局分兵守三渡
      if (p.post === 'spread' && a.node === 'H' && v.turn === 1 && a.units >= 3 && !threatLand) {
        const each = Math.floor(a.units / 3);
        orders[a.id] = [{ type: 'move', to: 'W5', count: each }, { type: 'move', to: 'E5', count: each }, { type: 'move', to: 'C4', count: a.units - 2 * each }];
        continue;
      }
      const nx = step(a, target);
      if (nx) orders[a.id] = [{ type: 'move', to: nx }];
    }
    return orders;
  };
}

export const PLANS = { red: RED_PLANS, blue: BLUE_PLANS };
export function makeBot(side, plan) { return side === 'red' ? redBot(plan) : blueBot(plan); }
// 隨機挑一個打法；回傳 { name, order(g) }，每回合用這一方看得到的資訊下令
export function newBot(side, pick = Math.random) {
  const names = Object.keys(PLANS[side]), name = names[Math.floor(pick() * names.length)];
  const fn = makeBot(side, PLANS[side][name]), mem = {};
  return { name, order: g => fn(R.viewFor(g, side), mem) };
}
