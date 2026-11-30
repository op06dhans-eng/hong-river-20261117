import * as R from './web/rules.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('✗', m); } };
const mv = (from, path, inf, cav = 0) => ({ from, path: [].concat(path), inf, cav });
const step = (g, r = [], b = []) => R.resolveTurn(g, { red: r, blue: b });
const north = (g, b1 = [], b2 = []) => { g = step(g, [mv('rC', ['lw', 'nh'], 0, 2)], b1); return step(g, [mv('nh', ['nw', 'ne'], 0, 2)], b2); };   // 紅軍騎兵兩回合走北路到北嶺東段
// 1 騎兵三回合走北路繞到敵後，敵糧道被截
{ let g = R.newGame(); g = step(g, [mv('rC', ['lw', 'nh'], 0, 2)]); ok(g.u.red.nh?.cav === 2, '1 騎兵一回合走兩格'); g = step(g, [mv('nh', ['nw', 'ne'], 0, 2)]); g = step(g, [mv('ne', 'bR1', 0, 2)]);
  ok(g.u.red.bR1?.cav === 2 && g.cut.blue === 'bR1' && g.stock.blue === 1 && g.firstCut.side === 'red', '1 截斷'); g = step(g); ok(g.stock.blue === 0, '1 存糧吃完'); g = step(g); g = step(g); ok(g.starve.blue === 2 && g.status === 'playing', '1 斷糧兩回合'); g = step(g); ok(g.status === 'red_win' && g.how === 'starve', '1 斷糧潰散'); }
// 2 步卒不能一回合走兩格
{ let g = R.newGame(); g = step(g, [mv('rC', ['lw', 'nh'], 3, 0)]); ok(g.u.red.lw?.inf === 3 && !g.u.red.nh, '2 步卒只走一格'); }
// 3 強攻本陣：8 步卒打 8 步卒 2 騎兵（有壘 ×2＝20），攻不下、折損一半、退回
{ let g = R.newGame(); for (const [a, b] of [['rC', 'gp'], ['gp', 'dv'], ['dv', 'bq']]) g = step(g, [mv(a, b, 8, 0)]); g = step(g, [mv('bq', 'bC', 8, 0)]); ok(g.u.red.bq?.inf === 4 && g.u.blue.bC.inf === 8 && g.lost.red === 4 && g.status === 'playing', '3 強攻失利'); }
// 4 剛到的部隊沒有壘；留滿一回合才有
{ let g = R.newGame(); g = step(g, [mv('rC', 'lw', 2, 0), mv('rC', 'rR2', 2, 0)]); ok(!R.hasDug(g, 'red', 'rR2'), '4 剛到無壘'); g = step(g); ok(R.hasDug(g, 'red', 'rR2') && !R.hasDug(g, 'red', 'lw'), '4 糧道上留一回合有壘，其他地方不能築壘'); ok(R.hasDug(g, 'red', 'rC'), '4 本陣永遠有壘'); }
// 5 河谷裡的部隊戰力減半：3 步卒打河谷裡的 4 步卒（4×0.5＝2），打贏
{ let g = R.newGame(); g = step(g, [mv('rC', 'gp', 4, 0)], [mv('bC', 'bq', 3, 0)]); g = step(g, [mv('gp', 'dv', 4, 0)]); g = step(g, [], [mv('bq', 'dv', 3, 0)]);
  ok(g.u.blue.dv?.inf === 2 && g.u.red.gp?.inf === 2 && g.lost.red === 2 && g.lost.blue === 1, '5 擊敵於河谷'); ok(!R.hasDug(g, 'blue', 'dv'), '5 河谷不能築壘'); }
