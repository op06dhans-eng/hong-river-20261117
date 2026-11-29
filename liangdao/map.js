// 棋盤地圖：自己在下、對方在上；中間一條河。部隊是棋子，站在點位上。
import { NODES, EDGES, ROAD, CAMP, other } from './rules.js?v=3';
const C = { red: '#b3261e', blue: '#1f4e9c' };
const H = 520;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const pos = (n, bottom) => { const p = NODES[n]; return [p.x, bottom === 'red' ? p.y : H - p.y]; };
const LABEL = { camp: '營壘', road2: '糧道近段', road1: '糧道遠段', west: '西山口', east: '東谷口' }, FORDN = { fW: '上游渡口', fM: '正面渡口', fE: '下游渡口' };
const man = (x, y, c, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><line x1="4" y1="-12" x2="4" y2="6" stroke="${c}" stroke-width="1.2"/><circle cx="0" cy="-7" r="3" fill="${c}"/><path d="M-3.6 6 L-2.6 -3.6 L2.6 -3.6 L3.6 6 Z" fill="${c}"/></g>`;
const horse = (x, y, c, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M-4.2 3 L-4.8 8 M-1.6 3.6 L-1.6 8 M2 3.6 L2 8 M4.6 3 L5.2 8" stroke="${c}" stroke-width="1.5"/><ellipse cx="0" cy="1" rx="6.8" ry="3.5" fill="${c}"/><path d="M4.6 -0.6 L8.8 -6.2 L11 -4.4 L7.6 0.8 Z" fill="${c}"/><circle cx="-0.6" cy="-6.6" r="2.6" fill="${c}"/><path d="M-2.6 -4 L1.4 -4 L1.9 0 L-3 0 Z" fill="${c}"/></g>`;
const cartG = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M-6.5 -5 Q-3.2 -11 0 -5 Q3.2 -11 6.5 -5 Z" fill="#f3d98c" stroke="#6b4a12" stroke-width=".8"/><rect x="-8.5" y="-5" width="17" height="7.5" rx="1.5" fill="#d9a441" stroke="#6b4a12" stroke-width="1"/><circle cx="-4.6" cy="4" r="2.7" fill="#6b4a12"/><circle cx="4.6" cy="4" r="2.7" fill="#6b4a12"/></g>`;
const hill = (x, y, s = 1) => `<path d="M${x - 22 * s} ${y} Q ${x - 8 * s} ${y - 26 * s} ${x} ${y - 20 * s} Q ${x + 10 * s} ${y - 30 * s} ${x + 24 * s} ${y} Z" fill="#a9b98a" stroke="#7d9063" stroke-width="1"/>`;
const tw = t => [...String(t)].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 11.2 : 6.3), 0);
const pill = (x0, y, t, fill, cls = 'lab') => { const w = tw(t) + 14, x = Math.max(w / 2 + 3, Math.min(357 - w / 2, x0)); return `<g class="${cls}"><rect x="${(x - w / 2).toFixed(1)}" y="${y - 11}" width="${w.toFixed(1)}" height="16" rx="8" fill="${fill}" stroke="#fff" stroke-width=".8"/><text x="${x}" y="${y + .8}" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">${esc(t)}</text></g>`; };
const text = (x, y, t, o = {}) => `<text class="lab" x="${x}" y="${y}" font-size="${o.size || 11}" text-anchor="${o.anchor || 'middle'}" fill="${o.fill || '#3d3418'}" font-weight="${o.bold ? 700 : 500}" paint-order="stroke" stroke="#f3efd9" stroke-width="2.8" stroke-linejoin="round">${esc(t)}</text>`;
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
  const depot = s => [180, s === B ? 503 : 17];
  let s = `<svg class="field" viewBox="0 0 360 ${H}" data-bottom="${B}" role="img" aria-label="戰場地圖">
  <defs><marker id="ah-red" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${C.red}"/></marker><marker id="ah-blue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${C.blue}"/></marker></defs>
  <rect width="360" height="${H}" fill="#dfe5bf"/>
  ${hill(118, 452)}${hill(246, 462, .9)}${hill(22, 470, .8)}${hill(338, 470, .8)}${hill(118, 92)}${hill(246, 84, .9)}${hill(22, 66, .8)}${hill(338, 66, .8)}${hill(118, 318, .7)}${hill(242, 318, .7)}${hill(118, 222, .7)}${hill(242, 222, .7)}
  <path d="M0 246 C 60 236, 120 262, 180 250 S 300 240, 360 252 L360 272 C 300 260, 240 282, 180 270 S 60 256, 0 266 Z" fill="#86b6d6" stroke="#5d93b8" stroke-width="1"/>`;
  // 路
  const line = (a, b, kind) => { const [x1, y1] = a, [x2, y2] = b; return kind === 'road' ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8a6a3a" stroke-width="12" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e7cf9a" stroke-width="8.5" stroke-linecap="round"/>` : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7b6a45" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>`; };
  const isRoad = (a, b) => ['red', 'blue'].some(sd => [[ROAD[sd][0], ROAD[sd][1]], [ROAD[sd][1], CAMP[sd]]].some(([p, q]) => (p === a && q === b) || (p === b && q === a)));
  for (const [a, b] of EDGES) if (!isRoad(a, b)) s += line(P(a), P(b), 'trail');
  for (const sd of ['red', 'blue']) s += line(depot(sd), P(ROAD[sd][0]), 'road') + line(P(ROAD[sd][0]), P(ROAD[sd][1]), 'road') + line(P(ROAD[sd][1]), P(CAMP[sd]), 'road');
  // 糧倉
  for (const sd of ['red', 'blue']) { const [x, y] = depot(sd); s += `<g transform="translate(${x},${y})"><path d="M-15 -3 L0 -13 L15 -3 Z" fill="#8a5a1c"/><rect x="-12" y="-3" width="24" height="12" fill="#d9a441" stroke="#6b4a12" stroke-width="1"/></g>` + text(x + 38, y + 5, `${nm(sd)}糧倉`); }
  // 點位
  for (const n in NODES) {
    const k = NODES[n].kind, own = NODES[n].own, [x, y] = P(n), c = own ? C[own] : '#5d93b8';
    if (k === 'camp') s += `<rect x="${x - 36}" y="${y - 25}" width="72" height="50" rx="8" fill="#efe3bd" stroke="${c}" stroke-width="4.5"/><path d="M${x - 36} ${y - 25} l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="none" stroke="${c}" stroke-width="2"/>`;
    else if (k === 'ford') s += `<ellipse cx="${x}" cy="${y}" rx="24" ry="15" fill="#cfe3f0" stroke="#5d93b8" stroke-width="2"/><circle cx="${x - 12}" cy="${y + 3}" r="2.5" fill="#8fa3ae"/><circle cx="${x + 11}" cy="${y - 4}" r="2.5" fill="#8fa3ae"/>`;
    else if (k === 'west' || k === 'east') s += `<circle cx="${x}" cy="${y}" r="19" fill="#cdd7ad" stroke="#7d9063" stroke-width="2.2"/>`;
    else s += `<circle cx="${x}" cy="${y}" r="19" fill="#ecdcae" stroke="#8a6a3a" stroke-width="2.2"/>`;
    const up = (y < H / 2) === true, ly = k === 'camp' ? y + 4 : k === 'road1' || k === 'road2' ? y + 4 : y + 34;
    if (k === 'camp') s += text(x + 42, ly, `${nm(own)}營壘`, { anchor: 'start', bold: true, fill: c });
    else if (k === 'road1' || k === 'road2') s += text(x + 26, ly, LABEL[k], { anchor: 'start' });
    else if (n === 'fM') s += text(x + 30, y + 4, FORDN[n], { anchor: 'start' });
    else s += text(x, ly, own ? LABEL[k] : FORDN[n]);
  }
  // 看不到的地方
  if (o.see) for (const n in NODES) if (!o.see.has(n)) { const [x, y] = P(n); s += `<circle cx="${x}" cy="${y}" r="27" fill="#3b4252" opacity=".28"/><text x="${x}" y="${y + 5}" font-size="15" text-anchor="middle" fill="#fff" opacity=".85" font-weight="700">？</text>`; }
  // 糧車與截斷標記
  for (const sd of ['red', 'blue']) {
    const at = o.cut ? o.cut[sd] : null, chain = [depot(sd), P(ROAD[sd][0]), P(ROAD[sd][1]), P(CAMP[sd])], stop = at ? (at === ROAD[sd][0] ? 1 : 2) : 3;
    if (o.carts !== false && (sd === B || o.allCarts)) for (let i = 0; i < stop && i < 3; i++) { const a = chain[i], b = chain[i + 1]; if (i + 1 === stop && at) continue; s += cartG((a[0] + b[0]) / 2 - 16, (a[1] + b[1]) / 2, .8); }
    if (at && (sd === B || o.allCarts || o.showFoeCut)) { const [x, y] = P(at); s += pill(x - 84, y - 2, '糧道被截', '#a01414'); }
  }
  // 選取與可去的點
  if (o.sel) { const [x, y] = P(o.sel); s += `<circle cx="${x}" cy="${y}" r="31" fill="none" stroke="#e0a100" stroke-width="3.5"/>`; }
  for (const n of o.targets || []) { const [x, y] = P(n); s += `<circle class="pulse" cx="${x}" cy="${y}" r="27" fill="#ffd54a33" stroke="#e0a100" stroke-width="3" stroke-dasharray="6 5"/>`; }
  // 棋子
  for (const sd of ['red', 'blue']) for (const n in (o.units[sd] || {})) { const u = o.units[sd][n]; if (!u || u.inf + u.cav <= 0) continue; const [x, y] = P(n); s += chip(x, y, sd, u.inf, u.cav, u.dug && NODES[n].kind !== 'camp'); }
  // 命令箭頭
  for (const od of o.orders || []) { let a = od.from; for (const b of od.path) { const [x1, y1] = P(a), [x2, y2] = P(b), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, off = od.side === 'red' ? 5 : -5;
      s += `<line x1="${(x1 + ux * 22 - uy * off).toFixed(1)}" y1="${(y1 + uy * 22 + ux * off).toFixed(1)}" x2="${(x2 - ux * 27 - uy * off).toFixed(1)}" y2="${(y2 - uy * 27 + ux * off).toFixed(1)}" stroke="${C[od.side]}" stroke-width="4.5" stroke-linecap="round" marker-end="url(#ah-${od.side})" opacity=".95"/>`; a = b; }
    const [x1, y1] = P(od.from), [x2, y2] = P(od.path[0]); s += pill((x1 + x2) / 2, (y1 + y2) / 2 + 4, [od.inf ? `步${od.inf}` : '', od.cav ? `騎${od.cav}` : ''].filter(Boolean).join(' '), C[od.side], 'olab'); }
  if (o.hot) for (const n in NODES) { const [x, y] = P(n); s += `<circle class="hot" data-node="${n}" cx="${x}" cy="${y}" r="${NODES[n].kind === 'camp' ? 40 : 31}"/>`; }
  return s + '<g id="fx"></g></svg>';
}

