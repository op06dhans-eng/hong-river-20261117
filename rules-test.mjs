// 規則測試：固定情境 ＋ 大量隨機對局檢查不變量。執行：node rules-test.mjs
import * as R from './rules.js';
let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; if (fails < 30) console.log('  ✗', msg); } };
const play = (steps, opts) => { let g = R.newGame(opts); for (const o of steps) g = R.resolveTurn(g, o); return g; };
const lastLog = g => g.log.at(-1).lines.map(x => x.t).join(' / ');
const at = (g, side) => g.armies.filter(a => a.side === side).map(a => `${a.node}x${a.units}${a.side === 'red' ? ':' + a.state : ''}`).join(',');

console.log('== 固定情境');
let g;
g = play([{ r1: { type: 'move', to: 'C1' }, b1: { type: 'move', to: 'C4' } }, { r1: { type: 'move', to: 'C2' }, b1: { type: 'move', to: 'C3' } }, { b1: { type: 'strike', to: 'C2' } }]);
ok(g.status === 'playing' && g.prestige === 8 && g.lost.red === 3 && /逐回南岸路口/.test(lastLog(g)), '半渡而擊：紅損 3 逐回南岸、聲望 8、不因折損結束 → ' + lastLog(g));
g = play([{ r1: { type: 'move', to: 'C1' }, b1: { type: 'move', to: 'C4' } }, { r1: { type: 'move', to: 'C2' }, b1: { type: 'move', to: 'C3' } }, { r1: { type: 'move', to: 'C3' } }]);
ok(g.status === 'playing' && g.prestige === 8, '紅軍登上藍軍守住的河岸：也扣聲望 → ' + lastLog(g));
ok(at(g, 'red') === 'C1x3:formed' && /逐回南岸路口/.test(lastLog(g)), '登岸未列陣被擊敗：逐回南岸 → ' + at(g, 'red'));
g = play([{ r1: { type: 'move', to: 'W1' }, b1: { type: 'move', to: 'W5' } }, { r1: { type: 'move', to: 'W2' }, b1: { type: 'move', to: 'W4' } }, { r1: { type: 'move', to: 'W3' } }, { r1: { type: 'regroup' } }, { r1: { type: 'move', to: 'W4' } }]);
ok(g.status === 'red_win' && g.prestige === 10, '等列陣後決戰：藍軍覆沒、聲望 10 → ' + lastLog(g));
// 未成列時藍軍走進去打：扣聲望
g = play([{ r1: { type: 'move', to: 'W1' }, b1: { type: 'move', to: 'W5' } }, { r1: { type: 'move', to: 'W2' }, b1: { type: 'move', to: 'W4' } }, { r1: { type: 'move', to: 'W3' } }, { r1: { type: 'regroup' }, b1: { type: 'move', to: 'W3' } }]);
ok(g.prestige === 8 && g.lost.red === 3 && /列陣被打斷/.test(lastLog(g)), '擊其未陣：扣聲望、列陣被打斷 → ' + lastLog(g));
// 對向而行必定相遇
g = play([{ r1: { type: 'move', to: 'W1' }, b1: { type: 'move', to: 'W5' } }, { r1: { type: 'move', to: 'W2' }, b1: { type: 'move', to: 'W4' } }, { r1: { type: 'move', to: 'W3' } }, { r1: { type: 'regroup' } }, { r1: { type: 'move', to: 'W4' }, b1: { type: 'move', to: 'W3' } }]);
ok(/之戰/.test(lastLog(g)), '對向而行會相遇 → ' + lastLog(g));
// 中路一格一格走：在中路撞上藍軍
g = play([{ r1: { type: 'move', to: 'C1' } }, { r1: { type: 'move', to: 'C2' } }, { r1: { type: 'move', to: 'C3' } }, { r1: { type: 'regroup' } }, { r1: { type: 'move', to: 'C4' }, b1: { type: 'move', to: 'C4' } }]);
ok(/中路之戰/.test(lastLog(g)), '雙方同時進入中路 → ' + lastLog(g));
// 追不上：藍軍離開、紅軍才到
g = play([{ r1: { type: 'move', to: 'C1' }, b1: { type: 'move', to: 'C4' } }, { r1: { type: 'move', to: 'C2' }, b1: { type: 'move', to: 'C3' } }, { r1: { type: 'move', to: 'C3' }, b1: { type: 'move', to: 'C4' } }]);
ok(!/之戰/.test(lastLog(g)) && at(g, 'red') === 'C3x6:disordered' && at(g, 'blue') === 'C4x3' && g.prestige === 10, '藍軍後撤一步讓紅軍上岸：不接觸、不扣聲望 → ' + at(g, 'red') + ' ' + at(g, 'blue'));
// 出擊撲空只有藍軍知道
g = play([{ b1: { type: 'move', to: 'C4' } }, { b1: { type: 'move', to: 'C3' } }, { b1: { type: 'strike', to: 'C2' } }]);
ok(R.viewFor(g, 'blue').log.at(-1).lines.some(t => /撲空/.test(t)) && !R.viewFor(g, 'red').log.at(-1).lines.some(t => /撲空/.test(t)) && !R.publicView(g).log.at(-1).lines.some(t => /撲空/.test(t)), '撲空訊息不外洩');
// 分兵訊息不外洩
g = play([{ r1: { type: 'move', to: 'C1', count: 2 } }]);
ok(!R.viewFor(g, 'blue').log.some(l => l.lines.some(t => /分兵/.test(t))) && !R.publicView(g).log.some(l => l.lines.some(t => /分兵/.test(t))) && at(g, 'red').split(',').length === 2, '分兵訊息只有本方看得到');
// 不合法命令
g = play([{ r1: { type: 'move', to: 'H' }, b1: { type: 'move', to: 'W5' } }, { r1: { type: 'regroup' }, b1: { type: 'strike', to: 'C2' } }, { r1: { type: 'move', to: 'C1', count: -3 }, b1: { type: 'move', to: 'C4', count: 0.4 } }]);
ok(at(g, 'red') === 'C1x6:formed' && at(g, 'blue') === 'C4x3', '不合法命令當作固守、兵數自動修正 → ' + at(g, 'red') + ' ' + at(g, 'blue'));
// 北岸沿河的路：紅軍上游登岸後往右到主渡口北岸；藍軍下游北岸往右到主渡口北岸
g = play([{ r1: { type: 'move', to: 'W1' } }, { r1: { type: 'move', to: 'W2' } }, { r1: { type: 'move', to: 'W3' } }, { r1: { type: 'move', to: 'C3' } }]);
ok(at(g, 'red') === 'C3x6:disordered', '紅軍沿河從北岸西丘到主渡口北岸 → ' + at(g, 'red'));
g = play([{ b1: { type: 'move', to: 'E5' } }, { b1: { type: 'move', to: 'E4' } }, { b1: { type: 'move', to: 'E3' } }, { b1: { type: 'move', to: 'C3' } }]);
ok(at(g, 'blue') === 'C3x3', '藍軍沿河從下游北岸到主渡口北岸 → ' + at(g, 'blue'));
// 藍軍渡河：渡河中、登岸未列陣、攻入紅軍營地
g = play([{ b1: { type: 'move', to: 'C4' } }, { b1: { type: 'move', to: 'C3' } }, { b1: { type: 'move', to: 'C2' } }]);
ok(at(g, 'blue') === 'C2x3' && g.armies.find(a => a.side === 'blue').state === 'crossing', '藍軍渡河中');
g = play([{ r1: { type: 'move', to: 'W1' }, b1: { type: 'move', to: 'C4' } }, { r1: { type: 'move', to: 'W2' }, b1: { type: 'move', to: 'C3' } }, { b1: { type: 'move', to: 'C2' } }, { b1: { type: 'move', to: 'C1' } }]);
ok(at(g, 'blue') === 'C1x3' && g.armies.find(a => a.side === 'blue').state === 'disordered', '藍軍登上南岸未列陣');
g = R.resolveTurn(g, { [g.armies.find(a => a.side === 'blue').id]: { type: 'move', to: 'S' } });
ok(g.status === 'blue_win' && /攻入紅軍營地/.test(g.result), '藍軍攻入紅軍營地即勝 → ' + g.result);
// 紅軍出擊渡河中的藍軍：不扣聲望
g = play([{ r1: { type: 'move', to: 'C1' }, b1: { type: 'move', to: 'C4' } }, { b1: { type: 'move', to: 'C3' } }, { b1: { type: 'move', to: 'C2' } }], { redUnits: 2, blueUnits: 4 });
g = R.resolveTurn(g, { r1: { type: 'strike', to: 'C2' } });
ok(/主渡口之戰/.test(lastLog(g)) && g.prestige === 10 && /逐回主渡口北岸/.test(lastLog(g)), '紅軍半渡擊藍軍：藍軍逐回北岸、不扣聲望 → ' + lastLog(g));
// 回合上限
g = play(Array(12).fill({}));
ok(g.status === 'blue_win' && g.turn === 12, '12 回合到，藍軍勝 → ' + g.result);
// 南岸三點互相支援、北岸可橫移
g = play([{ r1: { type: 'move', to: 'W1' } }, { r1: { type: 'move', to: 'C1' } }, { r1: { type: 'move', to: 'E1' } }]);
ok(at(g, 'red') === 'E1x6:formed', '南岸橫移 → ' + at(g, 'red'));
g = play([{ b1: { type: 'move', to: 'C4' } }, { b1: { type: 'move', to: 'W5' } }, { b1: { type: 'move', to: 'W4' } }]);
ok(at(g, 'blue') === 'W4x3', '藍軍經西路口到北岸小丘 → ' + at(g, 'blue'));
// 打光才結束
g = play([{ r1: { type: 'move', to: 'C1' }, b1: { type: 'move', to: 'C4' } }, { r1: { type: 'move', to: 'C2' }, b1: { type: 'move', to: 'C3' } }, { b1: { type: 'strike', to: 'C2' } }], { redUnits: 2 });
ok(g.status === 'blue_win' && /紅軍全軍覆沒/.test(g.result), '紅軍全滅才算藍勝 → ' + g.result);
// 態勢提示
g = play([{ r1: { type: 'move', to: 'C1' }, b1: { type: 'move', to: 'C4' } }, { r1: { type: 'move', to: 'C2' }, b1: { type: 'move', to: 'C3' } }]);
const sr = R.situation(R.viewFor(g, 'red'), 'red'), sb = R.situation(R.viewFor(g, 'blue'), 'blue');
ok(sr.some(x => x.kind === 'danger' && /正在渡河/.test(x.t)), '紅方看到自己渡河危險：' + sr.map(x => x.t).join(' / '));
ok(sb.some(x => x.kind === 'chance' && /聲望/.test(x.t)), '藍方看到進攻機會與聲望：' + sb.map(x => x.t).join(' / '));
g = play([{ r1: { type: 'move', to: 'C1' }, b1: { type: 'move', to: 'C4' } }, { b1: { type: 'move', to: 'C3' } }]);
ok(R.situation(R.viewFor(g, 'red'), 'red', [{ from: 'C1', to: 'C2', n: 6 }]).some(x => x.kind === 'order' && /半渡/.test(x.t)), '下令渡河時提醒對岸有敵');
g = play(Array(5).fill({}), { maxTurns: 5, redUnits: 99, prestigeHit: 9, sightRange: 0 });
ok(g.status === 'blue_win' && g.cfg.redUnits === 12 && g.cfg.prestigeHit === 5 && g.cfg.sightRange === 1, '參數超出範圍會被夾住');

