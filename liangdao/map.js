// 棋盤地圖：左西右東、上北下南，雙方看到的方向相同。部隊是棋子，站在點位上。
import { NODES, EDGES, ROAD, CAMP, BOARD, ONROAD, other } from './rules.js?v=16';
const C = { red: '#b3261e', blue: '#1f4e9c' };
const W = BOARD.w, H = BOARD.h, DEPOT = BOARD.depot;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const pos = n => { const p = NODES[n]; return [p.x, p.y]; };
const CUTPOS = { rR2: [0, 34], rR1: [0, 34], bR2: [72, -2], bR1: [0, 34] }, SUPPOS = { rR2: [0, 34], rR1: [0, -32], bR2: [0, -32], bR1: [0, 34] }, SUPCAMP = { red: [0, -48], blue: [0, 72] };   // 「糧車進本陣」的牌子放在本陣上方，不壓到本陣的名字
// 棋子旁的小標籤（築壘中／被孤立）放哪裡：地名在上方的點位放下面，其餘放上面；糧道附近另外錯開
const TAGPOS = n => ({ rR2: [46, -20], rR1: [48, -18], bR2: [-46, -18], bR1: [46, -6] }[n] || (NODES[n].lab[1] < 0 ? [0, 27] : [0, -25]));   // 「糧道被截」標籤與糧車演出字幕的位置
const man = (x, y, c, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><line x1="4" y1="-12" x2="4" y2="6" stroke="${c}" stroke-width="1.2"/><circle cx="0" cy="-7" r="3" fill="${c}"/><path d="M-3.6 6 L-2.6 -3.6 L2.6 -3.6 L3.6 6 Z" fill="${c}"/></g>`;
const horse = (x, y, c, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M-4.2 3 L-4.8 8 M-1.6 3.6 L-1.6 8 M2 3.6 L2 8 M4.6 3 L5.2 8" stroke="${c}" stroke-width="1.5"/><ellipse cx="0" cy="1" rx="6.8" ry="3.5" fill="${c}"/><path d="M4.6 -0.6 L8.8 -6.2 L11 -4.4 L7.6 0.8 Z" fill="${c}"/><circle cx="-0.6" cy="-6.6" r="2.6" fill="${c}"/><path d="M-2.6 -4 L1.4 -4 L1.9 0 L-3 0 Z" fill="${c}"/></g>`;
const cartG = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M-6.5 -5 Q-3.2 -11 0 -5 Q3.2 -11 6.5 -5 Z" fill="#f3d98c" stroke="#6b4a12" stroke-width=".8"/><rect x="-8.5" y="-5" width="17" height="7.5" rx="1.5" fill="#d9a441" stroke="#6b4a12" stroke-width="1"/><circle cx="-4.6" cy="4" r="2.7" fill="#6b4a12"/><circle cx="4.6" cy="4" r="2.7" fill="#6b4a12"/></g>`;
const hill = (x, y, s = 1) => `<path d="M${x - 22 * s} ${y} Q ${x - 8 * s} ${y - 26 * s} ${x} ${y - 20 * s} Q ${x + 10 * s} ${y - 30 * s} ${x + 24 * s} ${y} Z" fill="#a9b98a" stroke="#7d9063" stroke-width="1"/>`;
const tw = t => [...String(t)].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 11.2 : 6.3), 0);
const pill = (x0, y, t, fill, cls = 'lab') => { const w = tw(t) + 14, x = Math.max(w / 2 + 3, Math.min(W - 3 - w / 2, x0)); y = Math.max(14, Math.min(H - 8, y)); return `<g class="${cls}"><rect x="${(x - w / 2).toFixed(1)}" y="${y - 11}" width="${w.toFixed(1)}" height="16" rx="8" fill="${fill}" stroke="#fff" stroke-width=".8"/><text x="${x}" y="${y + .8}" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">${esc(t)}</text></g>`; };
const text = (x, y, t, o = {}) => `<text class="lab" x="${x}" y="${y}" font-size="${o.size || 12.5}" text-anchor="${o.anchor || 'middle'}" fill="${o.fill || '#3d3418'}" font-weight="${o.bold ? 700 : 500}" paint-order="stroke" stroke="#f3efd9" stroke-width="2.8" stroke-linejoin="round">${esc(t)}</text>`;
// 棋子：一塊色牌，上面畫步卒／騎兵與數量；有壘的外面多一圈柵欄
export function chip(x, y, side, inf, cav, dug, o = {}) {
  const w = (inf ? 30 : 0) + (cav ? 38 : 0) + 6, c = C[side]; let h = '', cx = x - w / 2 + 4;
  if (dug) h += `<rect x="${x - w / 2 - 5}" y="${y - 19}" width="${w + 10}" height="38" rx="9" fill="none" stroke="#6b4a12" stroke-width="2.6" stroke-dasharray="3 3"/>`;
  h += `<rect x="${x - w / 2}" y="${y - 14}" width="${w}" height="28" rx="14" fill="${c}" stroke="#fff" stroke-width="1.6" ${o.ghost ? 'opacity=".92"' : ''}/>`;
  if (inf) { h += man(cx + 7, y + 2, '#fff', .95) + `<text x="${cx + 21}" y="${y + 5}" font-size="14" fill="#fff" font-weight="800" text-anchor="middle">${inf}</text>`; cx += 30; }
  if (cav) h += horse(cx + 10, y + 1, '#fff', .95) + `<text x="${cx + 30}" y="${y + 5}" font-size="14" fill="#fff" font-weight="800" text-anchor="middle">${cav}</text>`;
  return `<g class="tok">${h}</g>`;
}
// o：{ bottom, mineName, foeName, units:{red:{},blue:{}}, see:Set|null, cut:{red,blue}, stock:{red,blue}|null, sel, targets:[], orders:[{side,from,path,inf,cav}], hot }
export function boardSvg(o) {
  const B = o.bottom, T = other(B), P = n => pos(n, B), nm = s => (s === B ? o.mineName : o.foeName);
  const depot = s => DEPOT[s];
  let s = `<svg class="field" viewBox="0 0 ${W} ${H}" data-bottom="${B}" role="img" aria-label="戰場地圖">
  <defs><marker id="ah-red" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${C.red}"/></marker><marker id="ah-blue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${C.blue}"/></marker></defs>
  <rect width="${W}" height="${H}" fill="#dfe5bf"/>
  ${hill(122, 134, .8)}${hill(204, 40, .9)}${hill(312, 30, .8)}${hill(200, 118, .8)}${hill(104, 190, .7)}${hill(24, 196, .7)}
  ${hill(150, 290, .75)}${hill(236, 372, .9)}${hill(312, 388, .8)}${hill(404, 300, .8)}${hill(432, 130, .7)}${hill(30, 372, .7)}
  <path d="M228 0 C 212 60, 246 120, 226 206 S 246 300, 240 440" fill="none" stroke="#5d93b8" stroke-width="16" stroke-linecap="round"/><path d="M228 0 C 212 60, 246 120, 226 206 S 246 300, 240 440" fill="none" stroke="#86b6d6" stroke-width="13" stroke-linecap="round"/>
  <g class="lab" opacity=".8"><path d="M22 20 L22 44 M22 20 L16 30 M22 20 L28 30" stroke="#3d3418" stroke-width="2" fill="none"/><text x="22" y="58" font-size="12" text-anchor="middle" fill="#3d3418" font-weight="700">北</text></g>`;
  // 路
  const line = (a, b, kind) => { const [x1, y1] = a, [x2, y2] = b; return kind === 'road' ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8a6a3a" stroke-width="12" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e7cf9a" stroke-width="8.5" stroke-linecap="round"/>` : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7b6a45" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>`; };
  // knownRoad：哪些糧道點位要畫成糧道（沒發現的敵方糧道，畫得和一般小路、一般點位一樣）
  const KR = o.knownRoad || new Set([...ROAD.red, ...ROAD.blue]), kn = n => KR.has(n), eq = (a, b, p, q) => (a === p && b === q) || (a === q && b === p);
  const isRoad = (a, b) => ['red', 'blue'].some(sd => (eq(a, b, ROAD[sd][0], ROAD[sd][1]) && kn(ROAD[sd][0]) && kn(ROAD[sd][1])) || (eq(a, b, ROAD[sd][1], CAMP[sd]) && kn(ROAD[sd][1])));
  for (const [a, b] of EDGES) if (!isRoad(a, b)) s += line(P(a), P(b), 'trail');
  for (const [a, b] of EDGES) if (isRoad(a, b)) s += line(P(a), P(b), 'road');
  for (const sd of ['red', 'blue']) if (kn(ROAD[sd][0])) s += line(depot(sd), P(ROAD[sd][0]), 'road');
  // 糧倉
  for (const sd of ['red', 'blue']) { if (!kn(ROAD[sd][0])) continue; const [x, y] = depot(sd); s += `<g transform="translate(${x},${y})"><path d="M-15 -3 L0 -13 L15 -3 Z" fill="#8a5a1c"/><rect x="-12" y="-3" width="24" height="12" fill="#d9a441" stroke="#6b4a12" stroke-width="1"/></g>` + text(x + (sd === 'red' ? 30 : -50), y + 4, `${nm(sd)}糧倉`, { anchor: sd === 'red' ? 'start' : 'end' }); }
  // 點位
  for (const n in NODES) {
    const k = NODES[n].kind, own = NODES[n].own, [x, y] = P(n), c = own ? C[own] : '#5d93b8';
    if (k === 'camp') s += `<rect x="${x - 36}" y="${y - 25}" width="72" height="50" rx="8" fill="#efe3bd" stroke="${c}" stroke-width="4.5"/><path d="M${x - 36} ${y - 25} l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="none" stroke="${c}" stroke-width="2"/>`;
    else if (k === 'ford') s += `<ellipse cx="${x}" cy="${y}" rx="24" ry="15" fill="#cfe3f0" stroke="#5d93b8" stroke-width="2"/><circle cx="${x - 12}" cy="${y + 3}" r="2.5" fill="#8fa3ae"/><circle cx="${x + 11}" cy="${y - 4}" r="2.5" fill="#8fa3ae"/>`;
    else if (k === 'hill' || !kn(n)) s += `<circle cx="${x}" cy="${y}" r="19" fill="#cdd7ad" stroke="#7d9063" stroke-width="2.2"/>`;
    else s += `<circle cx="${x}" cy="${y}" r="19" fill="#ecdcae" stroke="#8a6a3a" stroke-width="2.2"/>`;
    const [lx, ly, la] = NODES[n].lab;
    s += text(x + lx, y + ly, k === 'camp' ? nm(own) + '本陣' : NODES[n].name, { anchor: la, bold: k === 'camp', fill: k === 'camp' ? c : undefined });
  }
  // 看不到的地方
  if (o.see) for (const n in NODES) if (!o.see.has(n)) { const [x, y] = P(n); s += `<circle cx="${x}" cy="${y}" r="27" fill="#3b4252" opacity=".28"/><text x="${x}" y="${y + 5}" font-size="15" text-anchor="middle" fill="#fff" opacity=".85" font-weight="700">？</text>`; }
  // 糧車與截斷標記
  for (const sd of ['red', 'blue']) {
    const at = o.cut ? o.cut[sd] : null, chain = [depot(sd), P(ROAD[sd][0]), P(ROAD[sd][1]), P(CAMP[sd])], stop = at ? (at === ROAD[sd][0] ? 1 : 2) : 3;
    const segOK = i => (i === 0 ? kn(ROAD[sd][0]) : i === 1 ? kn(ROAD[sd][0]) && kn(ROAD[sd][1]) : kn(ROAD[sd][1]));
    if (o.carts !== false) for (let i = 0; i < stop && i < 3; i++) { const a = chain[i], b = chain[i + 1]; if ((i + 1 === stop && at) || !segOK(i)) continue; s += cartG((a[0] + b[0]) / 2 + (sd === 'red' ? 17 : -17), (a[1] + b[1]) / 2, .8); }
    if (at && (sd === B || o.allCarts || o.showFoeCut)) { const [x, y] = P(at); const [dx, dy] = CUTPOS[at] || [0, 34]; s += pill(x + dx, y + dy, '糧道被截', '#a01414', 'lab cutpill'); }
  }
  // 選取與可去的點
  if (o.sel) { const [x, y] = P(o.sel); s += `<circle cx="${x}" cy="${y}" r="31" fill="none" stroke="#e0a100" stroke-width="3.5"/>`; }
  for (const n of o.targets || []) { const [x, y] = P(n); s += `<circle class="pulse" cx="${x}" cy="${y}" r="27" fill="#ffd54a33" stroke="#e0a100" stroke-width="3" stroke-dasharray="6 5"/>`; }
  // 棋子
  // 已經下令要走的部隊，不再畫在原地：原地只畫留下來的，目的地另外畫一個半透明的棋子（見下面的命令箭頭）
  const out = { red: {}, blue: {} }, occ = {}; for (const od of (o.keepUnits ? [] : o.orders || [])) { const t = (out[od.side][od.from] ||= { inf: 0, cav: 0 }); t.inf += od.inf; t.cav += od.cav; }
  for (const sd of ['red', 'blue']) for (const n in (o.units[sd] || {})) { const u0 = o.units[sd][n]; if (!u0 || u0.inf + u0.cav <= 0) continue; const m = out[sd][n] || { inf: 0, cav: 0 }, u = { ...u0, inf: Math.max(0, u0.inf - m.inf), cav: Math.max(0, u0.cav - m.cav) }; if (u.inf + u.cav <= 0) continue; occ[n] = 1; const [x, y] = P(n); s += chip(x, y, sd, u.inf, u.cav, u.dug && NODES[n].kind !== 'camp'); const [tx, ty] = TAGPOS(n), k = NODES[n].kind;
    if (u.iso) s += pill(x + tx, y + ty, '被孤立', '#52606d', 'lab bldtag'); else if (!u.dug && ONROAD(n) && o.tags !== false) s += pill(x + tx, y + ty, '構築工事中', '#8a6a3a', 'lab bldtag'); }
  // 命令箭頭
  for (const od of o.orders || []) { let a = od.from; for (const b of od.path) { const [x1, y1] = P(a), [x2, y2] = P(b), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, off = od.side === 'red' ? 5 : -5;
      s += `<line x1="${(x1 + ux * 22 - uy * off).toFixed(1)}" y1="${(y1 + uy * 22 + ux * off).toFixed(1)}" x2="${(x2 - ux * 27 - uy * off).toFixed(1)}" y2="${(y2 - uy * 27 + ux * off).toFixed(1)}" stroke="${C[od.side]}" stroke-width="4.5" stroke-linecap="round" marker-end="url(#ah-${od.side})" opacity=".95"/>`; a = b; }
    const dst = od.path[od.path.length - 1], [gx, gy] = P(dst), k = occ[dst] || 0; occ[dst] = k + 1;   // 目的地已經有棋子就往上（靠上緣的點位往下）錯開
    if (!o.keepUnits) s += `<g class="tok olab" opacity=".66">${chip(gx, gy + (gy < 80 ? 30 : -30) * k, od.side, od.inf, od.cav, false)}</g>`; }
  if (o.hot) for (const n in NODES) { const [x, y] = P(n); s += `<circle class="hot" data-node="${n}" cx="${x}" cy="${y}" r="${NODES[n].kind === 'camp' ? 40 : 31}"/>`; }
  return s + '<g id="fx"></g></svg>';
}