// ====================== 演出 ======================
function tween(ms, fn, ctl) { return new Promise(res => { const t0 = performance.now(); const tick = now => { if (ctl.stop) return res(); const k = Math.max(0, Math.min(1, (now - t0) / ms)); fn(k); k < 1 ? requestAnimationFrame(tick) : res(); }; requestAnimationFrame(tick); }); }
// steps：[{ t:字幕, items:[戰報的 m] }]；draw(stage)：重畫地圖（'before'＝這一旬開始時，'after'＝結束時）
export async function playEvents(box, steps, cap, ctl, draw) {
  const svgOf = () => box.querySelector('svg'), add = html => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; svgOf().querySelector('#fx').appendChild(g); return g; };
  const burst = (n, t, fill, dy = -34) => { const [x, y] = pos(n, svgOf().dataset.bottom); return add(`<g class="burst"><circle cx="${x}" cy="${y}" r="30" fill="${fill}" opacity=".28"/>${pill(x, y + dy, t, fill)}</g>`); };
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
      if (m.k === 'battle') burst(m.node, m.win ? (m.win === m.att ? '攻下！' : m.att ? '守住了' : `${m.win === 'red' ? '紅軍' : '藍軍'}占住`) : '勢均力敵', '#a01414');
      else if (m.k === 'clash') { burst(m.a, '遭遇戰', '#a01414'); burst(m.b, '遭遇戰', '#a01414'); }
      else if (m.k === 'rout') burst(m.node, '潰散', '#52606d', 34);
      else if (m.k === 'retreat') burst(m.to, '敗兵退到這裡', '#52606d', 34);
      else if (m.k === 'supply') {
        const sd = m.side, bottom = B(), chain = [[180, sd === bottom ? 503 : 17], pos(ROAD[sd][0], bottom), pos(ROAD[sd][1], bottom), pos(CAMP[sd], bottom)], stop = m.open ? 3 : (m.at === ROAD[sd][0] ? 1 : 2);
        const g = add(cartG(0, 0, 1.25));
        for (let j = 0; j < stop && !ctl.stop; j++) await tween(420, k => g.setAttribute('transform', `translate(${(chain[j][0] + (chain[j + 1][0] - chain[j][0]) * k * (j + 1 === stop && !m.open ? .62 : 1)).toFixed(1)},${(chain[j][1] + (chain[j + 1][1] - chain[j][1]) * k * (j + 1 === stop && !m.open ? .62 : 1)).toFixed(1)})`), ctl);
        if (m.open) burst(CAMP[sd], '糧車進營', '#1d7a46', 40); else burst(m.at, m.starve ? `斷糧第 ${m.starve} 旬` : '糧車被攔下', '#a01414', 34);
      }
    }
    await ctl.wait(1400 + Math.min(2800, st.t.length * 36));
    const fx = svgOf().querySelector('#fx'); if (fx) fx.innerHTML = '';
  }
  draw('after');
}