// 一開始就分三路
g = play([{ r1: [{ type: 'move', to: 'W1', count: 2 }, { type: 'move', to: 'C1', count: 3 }] }]);
ok(at(g, 'red').split(',').sort().join() === 'C1x3:formed,Sx1:formed,W1x2:formed', '開局分三路 → ' + at(g, 'red'));
g = play([{ r1: [{ type: 'move', to: 'W1', count: 4 }, { type: 'move', to: 'C1', count: 9 }, { type: 'move', to: 'H', count: 1 }] }]);
ok(at(g, 'red').split(',').sort().join() === 'C1x2:formed,W1x4:formed', '分兵超過兵力會自動修正 → ' + at(g, 'red'));
console.log('== 棋盤：相鄰點位雙向可走、全部連通');
for (const s of ['red', 'blue']) for (const [n, nb] of Object.entries(R.ADJ[s])) { ok(Object.keys(nb).length >= 2, `${n} 只有一個出口`); for (const t of Object.keys(nb)) ok(R.ADJ.red[t][n] && R.ADJ.blue[t][n], `${n}↔${t} 不是雙向`); }
for (const a of Object.keys(R.NODES)) for (const b of Object.keys(R.NODES)) ok(R.routeDistance(a, b) < 20, `${a} 到不了 ${b}`);