// ====================== 演出 ======================
function tween(ms, fn, ctl) { return new Promise(res => { const t0 = performance.now(); const tick = now => { if (ctl.stop) return res(); const k = Math.max(0, Math.min(1, (now - t0) / ms)); fn(k); k < 1 ? requestAnimationFrame(tick) : res(); }; requestAnimationFrame(tick); }); }
// steps：[{ t:字幕, items:[戰報的 m] }]；draw(stage)：重畫地圖（'before'＝這一回合開始時，'after'＝結束時）
export async function playEvents(box, steps, cap, ctl, draw) {
  const svgOf = () => box.querySelector('svg'), add = html => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; svgOf().querySelector('#fx').appendChild(g); return g; };
  const burst = (n, t, fill, dy = -34, dx = 0, big = 1) => { const [x, y] = pos(n), py = Math.max(20, y + dy - (big > 1 ? 4 : 0)), px = Math.max(60, Math.min(W - 60, x + dx)); return add(`<g class="burst"><circle cx="${x}" cy="${y}" r="30" fill="${fill}" opacity=".28"/><g transform="translate(${px},${py}) scale(${big}) translate(${-px},${-py})">${pill(px, py, t, fill)}</g></g>`); };
  const draw0 = draw; draw = st => { draw0(st); svgOf().querySelectorAll('.bldtag').forEach(el => el.remove()); };   // 演出時不顯示棋子旁的小標籤，免得和字幕疊在一起
  let stage = 'before'; draw(stage);
  for (let i = 0; i < steps.length && !ctl.stop; i++) {
    const st = steps[i], B = () => svgOf().dataset.bottom; cap(st.t, i, steps.length);
    const moves = st.items.filter(m => m.k === 'move');
    if (moves.length) {
      if (stage !== 'before') { stage = 'before'; draw(stage); }
      const gs = moves.map(m => ({ m, g: add(chip(0, 0, m.side, m.inf, m.cav, false, { ghost: true })) }));
      const two = moves.some(x => x.pts.length > 2);
      await tween(two ? 1500 : 950, k => { for (const { m, g } of gs) { const n = m.pts.length - 1, f = Math.min(n - 1e-6, k * (two ? 2 : 1) ), i = Math.min(n - 1, Math.floor(f)), t = Math.min(1, f - i), a = pos(m.pts[i], B()), b = pos(m.pts[i + 1], B()); g.setAttribute('transform', `translate(${(a[0] + (b[0] - a[0]) * t).toFixed(1)},${(a[1] + (b[1] - a[1]) * t).toFixed(1)})`); } }, ctl);
      await ctl.wait(500);
    }
    if (stage !== 'after' && !st.keepBefore) { stage = 'after'; draw(stage); }
    for (const m of st.items) {
      const lossT = m.loss ? [m.loss.red ? `紅軍 −${m.loss.red}` : '', m.loss.blue ? `藍軍 −${m.loss.blue}` : ''].filter(Boolean).join('　') : '';   // 交戰：誰勝（用勝方的顏色）、各折損多少
      if (m.k === 'battle') { burst(m.node, m.v || '交戰', m.win ? C[m.win] : '#52606d', -34, 0, 1.45); if (lossT) burst(m.node, lossT, '#2e3440', 36); }
      else if (m.k === 'clash') { burst(m.a, m.v || '遭遇戰', m.win ? C[m.win] : '#52606d', -34, 0, 1.45); burst(m.b, '遭遇戰', '#52606d'); if (lossT) burst(m.a, lossT, '#2e3440', 36); }
      else if (m.k === 'meet') { burst(m.node || m.a, '遭遇：沒有交戰', '#52606d', -34, 0, 1.25); if (m.b) burst(m.b, '遭遇', '#52606d'); }
      else if (m.k === 'rout') burst(m.node, '潰散', '#52606d', 34);
      else if (m.k === 'retreat') burst(m.to, m.soft ? '退到這裡' : '敗兵退到這裡', '#52606d', 34);
      else if (m.k === 'iso') burst(m.node, `被孤立第 ${m.t} 回合`, '#52606d', 34);
      else if (m.k === 'supply') {
        const sd = m.side, bottom = B(), chain = [DEPOT[sd], pos(ROAD[sd][0]), pos(ROAD[sd][1]), pos(CAMP[sd])], stop = m.open ? 3 : (m.at === ROAD[sd][0] ? 1 : 2);
        const g = add(cartG(0, 0, 1.25));
        for (let j = 0; j < stop && !ctl.stop; j++) await tween(420, k => g.setAttribute('transform', `translate(${(chain[j][0] + (chain[j + 1][0] - chain[j][0]) * k * (j + 1 === stop && !m.open ? .62 : 1)).toFixed(1)},${(chain[j][1] + (chain[j + 1][1] - chain[j][1]) * k * (j + 1 === stop && !m.open ? .62 : 1)).toFixed(1)})`), ctl);
        svgOf().querySelectorAll('.cutpill').forEach(el => el.remove());   // 演出字幕會寫同一件事，先拿掉靜態標籤免得疊字
        if (m.open) burst(CAMP[sd], '糧車進本陣', '#1d7a46', SUPCAMP[sd][1], SUPCAMP[sd][0]); else burst(m.at, m.starve ? `斷糧第 ${m.starve} 回合` : `糧車被攔下，存糧剩 ${m.stock}`, '#a01414', (SUPPOS[m.at] || [0, 34])[1], (SUPPOS[m.at] || [0, 34])[0]);
      }
    }
    await ctl.wait(1400 + Math.min(2800, st.t.length * 36));
    const fx = svgOf().querySelector('#fx'); if (fx) fx.innerHTML = '';
  }
  draw0('after');
}
