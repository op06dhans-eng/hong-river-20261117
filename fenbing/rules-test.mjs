// 規則自動檢查：固定情境＋隨機對局
import * as R from './rules.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('✗', m); } };
const O = (o = {}) => ({ front: { stance: o.atk ? 'attack' : 'hold' }, route: o.route || 'main', escort: { inf: o.ei || 0, cav: o.ec || 0 }, raid: { main: { inf: o.mi || 0, cav: o.mc || 0 }, path: { cav: o.pc || 0 } }, scout: o.scout || 'camp' });
const step = (g, r, b) => R.resolveTurn(g, { red: O(r), blue: O(b) });
// 1 無人護糧的糧隊，一個騎兵就能截斷；被截方這一旬 0 車，截斷方多 1 車
{ let g = step(R.newGame(), { mc: 1 }, {}); ok(g.last.ev.raid.red.out === 'cut' && g.blue.stock === 0 && g.red.stock === 4 && g.firstCut.side === 'red', '情境1 截斷'); }
// 2 埋伏錯路＝撲空
{ let g = step(R.newGame(), { pc: 3 }, { route: 'main' }); ok(g.last.ev.raid.red.out === 'none' && g.last.ev.raid.red.idle === 3 && g.blue.stock === 3, '情境2 撲空'); }
// 3 襲擾（奇兵 3 對護糧 3×1.5＝4.5）只運到 1 車；被擊退（奇兵 1 對護糧 4.5）折 1
{ let g = step(R.newGame(), { mc: 3 }, { ei: 3 }); ok(g.last.ev.raid.red.out === 'harass' && g.blue.stock === 1, '情境3 襲擾');
  g = step(R.newGame(), { mc: 1 }, { ei: 3 }); ok(g.last.ev.raid.red.out === 'repel' && g.red.cav === 2 && g.blue.stock === 3, '情境3 擊退'); }
// 4 小路護糧上限 2：多派的回正面；步卒到不了小路
{ const o = R.sanitize({ inf: 7, cav: 3 }, O({ route: 'path', ei: 4, ec: 2 }), R.DEFAULTS); ok(o.escort.inf === 2 && o.escort.cav === 0 && o.front.inf === 5 && o.front.cav === 3, '情境4 小路護糧上限'); }
// 5 全軍強攻滿編守壘（守 5 步卒 ×2＝10）攻不下，攻方 -2
{ let g = step(R.newGame(), { atk: 1 }, { ei: 2 }); ok(g.red.inf === 5 && g.blue.walls === 2 && g.status === 'playing', '情境5 強攻失利'); }
// 6 正面空虛（守 2 步卒 ×2＝4）被 7 步卒 3 騎兵（8.5）攻破外壘；再破一次即敗
{ let g = step(R.newGame(), { atk: 1 }, { ei: 5 }); ok(g.blue.walls === 1 && g.blue.lost === 2 && g.status === 'playing', '情境6 外壘破');
  g = step(g, { atk: 1 }, { ei: 5 }); ok(g.status === 'red_win' && g.how === 'break', '情境6 內壘破'); }
// 7 連續被截斷：2 車存糧，第 1 旬吃完，第 2 旬起挨餓，第 4 旬潰散
{ let g = R.newGame(); for (let i = 0; i < 8 && g.status === 'playing'; i++) g = step(g, { mc: 1, ei: 3 }, { route: 'main' }); ok(g.status === 'red_win' && g.how === 'starve' && g.turn === 4, '情境7 斷糧潰散於第4旬（實際 ' + g.turn + '）'); }
// 8 雙方都守、都不出奇兵：對峙到底，不分勝負
{ let g = R.newGame(); for (let i = 0; i < 8; i++) g = step(g, {}, {}); ok(g.status === 'draw' && g.how === 'time' && g.turn === 8, '情境8 對峙'); }
// 9 走大道無人打擾的一方，存糧勝過走小路的一方
{ let g = R.newGame(); for (let i = 0; i < 8; i++) g = step(g, {}, { route: 'path' }); ok(g.status === 'red_win' && g.how === 'time', '情境9 大道存糧較多'); }
// 10 飢餓使戰力下降：飢餓 2 級的 7 步卒只剩 3.5，攻不破 2 步卒（4）
{ let g = R.newGame(); g.red.hunger = 2; g.red.stock = 0; g = step(g, { atk: 1 }, { ei: 5 }); ok(g.blue.walls === 2, '情境10 飢兵攻不動'); }
// 11 小路護糧滿編（2 個單位 ×1.5＝3）：3 個騎兵截不斷，只能襲擾
{ let g = step(R.newGame(), { pc: 3 }, { route: 'path', ei: 2 }); ok(g.last.ev.raid.red.out === 'harass' && g.blue.stock === 1, '情境11 小路護糧'); }
// 隨機對局：不變量
let seed = 5; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, ri = n => Math.floor(rnd() * (n + 1));
const st = { red_win: 0, blue_win: 0, draw: 0, len: 0, how: {} }; const NG = 30000;
for (let k = 0; k < NG; k++) {
  let g = R.newGame();
  while (g.status === 'playing') {
    const ord = () => ({ front: { stance: rnd() < 0.2 ? 'attack' : 'hold' }, route: rnd() < 0.5 ? 'main' : 'path', escort: { inf: ri(3), cav: ri(1) }, raid: { main: { inf: ri(3), cav: ri(2) }, path: { cav: ri(2) } }, scout: rnd() < 0.5 ? 'camp' : 'supply' });
    const t = g.turn; g = R.resolveTurn(g, { red: ord(), blue: ord() }, k % 2 === 0);
    for (const s of ['red', 'blue']) { const a = g[s], o = g.last.orders[s];
      ok(a.inf >= 0 && a.cav >= 0 && a.inf + a.cav + a.lost === 10, '兵力守恆'); ok(a.stock >= 0 && a.stock <= g.cfg.cap, '存糧範圍'); ok(a.hunger >= 0 && a.hunger <= 3 && a.walls >= 0, '飢餓／壁壘範圍');
      ok(o.route !== 'path' || o.escort.inf + o.escort.cav <= 2, '小路護糧上限'); ok(o.front.inf >= 0 && o.front.cav >= 0, '正面不為負'); }
    ok(g.turn <= 8 && (g.status !== 'playing' ? true : g.turn === t + 1), '回合推進');
  }
  ok(['red_win', 'blue_win', 'draw'].includes(g.status) && g.result && g.how, '結局完整'); st[g.status]++; st.len += g.turn; st.how[g.how] = (st.how[g.how] || 0) + 1;
}
console.log(`隨機亂下 ${NG} 局：紅勝 ${(st.red_win / NG * 100).toFixed(0)}%、藍勝 ${(st.blue_win / NG * 100).toFixed(0)}%、平手 ${(st.draw / NG * 100).toFixed(0)}%，平均 ${(st.len / NG).toFixed(1)} 回合，結束方式`, st.how);
console.log(fail ? `✗ 有 ${fail} 項不通過` : '✓ 固定情境 11 組與隨機對局的檢查全部通過');
