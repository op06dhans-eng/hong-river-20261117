import * as R from './rules.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('✗', m); } };
const mv = (from, path, inf, cav = 0) => ({ from, path: [].concat(path), inf, cav });
const step = (g, r = [], b = []) => R.resolveTurn(g, { red: r, blue: b });
// 1 騎兵兩旬走北路繞到敵後，敵糧道被截
{ let g = R.newGame(); g = step(g, [mv('rC', ['lw', 'nw'], 0, 2)]); ok(g.u.red.nw?.cav === 2, '1 騎兵一旬走兩格'); g = step(g, [mv('nw', ['ne', 'bR1'], 0, 2)]);
  ok(g.u.red.bR1?.cav === 2 && g.cut.blue === 'bR1' && g.stock.blue === 1 && g.firstCut.side === 'red', '1 截斷'); g = step(g); ok(g.stock.blue === 0, '1 存糧吃完'); g = step(g); g = step(g); ok(g.starve.blue === 2 && g.status === 'playing', '1 斷糧兩旬'); g = step(g); ok(g.status === 'red_win' && g.how === 'starve', '1 斷糧潰散'); }
// 2 步卒不能一旬走兩格
{ let g = R.newGame(); g = step(g, [mv('rC', ['lw', 'nw'], 3, 0)]); ok(g.u.red.lw?.inf === 3 && !g.u.red.nw, '2 步卒只走一格'); }
// 3 強攻營壘：8 步卒打 8 步卒 2 騎兵（有壘 ×2＝20），攻不下、折損一半、退回
{ let g = R.newGame(); for (const [a, b] of [['rC', 'gp'], ['gp', 'dv'], ['dv', 'bq']]) g = step(g, [mv(a, b, 8, 0)]); g = step(g, [mv('bq', 'bC', 8, 0)]); ok(g.u.red.bq?.inf === 4 && g.u.blue.bC.inf === 8 && g.lost.red === 4 && g.status === 'playing', '3 強攻失利'); }
// 4 剛到的部隊沒有壘；留滿一旬才有
{ let g = R.newGame(); g = step(g, [mv('rC', 'lw', 2, 0)]); ok(!R.hasDug(g, 'red', 'lw'), '4 剛到無壘'); g = step(g); ok(R.hasDug(g, 'red', 'lw'), '4 留一旬有壘'); ok(R.hasDug(g, 'red', 'rC'), '4 營壘永遠有壘'); }
// 5 河谷裡的部隊戰力減半：3 步卒打河谷裡的 4 步卒（4×0.5＝2），打贏
{ let g = R.newGame(); g = step(g, [mv('rC', 'gp', 4, 0)], [mv('bC', 'bq', 3, 0)]); g = step(g, [mv('gp', 'dv', 4, 0)]); g = step(g, [], [mv('bq', 'dv', 3, 0)]);
  ok(g.u.blue.dv?.inf === 2 && g.u.red.gp?.inf === 2 && g.lost.red === 2 && g.lost.blue === 1, '5 擊敵於河谷'); ok(!R.hasDug(g, 'blue', 'dv'), '5 河谷不能築壘'); }
// 6 同時趕到同一點、路上迎面相遇
{ let g = R.newGame(); g = step(g, [mv('rC', 'gp', 3, 0)], [mv('bC', 'bq', 5, 0)]); g = step(g, [mv('gp', 'dv', 3, 0)], [mv('bq', 'dv', 5, 0)]); ok(g.u.blue.dv?.inf === 4 && g.u.red.gp?.inf === 1 && !g.u.red.dv, '6 同時到河谷');
  g = R.newGame(); g = step(g, [mv('rC', 'gp', 3, 0)]); g = step(g, [mv('gp', 'dv', 3, 0)], [mv('bC', 'bq', 3, 0)]); g = step(g, [mv('dv', 'bq', 3, 0)], [mv('bq', 'dv', 3, 0)]); ok(g.u.red.dv?.inf === 1 && g.u.blue.bq?.inf === 2, '6 路上相遇（紅在河谷減半）'); }