// 6 同時趕到同一點、路上迎面相遇
{ let g = R.newGame(); g = step(g, [mv('rC', 'gp', 3, 0)], [mv('bC', 'bq', 5, 0)]); g = step(g, [mv('gp', 'dv', 3, 0)], [mv('bq', 'dv', 5, 0)]); ok(!g.u.blue.dv && !g.u.red.dv && g.u.red.gp?.inf === 3 && g.u.blue.bq?.inf === 5 && g.lost.red + g.lost.blue === 0 && g.meet.includes('dv'), '6 第一次同時到河谷：不打，各自退回');
  g = step(g, [mv('gp', 'dv', 3, 0)], [mv('bq', 'dv', 5, 0)]); ok(g.u.blue.dv?.inf === 4 && g.u.red.gp?.inf === 1 && !g.u.red.dv, '6 第二次又同時到河谷：打');
  // 6c 先看到才會打：騎兵走到第二格才迎面撞見（出發時互相沒看到）→ 不交戰、各自停下；下一回合雙方再往前才打
  g = R.newGame(); g = step(g, [mv('rC', 'rR2', 0, 2)], [mv('bC', ['bq', 'bs'], 0, 2)]); g = step(g, [mv('rR2', ['rw', 'ds'], 0, 2)], [mv('bs', ['ds', 'rw'], 0, 2)]);
  ok(g.u.red.rw?.cav === 2 && g.u.blue.ds?.cav === 2 && g.lost.red + g.lost.blue === 0 && R.viewFor(g, 'red').enemy.ds && g.log.at(-1).lines.some(l => l.m && l.m.k === 'meet'), '6c 半路撞見不交戰');
  g = step(g, [mv('rw', 'ds', 0, 2)], [mv('ds', 'rw', 0, 2)]); ok(g.lost.red === 1 && g.lost.blue === 1, '6c 看到之後雙方再往前：交戰');
  // 6d 騎兵第二格走進出發時看不到的敵軍：停在前一格，不交戰
  g = R.newGame(); g = step(g, [mv('rC', 'gp', 3, 0)], [mv('bC', 'bq', 0, 2)]); g = step(g, [], [mv('bq', ['dv', 'gp'], 0, 2)]); ok(g.u.blue.dv?.cav === 2 && g.u.red.gp?.inf === 3 && g.lost.red + g.lost.blue === 0, '6d 走近才發現：停下');
  g = step(g, [], [mv('dv', 'gp', 0, 2)]); ok(g.lost.blue >= 1, '6d 看到之後再進攻：交戰');
  g = R.newGame(); g = step(g, [mv('rC', 'gp', 3, 0)]); g = step(g, [mv('gp', 'dv', 3, 0)], [mv('bC', 'bq', 3, 0)]); g = step(g, [mv('dv', 'bq', 3, 0)], [mv('bq', 'dv', 3, 0)]); ok(g.u.red.dv?.inf === 1 && g.u.blue.bq?.inf === 2, '6 路上相遇（紅在河谷減半）'); }
// 7 攻下空虛的本陣即勝
{ let g = R.newGame(); for (const [a, b] of [['rC', 'gp'], ['gp', 'dv']]) g = step(g, [mv(a, b, 8, 0)]); g = step(g, [mv('dv', 'bq', 8, 0)], [mv('bC', 'bR2', 8, 2)]); g = step(g, [mv('bq', 'bC', 8, 0)]); ok(g.status === 'red_win' && g.how === 'camp', '7 奪營'); }
// 8 視野：步卒看一格、騎兵看兩格；看不到的敵軍不在畫面資料裡
{ let g = R.newGame(); g = step(g, [mv('rC', 'gp', 2, 0)], [mv('bC', 'bq', 0, 2)]); let v = R.viewFor(g, 'red'); ok(!v.enemy.bq && !v.enemy.bC, '8 隔兩格看不到'); v = R.viewFor(g, 'blue'); ok(!v.enemy.gp && !v.enemy.rC, '8 騎兵也只看一格'); g = step(g, [], [mv('bC', 'bq', 1, 0), mv('bq', 'dv', 0, 2)]); ok(R.viewFor(g, 'red').enemy.dv && R.viewFor(g, 'blue').enemy.gp && !R.viewFor(g, 'red').enemy.bq, '8 相鄰才互相看得到'); }
// 9 事先派兵守在糧道近本陣的一格，敵騎一到另一格就反擊：打得通，存糧回升；敗兵退到最近的空點
{ let g = north(R.newGame(), [mv('bC', 'bR2', 4, 0)]); g = step(g, [mv('ne', 'bR1', 0, 2)]); ok(g.cut.blue === 'bR1' && g.stock.blue === 1, '9 被截'); g = step(g, [], [mv('bR2', 'bR1', 4, 0)]);
  ok(!g.u.red.bR1 && g.u.red.ne?.cav === 1 && g.u.blue.bR1?.inf === 3 && g.cut.blue === null, '9 打通糧道'); ok(g.stock.blue === 2 && g.starve.blue === 0, '9 存糧回升'); }