console.log('== 隨機對局');
let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const pick = arr => arr[Math.floor(rnd() * arr.length)];
const SOUTH = ['S', 'W1', 'C1', 'E1'];
const stats = { games: 0, red: 0, blue: 0, battles: 0, cut: 0, turns: 0, p10win: 0 };
for (let n = 0; n < 30000; n++) {
  const opts = n % 3 ? {} : { redUnits: 2 + Math.floor(rnd() * 11), blueUnits: 1 + Math.floor(rnd() * 9), sightRange: 1 + Math.floor(rnd() * 4), strikeBonus: 1 + rnd() * 2, prestigeHit: Math.floor(rnd() * 6), maxTurns: 4 + Math.floor(rnd() * 20) };
  let g = R.newGame(opts);
  const total = { red: g.cfg.redUnits, blue: g.cfg.blueUnits };
  const aggressive = rnd() < 0.5;
  while (g.status === 'playing') {
    const orders = {};
    for (const a of g.armies) {
      let opts2 = R.legalOrders(g, a);
      if (aggressive) { const adv = opts2.filter(o => o.type !== 'hold'); if (adv.length && rnd() < 0.85) opts2 = adv; }
      if (rnd() < 0.35 && a.units > 1) {   // 分成好幾隊，各走各的
        const k = 2 + Math.floor(rnd() * 3);
        orders[a.id] = Array.from({ length: k }, () => { const o = pick(opts2); return { type: o.type, to: o.to, count: 1 + Math.floor(rnd() * a.units) }; });
      } else {
        const o = pick(opts2);
        orders[a.id] = { type: o.type, to: o.to, count: rnd() < 0.3 ? 1 + Math.floor(rnd() * a.units) : a.units };
      }
    }
    const before = g;
    try { g = R.resolveTurn(g, orders); } catch (e) { ok(false, '結算丟出例外：' + e.message + JSON.stringify(orders)); break; }
    const ctx = () => ` | 前:${at(before, 'red')} / ${at(before, 'blue')} 令:${JSON.stringify(orders)} 後:${at(g, 'red')} / ${at(g, 'blue')} | ${lastLog(g)}`;
    stats.turns++;
    if (lastLog(g).includes('之戰')) stats.battles++;
    if (lastLog(g).includes('退路被截')) stats.cut++;
    for (const s of ['red', 'blue']) {
      const mine = g.armies.filter(a => a.side === s);
      ok(mine.every(a => Number.isInteger(a.units) && a.units >= 1), '兵力必須是正整數' + ctx());
      ok(mine.reduce((x, a) => x + a.units, 0) + g.lost[s] === total[s], `${s} 兵力守恆` + ctx());
      ok(new Set(mine.map(a => a.node)).size === mine.length, `${s} 同點應已合併` + ctx());
    }
    for (const a of g.armies) {
      ok((a.state === 'crossing') === (R.NODES[a.node].kind === 'river'), '在河中才是渡河中' + ctx());

      ok(Array.isArray(a.trail) && a.trail[a.trail.length - 1] === a.node, '行軍軌跡終點要等於所在點' + ctx());
    }
    if (g.status === 'playing') {
      for (const r of g.armies.filter(a => a.side === 'red')) for (const b of g.armies.filter(a => a.side === 'blue')) {
        ok(r.node !== b.node, '敵對部隊不得同處一點而不分勝負' + ctx());
        // 不得交錯而過：同一回合對調位置卻沒交戰
        ok(!(r.trail[0] === b.node && b.trail[0] === r.node && r.node !== b.node), '部隊交錯而過' + ctx());
      }
      // 視野對稱
      ok((R.visibleEnemies(g, 'red').length > 0) === (R.visibleEnemies(g, 'blue').length > 0), '看得見應該是互相的' + ctx());
    }
    ok(g.prestige <= before.prestige && g.prestige >= 0, '聲望只減不增' + ctx());
    ok(g.turn <= g.cfg.maxTurns, '不得超過回合上限' + ctx());
    for (const s of ['red', 'blue']) {
      const v = R.viewFor(g, s);
      ok(v.enemies.every(e => e.side !== s) && v.mine.every(e => e.side === s), '視圖分邊');
      if (g.status === 'playing') ok(v.ghosts.every(gh => !v.enemies.some(e => e.id === gh.id)), '看得見的敵軍不該同時有目擊標記');
      if (s === 'red' && g.status === 'playing') ok(v.prestige === null, '紅軍推演中看不到聲望');
    }
    if (g.status === 'playing') ok(R.publicView(g).armies.length === 0, '投影幕推演中不露兵力');
  }
  stats.games++; stats[g.status === 'red_win' ? 'red' : 'blue']++;
  if (g.status === 'blue_win' && g.prestige === g.cfg.prestige && /全軍覆沒/.test(g.result)) stats.p10win++;
  stats[g.result.slice(0, 6)] = (stats[g.result.slice(0, 6)] || 0) + 1;
}
console.log(stats);

