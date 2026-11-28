// 電腦對手：幾種有章法的打法（和電腦自我對打驗證時用的是同一套）
import * as R from './rules.js?v=2';
const rnd = Math.random;
const oth = r => (r === 'main' ? 'path' : 'main');
// 一方在回合開始時知道的事（和真人玩家拿到的資訊一樣多）
export function view(g, s) {
  const e = s === 'red' ? 'blue' : 'red', L = g.last, mine = L?.ev.raid[s], sc = L?.orders[s].scout;
  return { turn: g.turn, cfg: g.cfg, me: g[s], hitBy: L?.ev.raid[e], myRoute: L?.orders[s].route, myRaid: mine, enemyWalls: g[e].walls, enemyLost: g[e].lost,
    enemyRoute: L && (mine.sent > 0 || sc === 'supply') ? L.orders[e].route : null,                      // 奇兵有沒有等到糧隊，或斥候回報
    enemyEscort: L && (mine.out !== 'none' || sc === 'supply') ? R.escortPower(L.orders[e]) : null,
    intel: L && sc === 'camp' ? { front: L.orders[e].front, stock: g[e].stock, hunger: g[e].hunger } : null };
}
export function makeBot(p) {
  return (v, m) => {
    const c = v.cfg, me = v.me, mm = R.multOf(c, me.hunger);
    if (v.intel) m.intel = v.intel;
    if (v.enemyRoute) m.er = v.enemyRoute;
    if (v.enemyEscort != null) m.ee = v.enemyEscort;
    const hit = v.hitBy && (v.hitBy.out === 'cut' || v.hitBy.out === 'harass');
    m.extra = Math.min(3, (m.extra || 0) + (hit ? p.react || 0 : 0));
    // 正面
    const enemyMax = Math.max(0, c.inf + c.cav * c.cavFront - v.enemyLost * 0.8);
    let front = p.front;
    if (p.safe) front = Math.max(front, Math.ceil(enemyMax * (p.safe === 2 && m.intel ? R.multOf(c, m.intel.hunger) : 1) / (c.fort * mm) - 1e-9));
    const allIn = (me.inf + me.cav * c.cavFront) * mm;
    const eFront = m.intel ? (m.intel.front.inf + m.intel.front.cav * c.cavFront) * R.multOf(c, m.intel.hunger) * c.fort : Infinity;
    let attack = false;
    if (p.assault === 'always') attack = true;
    else if (p.assault === 'odd') attack = v.turn % 2 === 1;
    else if (p.assault === 'late') attack = v.turn >= 5;
    else if (p.assault === 'hungry') attack = me.hunger >= 1;
    else if (p.assault === 'intel') attack = allIn > eFront + (p.margin || 0);
    else if (p.assault === 'intelHungry') attack = !!m.intel && (m.intel.hunger >= 2 || (m.intel.hunger >= 1 && allIn > eFront));
    // 糧隊走哪條路
    let route = p.route;
    if (route === 'alt') route = v.turn % 2 ? 'main' : 'path';
    else if (route === 'rand') route = rnd() < p.pMain ? 'main' : 'path';
    else if (route === 'dodge') route = m.route = hit ? oth(v.myRoute) : (m.route || p.first || 'main');
    else if (route === 'thrifty') route = me.stock >= 4 ? 'path' : 'main';       // 存糧夠就走小路
    // 奇兵埋伏哪裡
    let place = p.place;
    if (place === 'follow') place = m.er || p.first2 || 'main';
    else if (place === 'anti') place = m.er ? oth(m.er) : 'main';
    else if (place === 'rand') place = rnd() < p.qMain ? 'main' : 'path';
    let inf = me.inf, cav = me.cav;
    const o = { front: { stance: attack ? 'attack' : 'hold' }, route, escort: { inf: 0, cav: 0 }, raid: { main: { inf: 0, cav: 0 }, path: { cav: 0 } }, scout: 'camp' };
    const t = n => { const k = Math.min(n, inf); inf -= k; return k; }, tc = n => { const k = Math.min(n, cav); cav -= k; return k; };
    if (attack && p.force === 'all') { /* 全軍留在正面 */ }
    else {
      t(front);                                                   // 先留正面
      const allin = p.open === 'allin' && v.turn === 1;
      const ei = allin ? 0 : p.ei + m.extra, ec = allin ? 0 : p.ec, rI = allin ? 9 : p.ri, rC = allin ? 9 : p.rc;
      const doRaid = () => { if (place === 'split') { o.raid.main.inf = t(rI); o.raid.path.cav = tc(rC); } else if (place === 'main') { o.raid.main.inf = t(rI); o.raid.main.cav = tc(rC); } else { o.raid.path.cav = tc(rC); if (p.infToo) o.raid.main.inf = t(rI); } };
      const doEsc = () => { o.escort.inf = t(ei); o.escort.cav = tc(ec); };
      if (p.prio === 'guard') { doEsc(); doRaid(); } else { doRaid(); doEsc(); }
      if (p.spare === 'raid') { if (place === 'path') o.raid.path.cav += tc(cav); else o.raid.main.cav += tc(cav); } else if (p.spare === 'esc') o.escort.cav += tc(cav);
    }
    o.scout = p.scout === 'alt' ? (v.turn % 2 ? 'camp' : 'supply') : p.scout === 'alt2' ? (v.turn % 2 ? 'supply' : 'camp') : p.scout;
    return o;
  };
}
export const NAMED = {
  '堅壁護糧（守壘、重兵護糧、輕騎襲擾）': { front: 3, safe: 1, assault: 'never', route: 'dodge', place: 'follow', ei: 2, ec: 0, ri: 0, rc: 3, prio: 'guard', spare: 'raid', scout: 'alt', react: 1 },
  '龜縮（全軍守壘護糧，不出奇兵）': { front: 3, safe: 1, assault: 'never', route: 'path', place: 'main', ei: 4, ec: 3, ri: 0, rc: 0, prio: 'guard', spare: 'esc', scout: 'camp', react: 0 },
  '每旬全軍出擊': { front: 7, safe: 0, assault: 'always', force: 'all', route: 'main', place: 'main', ei: 0, ec: 0, ri: 0, rc: 0, prio: 'guard', spare: 'front', scout: 'camp', react: 0 },
  '全力截糧（正面留最少，不護糧）': { front: 3, safe: 1, assault: 'never', route: 'rand', pMain: 0.5, place: 'split', ei: 0, ec: 0, ri: 4, rc: 3, prio: 'raid', spare: 'raid', scout: 'supply', react: 0 },
  '平均分配': { front: 3, safe: 1, assault: 'never', route: 'alt', place: 'split', ei: 2, ec: 0, ri: 2, rc: 3, prio: 'guard', spare: 'raid', scout: 'alt', react: 0 },
  '牽制、偵察、奇兵（敵飢則攻）': { front: 3, safe: 2, assault: 'intelHungry', force: 'all', route: 'dodge', place: 'follow', infToo: 1, ei: 1, ec: 0, ri: 3, rc: 3, prio: 'raid', spare: 'raid', scout: 'alt2', react: 1 },
  '先發制人（首旬傾力截糧）': { front: 3, safe: 1, assault: 'never', open: 'allin', route: 'dodge', place: 'split', ei: 2, ec: 0, ri: 2, rc: 3, prio: 'guard', spare: 'raid', scout: 'supply', react: 1 },
  '後發制人（前三旬只守，之後才出奇兵）': null,
  '飢則突圍': { front: 3, safe: 1, assault: 'hungry', force: 'all', route: 'main', place: 'split', ei: 1, ec: 0, ri: 2, rc: 3, prio: 'raid', spare: 'raid', scout: 'supply', react: 0 },
  '見機強攻（探得正面空虛就打）': { front: 3, safe: 1, assault: 'intel', force: 'all', route: 'dodge', place: 'follow', ei: 2, ec: 0, ri: 1, rc: 3, prio: 'guard', spare: 'raid', scout: 'camp', react: 1 },
};
{ const late = makeBot(NAMED['牽制、偵察、奇兵（敵飢則攻）']), turtle = makeBot(NAMED['龜縮（全軍守壘護糧，不出奇兵）']); NAMED['後發制人（前三旬只守，之後才出奇兵）'] = { bot: (v, m) => (v.turn <= 3 ? turtle(v, m) : late(v, m)) }; }

