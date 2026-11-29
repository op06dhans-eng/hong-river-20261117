import * as R from './rules.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('✗', m); } };
const mv = (from, path, inf, cav = 0) => ({ from, path: [].concat(path), inf, cav });
const step = (g, r = [], b = []) => R.resolveTurn(g, { red: r, blue: b });
// 1 騎兵兩旬繞到敵後遠段，敵糧道被截
{ let g = R.newGame(); g = step(g, [mv('rC', ['rE', 'fE'], 0, 2)]); ok(g.u.red.fE?.cav === 2, '1 騎兵一旬走兩格'); g = step(g, [mv('fE', ['bE', 'bR1'], 0, 2)]);
  ok(g.u.red.bR1?.cav === 2 && g.cut.blue === 'bR1' && g.stock.blue === 1 && g.firstCut.side === 'red', '1 截斷'); g = step(g); ok(g.stock.blue === 0, '1 存糧吃完'); g = step(g); g = step(g); ok(g.starve.blue === 2 && g.status === 'playing', '1 斷糧兩旬'); g = step(g); ok(g.status === 'red_win' && g.how === 'starve', '1 斷糧潰散'); }
// 2 步卒不能一旬走兩格
{ let g = R.newGame(); g = step(g, [mv('rC', ['rE', 'fE'], 3, 0)]); ok(g.u.red.rE?.inf === 3 && !g.u.red.fE, '2 步卒只走一格'); }
// 3 強攻營壘：8 步卒打 8 步卒 2 騎兵（有壘 ×2＝20），攻不下、折損一半、退回
{ let g = R.newGame(); g = step(g, [mv('rC', 'fM', 8, 0)]); g = step(g, [mv('fM', 'bC', 8, 0)]); ok(g.u.red.fM?.inf === 4 && g.u.blue.bC.inf === 8 && g.lost.red === 4 && g.status === 'playing', '3 強攻失利'); }
// 4 剛到的部隊沒有壘；留滿一旬才有
{ let g = R.newGame(); g = step(g, [mv('rC', 'rE', 2, 0)]); ok(!R.hasDug(g, 'red', 'rE'), '4 剛到無壘'); g = step(g); ok(R.hasDug(g, 'red', 'rE'), '4 留一旬有壘'); ok(R.hasDug(g, 'red', 'rC'), '4 營壘永遠有壘'); }
// 5 渡口上的部隊戰力減半：3 步卒打渡口上的 4 步卒（4×0.5＝2），打贏
{ let g = R.newGame(); g = step(g, [mv('rC', 'rE', 4, 0)], [mv('bC', 'bE', 3, 0)]); g = step(g, [mv('rE', 'fE', 4, 0)]); g = step(g, [], [mv('bE', 'fE', 3, 0)]);
  ok(g.u.blue.fE?.inf === 2 && g.u.red.rE?.inf === 2 && g.lost.red === 2 && g.lost.blue === 1, '5 半渡而擊'); }
// 6 迎面相遇：打遭遇戰，雙方退回原地
{ let g = R.newGame(); g = step(g, [mv('rC', 'fM', 3, 0)], [mv('bC', 'fM', 5, 0)]); ok(g.u.blue.fM?.inf === 4 && g.u.red.rC.inf === 6 && !g.u.red.fM, '6 同時到渡口');
  g = R.newGame(); g = step(g, [mv('rC', 'fM', 3, 0)]); g = step(g, [mv('fM', 'bC', 3, 0)], [mv('bC', 'fM', 3, 0)]); ok(g.u.red.fM?.inf === 1 && g.u.blue.bC.inf === 7, '6 路上相遇（紅在河中減半）'); }
// 7 攻下空虛的營壘即勝
{ let g = R.newGame(); g = step(g, [mv('rC', 'fM', 8, 0)], [mv('bC', 'bW', 7, 2)]); g = step(g, [mv('fM', 'bC', 8, 0)]); ok(g.status === 'red_win' && g.how === 'camp', '7 奪營'); }
// 8 視野：步卒看一格、騎兵看兩格；看不到的敵軍不在畫面資料裡
{ let g = R.newGame(); g = step(g, [mv('rC', 'rE', 2, 0)], [mv('bC', 'bE', 0, 2)]); let v = R.viewFor(g, 'red'); ok(!v.enemy.bE && v.enemy.bC, '8 紅軍看不到東谷口的敵騎，但營中騎兵看得到敵營'); v = R.viewFor(g, 'blue'); ok(v.enemy.rE && !v.enemy.rC, '8 藍軍騎兵看兩格'); }
// 9 敗兵退路被截則潰散；糧道打通後恢復
{ let g = R.newGame(); g = step(g, [mv('rC', ['rE', 'fE'], 0, 2)]); g = step(g, [mv('fE', ['bE', 'bR1'], 0, 2)]); g = step(g, [], [mv('bC', ['bR2', 'bR1'], 0, 2), mv('bC', 'bR2', 4, 0)]); ok(g.u.red.bR1?.cav === 1 && g.u.blue.bR2?.cav === 1, '9 騎兵反擊未竟'); g = step(g, [], [mv('bR2', 'bR1', 4, 1)]);
  ok(!g.u.red.bR1 && g.u.blue.bR1 && g.cut.blue === null, '9 打通糧道'); ok(g.stock.blue === 1 && g.starve.blue === 0, '9 存糧回升'); }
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
console.log(fail ? `✗ 有 ${fail} 項不通過` : '✓ 固定情境 9 組與隨機對局的檢查全部通過');