console.log('== 電腦對手（bots.js）：各打法互打，命令都要合法、每局都要在回合上限內結束');
const B = await import('./bots.js');
const botStats = {};
for (const rn of Object.keys(B.RED_PLANS)) for (const bn of Object.keys(B.BLUE_PLANS)) for (let i = 0; i < 40; i++) {
  let g = R.newGame(); const rb = B.makeBot('red', B.RED_PLANS[rn]), bb = B.makeBot('blue', B.BLUE_PLANS[bn]), mr = {}, mb = {};
  while (g.status === 'playing') {
    const ro = rb(R.viewFor(g, 'red'), mr), bo = bb(R.viewFor(g, 'blue'), mb);
    for (const [id, list] of Object.entries({ ...ro, ...bo })) {
      const a = g.armies.find(x => x.id === id);
      ok(a, `電腦對不存在的部隊下令 ${id}`); if (!a) continue;
      ok(list.every(o => o.type === 'regroup' ? a.state === 'disordered' : R.legalOrders(g, a).some(l => l.type === o.type && l.to === o.to)), `電腦下了不合法的命令 ${JSON.stringify(list)} @${a.node}`);
      ok(list.reduce((s, o) => s + (o.count || 0), 0) <= a.units, '電腦派出的兵比部隊多');
    }
    g = R.resolveTurn(g, { ...ro, ...bo });
    ok(g.turn <= g.cfg.maxTurns, '超過回合上限');
  }
  botStats[g.status] = (botStats[g.status] || 0) + 1;
}
console.log(botStats);
console.log(fails ? `✗ 有 ${fails} 項不符` : '✓ 全部通過');
process.exit(fails ? 1 : 0);