// 9b 沒有事先防備：援兵要走兩回合，到的時候自己已經挨餓、對方已經築好壘，打不下來
{ let g = north(R.newGame()); g = step(g, [mv('ne', 'bR1', 0, 2)]); g = step(g, [], [mv('bC', 'bR2', 4, 0)]); g = step(g, [], [mv('bR2', 'bR1', 4, 0)]);
  ok(g.cut.blue === 'bR1' && g.u.red.bR1?.cav === 1 && g.u.blue.bR2?.inf === 2, '9b 太晚反擊'); }
// 10 棋盤：18 個點位全部連通；雙方繞到對方糧道遠段的最短路都是 5 格，遠段離自家本陣 2 格
{ ok(Object.keys(R.NODES).length === 18 && Object.keys(R.NODES).every(n => R.dist('rC', n) < 99), '10 連通'); ok(R.dist('rC', 'bR1') === 5 && R.dist('bC', 'rR1') === 5 && R.dist('bC', 'bR1') === 2 && R.dist('rC', 'rR1') === 2 && R.dist('rC', 'bR2') === 5 && R.dist('bC', 'rR2') === 5 && R.dist('rC', 'bC') === 4, '10 距離'); }
// 11 被隔開算斷糧：藍軍 6 步卒出擊到前哨高地，紅軍騎兵從南路插到藍軍陣前，藍軍回不了營
{ let g = R.newGame(); g = step(g, [mv('rC', ['rR2', 'rw'], 0, 2)], [mv('bC', 'bq', 6, 0)]); g = step(g, [mv('rw', 'ds', 0, 2)], [mv('bq', 'dv', 6, 0)]); g = step(g, [mv('ds', ['bs', 'bq'], 0, 2)], [mv('dv', 'gp', 6, 0)]);
  ok(g.iso.blue.gp === 1 && !R.linked(g, 'blue', 'gp') && R.viewFor(g, 'blue').mine.gp.iso === 1 && !g.iso.red.bq, '11 被隔開');
  g = step(g, [mv('rC', 'gp', 3, 0)]); ok(g.lost.red === 1 && g.u.blue.gp?.inf === 5 && g.iso.blue.gp === 2, '11 被隔開的部隊戰力減半（6×0.5＝3，和 3 個步卒打平）');
  g = step(g); ok(!g.u.blue.gp && g.lost.blue === 6 && g.status === 'playing', '11 被隔開三回合潰散'); }
// 12 繞到敵後的騎兵只要還有一條路能回家，就不算被孤立
{ let g = north(R.newGame()); g = step(g, [mv('ne', 'bR1', 0, 2)]); ok(!g.iso.red.bR1 && R.linked(g, 'red', 'bR1'), '12 有路可回'); }
// 13 打滿回合：卡住對方糧道比較久的一方勝，並說明理由
{ let g = north(R.newGame()); g = step(g, [mv('ne', 'bR1', 0, 2)]); ok(g.cutTurns.blue === 1, '13 記回合'); g = step(g, [mv('bR1', ['ne', 'nw'], 0, 2)]); while (g.status === 'playing') g = step(g);
  ok(g.status === 'red_win' && g.how === 'time' && g.result.includes('紅軍卡住藍軍糧道 1 回合') && g.result.includes('卡住對方糧道比較久'), '13 卡得久的勝'); }
