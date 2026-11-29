// 電腦對手：只用自己這一方看得到的資訊（和真人玩家一樣）下令
import * as R from './rules.js?v=3';
const cnt = u => (u ? u.inf + u.cav : 0);
function path(a, b) { if (a === b) return []; const prev = { [a]: null }, q = [a]; while (q.length) { const x = q.shift(); for (const y of R.ADJ[x]) if (!(y in prev)) { prev[y] = x; if (y === b) { const p = [y]; let k = x; while (k !== a) { p.unshift(k); k = prev[k]; } return p; } q.push(y); } } return []; }
export const PLANS = {
  '輕騎奔襲（騎兵繞東路截遠段，步卒守營護糧）': { flank: 'east', cav: 'raid', inf: 0, guard1: 2, keep: 4, assault: 'hungry' },
  '重兵迂迴（騎兵加四個步卒繞東路）': { flank: 'east', cav: 'raid', inf: 4, guard1: 0, keep: 3, assault: 'hungry' },
  '西路突擊（騎兵加三個步卒走西山口打近段）': { flank: 'west', cav: 'raid', inf: 3, guard1: 0, keep: 4, assault: 'hungry' },
  '堅壁護糧（分兵駐守糧道，騎兵留作預備隊）': { flank: 'east', cav: 'home', inf: 0, guard1: 2, guard2: 2, keep: 4, assault: 'never' },
  '龜縮（全軍守營，糧道被截才出兵）': { flank: 'east', cav: 'home', inf: 0, guard1: 0, keep: 6, assault: 'never' },
  '正面強渡（主力渡河強攻敵營）': { flank: 'east', cav: 'home', inf: 0, guard1: 0, keep: 2, assault: 'always' },
  '護糧再奔襲（先派兵守遠段，騎兵隨後繞東路）': { flank: 'east', cav: 'raid', inf: 2, guard1: 2, keep: 3, assault: 'hungry', delay: 2 },
};
export function makeBot(p) {
  return (v, m) => {
    const s = v.side, e = R.other(s), cfg = v.cfg, C = R.CAMP[s], EC = R.CAMP[e], [R1, R2] = R.ROAD[s], [E1, E2] = R.ROAD[e];
    const pre = s === 'red' ? 'r' : 'b', epre = s === 'red' ? 'b' : 'r';
    const route = p.flank === 'east' ? [pre + 'E', 'fE', epre + 'E', E1] : [pre + 'W', 'fW', epre + 'W', E2], target = route[3];
    const left = {}; for (const n in v.mine) left[n] = { inf: v.mine[n].inf, cav: v.mine[n].cav };
    const orders = [], hungry = v.stock <= 0, mult = hungry ? cfg.hungry : 1;
    const send = (from, pth, inf, cav) => { const L = left[from]; if (!L) return 0; inf = Math.min(inf, L.inf); cav = Math.min(cav, L.cav); if (inf + cav <= 0 || !pth.length) return 0; L.inf -= inf; L.cav -= cav; orders.push({ from, path: inf ? pth.slice(0, 1) : pth.slice(0, 2), inf, cav }); return inf + cav; };
    const foe = n => (v.enemy[n] ? cnt(v.enemy[n]) * (v.enemy[n].dug ? cfg.fort : 1) * (R.isFord(n) ? cfg.ford : 1) : null);
    m.cutT = v.cutting ? (m.cutT || 0) + 1 : 0;
    // 一、糧道被截：能打就打，不能打就往那裡集結
    if (v.cut) {
      const X = v.cut, need = foe(X) ?? 2; let pow = 0; const adj = [];
      for (const n in left) { const d = R.dist(n, X); const L = left[n]; const spare = n === C ? Math.max(0, L.inf - Math.min(p.keep, 3)) : L.inf; if (d === 1 && spare + L.cav) { adj.push([n, spare, L.cav]); pow += (spare + L.cav) * mult * (R.isFord(n) ? cfg.ford : 1); } else if (d === 2 && L.cav) { adj.push([n, 0, L.cav]); pow += L.cav * mult; } }
      if (pow > need) for (const [n, i, c] of adj) { const pth = path(n, X); if (pth.length === 1) send(n, pth, i, c); else send(n, pth, 0, c); }
      else { const L = left[C]; if (L && X === R1) send(C, [R2], Math.max(0, L.inf - Math.min(p.keep, 3)), 0); }
    }
    // 二、派兵駐守自己的糧道
    const have = n => cnt(v.mine[n]);
    if (!v.cut) {
      if (p.guard1 && have(R1) < p.guard1) { if (left[R2] && left[R2].inf) send(R2, [R1], p.guard1 - have(R1), 0); else if (v.turn <= 3 && left[C]) send(C, [R2], p.guard1 - have(R1) - have(R2), 0); }
      if (p.guard2 && have(R2) < p.guard2 && v.turn >= 2 && left[C]) send(C, [R2], p.guard2 - have(R2), 0);
    }
    // 三、奇兵：沿路線前進，到了就駐守
    const start = (p.delay || 1);
    if (v.turn === start && left[C]) { if (p.cav === 'raid') send(C, path(C, route[1]).slice(0, 2), 0, left[C].cav); if (p.inf) send(C, [route[0]], Math.min(p.inf, Math.max(0, left[C].inf - p.keep)), 0); }
    for (let i = 0; i < 3; i++) { const n = route[i], L = left[n]; if (!L || !(L.inf + L.cav)) continue; const nx = route[i + 1], f = foe(nx);
      const mine = (L.inf + L.cav) * mult * (R.isFord(n) ? cfg.ford : 1);
      if (f != null && f >= mine) continue;                         // 前面有打不過的敵軍，先停
      if (L.cav) send(n, path(n, target).slice(0, 2), 0, L.cav); if (L.inf) send(n, [nx], L.inf, 0); }
    // 四、正面：對方斷糧（或一開始就要強攻）時渡河打營壘
    const go = p.assault === 'always' || (p.assault === 'hungry' && m.cutT >= 3);
    if (go) { if (left.fM && left.fM.inf) { const f = foe(EC); const mine = left.fM.inf * mult * cfg.ford; if (p.assault === 'always' || f == null || mine > f) send('fM', [EC], left.fM.inf, 0); } if (left[C] && !v.cut) send(C, ['fM'], Math.max(0, left[C].inf - p.keep), 0); }
    // 奇兵若已站在敵營旁邊而敵營空虛，就打
    for (const n of [epre + 'E', epre + 'W', E2]) { const L = left[n]; if (!L || !(L.inf + L.cav)) continue; const f = foe(EC); if (f != null && (L.inf + L.cav) * mult > f) send(n, [EC], L.inf, L.cav); }
    return orders;
  };
}