// 7 攻下空虛的營壘即勝
{ let g = R.newGame(); for (const [a, b] of [['rC', 'gp'], ['gp', 'dv']]) g = step(g, [mv(a, b, 8, 0)]); g = step(g, [mv('dv', 'bq', 8, 0)], [mv('bC', 'bR2', 8, 2)]); g = step(g, [mv('bq', 'bC', 8, 0)]); ok(g.status === 'red_win' && g.how === 'camp', '7 奪營'); }
// 8 視野：步卒看一格、騎兵看兩格；看不到的敵軍不在畫面資料裡
{ let g = R.newGame(); g = step(g, [mv('rC', 'gp', 2, 0)], [mv('bC', 'bq', 0, 2)]); let v = R.viewFor(g, 'red'); ok(!v.enemy.bq && !v.enemy.bC, '8 紅軍看不到藍營前緣的敵騎'); v = R.viewFor(g, 'blue'); ok(v.enemy.gp && !v.enemy.rC, '8 藍軍騎兵看兩格'); }
// 9 事先派兵守在糧道近段，敵騎一到遠段就反擊：打得通，存糧回升；敗兵退到最近的空點
{ let g = R.newGame(); g = step(g, [mv('rC', ['lw', 'nw'], 0, 2)], [mv('bC', 'bR2', 4, 0)]); g = step(g, [mv('nw', ['ne', 'bR1'], 0, 2)]); ok(g.cut.blue === 'bR1' && g.stock.blue === 1, '9 被截'); g = step(g, [], [mv('bR2', 'bR1', 4, 0)]);
  ok(!g.u.red.bR1 && g.u.red.ne?.cav === 1 && g.u.blue.bR1?.inf === 3 && g.cut.blue === null, '9 打通糧道'); ok(g.stock.blue === 2 && g.starve.blue === 0, '9 存糧回升'); }
// 9b 沒有事先防備：援兵要走兩旬，到的時候自己已經挨餓、對方已經築好壘，打不下來
{ let g = R.newGame(); g = step(g, [mv('rC', ['lw', 'nw'], 0, 2)]); g = step(g, [mv('nw', ['ne', 'bR1'], 0, 2)]); g = step(g, [], [mv('bC', 'bR2', 4, 0)]); g = step(g, [], [mv('bR2', 'bR1', 4, 0)]);
  ok(g.cut.blue === 'bR1' && g.u.red.bR1?.cav === 1 && g.u.blue.bR2?.inf === 2, '9b 太晚反擊'); }
// 10 棋盤：16 個點位全部連通；雙方繞到對方糧道遠段的最短路都是 4 格，遠段離自家營壘 2 格
{ ok(Object.keys(R.NODES).length === 16 && Object.keys(R.NODES).every(n => R.dist('rC', n) < 99), '10 連通'); ok(R.dist('rC', 'bR1') === 4 && R.dist('bC', 'rR1') === 4 && R.dist('bC', 'bR1') === 2 && R.dist('rC', 'rR1') === 2, '10 距離'); }
// 隨機對局
let seed = 3; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, pick = a => a[Math.floor(rnd() * a.length)];
const st = { red_win: 0, blue_win: 0, draw: 0, len: 0, how: {} }, NG = 20000;
for (let k = 0; k < NG; k++) {
  let g = R.newGame();
  while (g.status === 'playing') {
    const ord = s => { const L = []; for (const n in g.u[s]) { const u = g.u[s][n]; if (rnd() < 0.5) continue; const a = pick(R.ADJ[n]), i = Math.floor(rnd() * (u.inf + 1)), c = Math.floor(rnd() * (u.cav + 1)); if (n === R.CAMP[s] && i + c >= u.inf + u.cav && rnd() < 0.9) continue; L.push({ from: n, path: i === 0 && rnd() < 0.5 ? [a, pick(R.ADJ[a])] : [a], inf: i, cav: c }); } return L; };
    const t = g.turn; g = R.resolveTurn(g, { red: ord('red'), blue: ord('blue') }, k % 2 === 0);
    for (const s of ['red', 'blue']) { ok(R.unitsLeft(g, s) + g.lost[s] === 10, '兵力守恆'); ok(g.stock[s] >= 0 && g.stock[s] <= 2, '存糧範圍'); for (const n in g.u[s]) ok(!(g.u[R.other(s)][n]) && g.u[s][n].inf >= 0 && g.u[s][n].cav >= 0 && g.u[s][n].inf + g.u[s][n].cav > 0, '同一點位不會有兩軍、沒有負數'); }
    ok(g.turn <= 12 && (g.status !== 'playing' || g.turn === t + 1), '回合推進');
    if (k % 2) { const v = R.viewFor(g, 'red'), see = new Set(v.see); if (g.status === 'playing') for (const n in v.enemy) ok(see.has(n), '資訊不外洩'); JSON.stringify(v); }
  }
  ok(g.result && g.how, '結局完整'); st[g.status]++; st.len += g.turn; st.how[g.how] = (st.how[g.how] || 0) + 1;
}
console.log(`隨機亂下 ${NG} 局：紅勝 ${(st.red_win / NG * 100).toFixed(0)}%、藍勝 ${(st.blue_win / NG * 100).toFixed(0)}%、平手 ${(st.draw / NG * 100).toFixed(0)}%，平均 ${(st.len / NG).toFixed(1)} 回合`, st.how);
console.log(fail ? `✗ 有 ${fail} 項不通過` : '✓ 固定情境 10 組與隨機對局的檢查全部通過');