// 14 打滿回合：都沒卡糧道就比兵力；兵力也一樣就平手
{ let g = R.newGame(); while (g.status === 'playing') g = step(g); ok(g.status === 'draw' && g.result.includes('平手') && g.result.includes('都沒有卡住'), '14 平手');
  g = R.newGame(); g = step(g, [mv('rC', 'gp', 2, 0)], [mv('bC', 'bq', 3, 0)]); g = step(g, [mv('gp', 'dv', 2, 0)]); g = step(g, [], [mv('bq', 'dv', 3, 0)]); while (g.status === 'playing') g = step(g, [], []);
  ok(g.how === 'time' && g.status === 'blue_win' && g.result.includes('改比剩下的兵力'), '14 比兵力'); }
// 15 敵方糧道一開始不標示：走到旁邊那一格才看得到；截到就公開；第 3 回合結束還沒找到，斥候回報
{ let g = R.newGame(); ok(R.viewFor(g, 'red').known.length === 0 && g.known.blue.length === 0, '15 開局不知道'); g = step(g, [mv('rC', ['lw', 'nh'], 0, 2)]); ok(g.known.red.length === 0, '15 還沒走到旁邊');
  g = step(g, [mv('nh', ['nw', 'ne'], 0, 2)]); ok(g.known.red.length === 2 && !g.pub.blue && g.known.blue.length === 0, '15 走到旁邊就看到糧車'); g = step(g, [mv('ne', 'bR1', 0, 2)]);
  ok(g.pub.blue && !g.pub.red && g.known.blue.length === 2 && g.log.at(-1).lines.some(l => l.vis === 'blue' && l.m && l.m.k === 'scout'), '15 截到就公開；斥候回報只給自己看'); }
// 隨機對局
let seed = 3; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, pick = a => a[Math.floor(rnd() * a.length)];
const st = { red_win: 0, blue_win: 0, draw: 0, len: 0, how: {} }, NG = 20000;
for (let k = 0; k < NG; k++) {
  let g = R.newGame();
  while (g.status === 'playing') {
    const ord = s => { const L = []; for (const n in g.u[s]) { const u = g.u[s][n]; if (rnd() < 0.5) continue; const a = pick(R.ADJ[n]), i = Math.floor(rnd() * (u.inf + 1)), c = Math.floor(rnd() * (u.cav + 1)); if (n === R.CAMP[s] && i + c >= u.inf + u.cav && rnd() < 0.9) continue; L.push({ from: n, path: i === 0 && rnd() < 0.5 ? [a, pick(R.ADJ[a])] : [a], inf: i, cav: c }); } return L; };
    const t = g.turn; g = R.resolveTurn(g, { red: ord('red'), blue: ord('blue') }, k % 2 === 0);
    for (const s of ['red', 'blue']) { ok(R.unitsLeft(g, s) + g.lost[s] === 10, '兵力守恆'); ok(g.stock[s] >= 0 && g.stock[s] <= 2, '存糧範圍'); for (const n in g.u[s]) ok(!(g.u[R.other(s)][n]) && g.u[s][n].inf >= 0 && g.u[s][n].cav >= 0 && g.u[s][n].inf + g.u[s][n].cav > 0, '同一點位不會有兩軍、沒有負數'); }
    ok(g.turn <= R.DEFAULTS.turns && (g.status !== 'playing' || g.turn === t + 1), '回合推進');
    if (k % 2) { const v = R.viewFor(g, 'red'), see = new Set(v.see); if (g.status === 'playing') for (const n in v.enemy) ok(see.has(n), '資訊不外洩'); JSON.stringify(v); }
  }
  ok(g.result && g.how, '結局完整'); st[g.status]++; st.len += g.turn; st.how[g.how] = (st.how[g.how] || 0) + 1;
}
console.log(`隨機亂下 ${NG} 局：紅勝 ${(st.red_win / NG * 100).toFixed(0)}%、藍勝 ${(st.blue_win / NG * 100).toFixed(0)}%、平手 ${(st.draw / NG * 100).toFixed(0)}%，平均 ${(st.len / NG).toFixed(1)} 回合`, st.how);
console.log(fail ? `✗ 有 ${fail} 項不通過` : '✓ 固定情境 15 組與隨機對局的檢查全部通過');
