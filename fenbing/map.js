// 戰場地圖：下方是「自己」（或紅軍），上方是對方；中間一條河，兩岸各一座營壘，
// 營壘後方各有糧倉，糧倉到營壘有大道（左）與小路（右，穿過丘陵）。
const C = { red: '#b3261e', blue: '#1f4e9c' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const ROADS = {
  b: { main: 'M166 372 C 92 370, 34 322, 66 286 S 100 262, 121 262', path: 'M194 372 C 268 370, 330 330, 302 296 S 262 270, 239 264' },
  t: { main: 'M166 28 C 92 30, 34 78, 66 114 S 100 138, 121 138', path: 'M194 28 C 268 30, 330 70, 302 104 S 262 130, 239 136' },
};
// 各條路上「糧隊」與「伏兵」擺放的位置
export const AT = {
  b: { main: { convoy: [56, 334], ambush: [58, 296] }, path: { convoy: [310, 338], ambush: [304, 300] }, camp: [180, 264], depot: [180, 378] },
  t: { main: { convoy: [56, 66], ambush: [58, 104] }, path: { convoy: [310, 62], ambush: [304, 100] }, camp: [180, 136], depot: [180, 22] },
};
const inf = (x, y, c) => `<g transform="translate(${x},${y})"><line x1="4" y1="-12" x2="4" y2="6" stroke="#3a2c15" stroke-width="1.1"/><circle cx="0" cy="-7" r="2.9" fill="${c}" stroke="#fff" stroke-width=".8"/><path d="M-3.4 6 L-2.5 -3.6 L2.5 -3.6 L3.4 6 Z" fill="${c}" stroke="#fff" stroke-width=".8"/></g>`;
const cav = (x, y, c) => `<g transform="translate(${x},${y})"><path d="M-4.2 3 L-4.8 8 M-1.6 3.6 L-1.6 8 M2 3.6 L2 8 M4.6 3 L5.2 8" stroke="${c}" stroke-width="1.4"/><ellipse cx="0" cy="1" rx="6.8" ry="3.5" fill="${c}" stroke="#fff" stroke-width=".8"/><path d="M4.6 -0.6 L8.8 -6.2 L11 -4.4 L7.6 0.8 Z" fill="${c}" stroke="#fff" stroke-width=".8"/><circle cx="-0.6" cy="-6.4" r="2.5" fill="${c}" stroke="#fff" stroke-width=".8"/><path d="M-2.6 -3.8 L1.4 -3.8 L1.9 0 L-3 0 Z" fill="${c}"/></g>`;
export const cart = (x, y) => `<g transform="translate(${x},${y})"><path d="M-6.5 -5 Q-3.2 -11 0 -5 Q3.2 -11 6.5 -5 Z" fill="#f3d98c" stroke="#6b4a12" stroke-width=".8"/><rect x="-8.5" y="-5" width="17" height="7.5" rx="1.5" fill="#d9a441" stroke="#6b4a12" stroke-width="1"/><circle cx="-4.6" cy="4" r="2.7" fill="#6b4a12"/><circle cx="4.6" cy="4" r="2.7" fill="#6b4a12"/></g>`;
const bush = (x, y) => `<g transform="translate(${x},${y})" opacity=".9"><circle cx="-5" cy="0" r="5" fill="#6f8f4e"/><circle cx="2" cy="-3" r="6" fill="#7da058"/><circle cx="7" cy="1" r="4.5" fill="#648446"/></g>`;
const hill = (x, y, s = 1) => `<path d="M${x - 22 * s} ${y} Q ${x - 8 * s} ${y - 26 * s} ${x} ${y - 20 * s} Q ${x + 10 * s} ${y - 30 * s} ${x + 24 * s} ${y} Z" fill="#a9b98a" stroke="#7d9063" stroke-width="1"/>`;
const tw = t => [...String(t)].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 11.2 : 6.3), 0);
const pill = (x0, y, t, fill) => { const w = tw(t) + 14, x = Math.max(w / 2 + 4, Math.min(356 - w / 2, x0)); return `<g class="lab"><rect x="${(x - w / 2).toFixed(1)}" y="${y - 11}" width="${w.toFixed(1)}" height="16" rx="8" fill="${fill}" stroke="#fff" stroke-width=".8"/><text x="${x}" y="${y + .6}" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">${esc(t)}</text></g>`; };
const text = (x, y, t, o = {}) => `<text class="lab" x="${x}" y="${y}" font-size="${o.size || 11.5}" text-anchor="middle" fill="${o.fill || '#3d3418'}" font-weight="${o.bold ? 700 : 500}" ${o.halo === false ? '' : 'paint-order="stroke" stroke="#f3efd9" stroke-width="2.6" stroke-linejoin="round"'}>${esc(t)}</text>`;
function squad(x, y, ni, nc, c) {
  const di = Math.min(ni, 4), dc = Math.min(nc, 3), w = di * 10 + dc * 20;
  let h = '', cx = x - w / 2;
  for (let i = 0; i < di; i++) { h += inf(cx + 5, y, c); cx += 10; }
  for (let i = 0; i < dc; i++) { h += cav(cx + 9, y, c); cx += 20; }
  return h;
}
const un = (i, c) => [i ? `步${i}` : '', c ? `騎${c}` : ''].filter(Boolean).join(' ');

// o：{ bottom:'red'|'blue', nameB, nameT, cfg, walls:{b,t}, b: 下方的命令或 null, t: 上方的命令或 null, tNote: 上方營壘裡的說明文字, sel, hot }
export function mapSvg(o) {
  const cb = C[o.bottom], ct = C[o.bottom === 'red' ? 'blue' : 'red'];
  const road = (id, d, kind, on) => `<path d="${d}" fill="none" stroke="#8a6a3a" stroke-width="${kind === 'main' ? 11 : 6}" stroke-linecap="round" opacity="${kind === 'main' ? 1 : .9}" ${kind === 'path' ? 'stroke-dasharray="2 7"' : ''}/><path id="${id}" d="${d}" fill="none" stroke="${on ? '#f0c96a' : '#d8be8e'}" stroke-width="${kind === 'main' ? 8 : 3.2}" stroke-linecap="round" ${kind === 'path' ? 'stroke-dasharray="9 6"' : ''}/>`;
  const camp = (h, c, nWalls, y0) => `<rect x="118" y="${y0 - 2}" width="124" height="68" rx="7" fill="#efe3bd" stroke="${nWalls >= 2 ? c : '#b9ab86'}" stroke-width="${nWalls >= 2 ? 4.5 : 2}" ${nWalls >= 2 ? '' : 'stroke-dasharray="5 6"'}/><rect x="125" y="${y0 + 5}" width="110" height="54" rx="4" fill="#f7efd3" stroke="${nWalls >= 1 ? c : '#b9ab86'}" stroke-width="2.4"/>`;
  const granary = (x, y) => `<g transform="translate(${x},${y})"><path d="M-15 -4 L0 -15 L15 -4 Z" fill="#8a5a1c"/><rect x="-12" y="-4" width="24" height="13" fill="#d9a441" stroke="#6b4a12" stroke-width="1"/><rect x="-3" y="1" width="6" height="8" fill="#6b4a12"/></g>`;
  const ring = (x, y, t) => `<g class="lab"><circle cx="${x}" cy="${y}" r="15" fill="#fff8" stroke="#5b4a22" stroke-width="1.2" stroke-dasharray="4 3"/><text x="${x}" y="${y + 3.5}" font-size="9.5" text-anchor="middle" fill="#5b4a22" font-weight="700">${t}</text></g>`;
  const selBox = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#ffd54a22" stroke="#e0a100" stroke-width="2.5" stroke-dasharray="7 5"/>`;
  const b = o.b, t = o.t, hot = o.hot;
  let s = `<svg class="field" viewBox="0 0 360 400" data-bottom="${o.bottom}" data-drawn="${(o.b ? o.bottom : '') + ',' + (o.t ? (o.bottom === 'red' ? 'blue' : 'red') : '')}" role="img" aria-label="戰場地圖">
  <rect width="360" height="400" fill="#dfe5bf"/>
  <path d="M0 0 H360 V60 Q 300 40 250 54 T 120 46 T 0 62 Z" fill="#d3dcb0"/><path d="M0 400 H360 V340 Q 300 360 250 346 T 120 354 T 0 338 Z" fill="#d3dcb0"/>
  ${hill(268, 330)}${hill(338, 318, .9)}${hill(330, 372, .8)}${hill(262, 372, .7)}${hill(268, 92)}${hill(338, 104, .9)}${hill(332, 52, .8)}${hill(262, 50, .7)}
  ${hill(14, 372, .7)}${hill(14, 52, .7)}
  <path d="M0 190 C 60 178, 120 206, 180 193 S 300 182, 360 197 L360 211 C 300 197, 240 220, 180 207 S 60 193, 0 204 Z" fill="#86b6d6" stroke="#5d93b8" stroke-width="1"/>
  <path d="M30 196 q10 -4 20 0 M150 200 q10 -4 20 0 M270 196 q10 -4 20 0" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/>
  ${road('road-b-main', ROADS.b.main, 'main', b && b.route === 'main')}${road('road-b-path', ROADS.b.path, 'path', b && b.route === 'path')}
  ${road('road-t-main', ROADS.t.main, 'main', t && t.route === 'main')}${road('road-t-path', ROADS.t.path, 'path', t && t.route === 'path')}
  ${bush(34, 300)}${bush(326, 292)}${bush(34, 100)}${bush(326, 108)}
  ${camp('b', cb, o.walls.b, 232)}${camp('t', ct, o.walls.t, 104)}
  ${granary(180, 378)}${granary(180, 22)}`;
  // 選取框
  if (o.sel === 'front') s += selBox(112, 224, 136, 80);
  if (o.sel === 'supply') s += selBox(14, 276, 92, 84) + selBox(262, 276, 92, 84);
  if (o.sel === 'raid') s += selBox(14, 40, 92, 84) + selBox(262, 40, 92, 84);
  if (o.sel === 'scout') s += selBox(112, 96, 136, 80);
  // 地名
  s += text(180, 226, `${o.nameB}營壘`, { bold: true, fill: cb }) + text(180, 183, `${o.nameT}營壘`, { bold: true, fill: ct });
  s += text(180, 360, `${o.nameB}糧倉`) + text(180, 47, `${o.nameT}糧倉`);
  s += text(72, 394, `大道（運 ${o.cfg.main} 車）`) + text(292, 394, `小路（運 ${o.cfg.path} 車）`) + text(72, 13, `${o.nameT}大道`) + text(292, 13, `${o.nameT}小路`);
  // 下方（自己）的部署
  if (b) {
    s += frontRow(b.front, cb, 232);
    s += text(180, 247, `${un(b.front.inf, b.front.cav) || '無人'}｜${b.front.stance === 'attack' ? '出擊 ▲' : '守壘'}`, { size: 10, bold: true, fill: cb, halo: false });
    const cv = AT.b[b.route].convoy, e = b.escort;
    s += (o.play ? '' : cart(cv[0] - (e.inf + e.cav ? 14 : 0), cv[1])) + squad(cv[0] + 12, cv[1], e.inf, e.cav, cb) + pill(cv[0], cv[1] + 22, e.inf + e.cav ? `護糧 ${un(e.inf, e.cav)}` : '沒人護糧', e.inf + e.cav ? cb : '#7b6a45');
    if (hot) { const ov = AT.b[b.route === 'main' ? 'path' : 'main'].convoy; s += ring(ov[0], ov[1], '改走'); }
    for (const r of ['main', 'path']) {
      const a = AT.t[r].ambush, ni = r === 'main' ? b.raid.main.inf : 0, nc = r === 'main' ? b.raid.main.cav : b.raid.path.cav;
      if (ni + nc) s += squad(a[0], a[1], ni, nc, cb) + pill(a[0], a[1] + 21, `埋伏 ${un(ni, nc)}`, cb);
      else if (hot) s += ring(a[0], a[1] - 4, '埋伏？');
    }
  }
  // 上方（對方）的部署：只有老師看得到
  if (t) {
    s += frontRow(t.front, ct, 104);
    s += text(180, 119, `${un(t.front.inf, t.front.cav) || '無人'}｜${t.front.stance === 'attack' ? '出擊 ▼' : '守壘'}`, { size: 10, bold: true, fill: ct, halo: false });
    const cv = AT.t[t.route].convoy, e = t.escort;
    s += (o.play ? '' : cart(cv[0] - (e.inf + e.cav ? 14 : 0), cv[1])) + squad(cv[0] + 12, cv[1], e.inf, e.cav, ct) + pill(cv[0], cv[1] - 16, e.inf + e.cav ? `護糧 ${un(e.inf, e.cav)}` : '沒人護糧', e.inf + e.cav ? ct : '#7b6a45');
    for (const r of ['main', 'path']) {
      const a = AT.b[r].ambush, ni = r === 'main' ? t.raid.main.inf : 0, nc = r === 'main' ? t.raid.main.cav : t.raid.path.cav;
      if (ni + nc) s += squad(a[0], a[1], ni, nc, ct) + pill(a[0], a[1] - 17, `埋伏 ${un(ni, nc)}`, ct);
    }
  } else if (o.tNote) {
    if (!o.noQ) s += text(180, 132, '？', { size: 20, bold: true, fill: ct, halo: false });
    s += o.tNote.split('\n').map((ln, i) => text(180, (o.noQ ? 134 : 148) + i * 12, ln, { size: o.noQ ? 10.5 : 9, fill: '#3d3418', halo: false, bold: !!o.noQ })).join('');
  }
  if (!b && o.bNote) s += o.bNote.split('\n').map((ln, i) => text(180, 262 + i * 12, ln, { size: 10.5, fill: '#3d3418', halo: false, bold: true })).join('');
  // 點選區
  if (hot) s += `<rect class="hot" data-spot="front" x="112" y="224" width="136" height="80"/><rect class="hot" data-spot="scout" x="112" y="96" width="136" height="80"/>
    <rect class="hot" data-spot="supply" data-route="main" x="10" y="270" width="100" height="100"/><rect class="hot" data-spot="supply" data-route="path" x="258" y="270" width="100" height="100"/>
    <rect class="hot" data-spot="raid" x="10" y="30" width="100" height="100"/><rect class="hot" data-spot="raid" x="258" y="30" width="100" height="100"/>`;
  return s + '<g id="fx"></g></svg>';
}
function frontRow(f, c, y0) {
  let h = ''; const ni = Math.min(f.inf, 7), nc = Math.min(f.cav, 3);
  for (let i = 0; i < ni; i++) h += inf(180 - (ni - 1) * 6.5 + i * 13, y0 + 34, c);
  for (let i = 0; i < nc; i++) h += cav(180 - (nc - 1) * 11 + i * 22 - 2, y0 + 52, c);
  return h;
}

// ====================== 把一旬的經過在地圖上演出來 ======================
const sleep = ms => new Promise(r => setTimeout(r, ms));
function tween(ms, fn, ctl) {
  return new Promise(res => { const t0 = performance.now(); const tick = now => { if (ctl.stop) return res(); const k = Math.min(1, (now - t0) / ms); fn(k); k < 1 ? requestAnimationFrame(tick) : res(); }; requestAnimationFrame(tick); });
}
// steps：戰報的每一行 { t, m }；cap(t, i, n)：顯示字幕；ctl：{ stop, skipWait() }
export async function playTurn(svg, steps, cap, ctl) {
  const fx = svg.querySelector('#fx'), bottom = svg.dataset.bottom, drawn = (svg.dataset.drawn || '').split(',');
  const ghost = (by, a, route) => (drawn.includes(by) ? '' : squad(a[0], a[1], route === 'main' ? 2 : 0, route === 'main' ? 1 : 2, C[by]));
  const pos = side => (side === bottom ? 'b' : 't');
  const other = s => (s === 'red' ? 'blue' : 'red');
  const add = html => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; fx.appendChild(g); return g; };
  const burst = (x, y, t, fill) => add(`<g class="burst"><circle cx="${x}" cy="${y}" r="24" fill="${fill}" opacity=".25"/>${pill(x, y + 4, t, fill)}</g>`);
  async function runCart(p, route, from, to, ms) {
    const path = svg.querySelector(`#road-${p}-${route}`), L = path.getTotalLength(), g = add(cart(0, 0));
    await tween(ms, k => { const q = path.getPointAtLength(L * (from + (to - from) * k)); g.setAttribute('transform', `translate(${q.x.toFixed(1)},${q.y.toFixed(1)})`); }, ctl);
    return g;
  }
  async function charge(fromP, win) {
    const y0 = fromP === 'b' ? 228 : 172, y1 = fromP === 'b' ? 176 : 224, c = C[fromP === 'b' ? bottom : other(bottom)];
    const g = add([-30, 0, 30].map(dx => `<path d="M${180 + dx - 9} 8 L${180 + dx} -8 L${180 + dx + 9} 8 L${180 + dx} 3 Z" fill="${c}" stroke="#fff" stroke-width="1" transform="${fromP === 'b' ? '' : 'rotate(180 ' + (180 + dx) + ' 0)'}"/>`).join(''));
    await tween(700, k => g.setAttribute('transform', `translate(0,${(y0 + (y1 - y0) * k).toFixed(1)})`), ctl);
    return g;
  }
  for (let i = 0; i < steps.length && !ctl.stop; i++) {
    const { t, m } = steps[i]; fx.innerHTML = ''; cap(t, i, steps.length);
    const wait = 1500 + Math.min(2600, t.length * 38);
    if (m && m.k === 'raid') {
      const vp = pos(other(m.by)), a = AT[vp][m.route].ambush;
      add(ghost(m.by, a, m.route));
      const g = await runCart(vp, m.route, 0, 0.5, 800);
      burst(a[0], a[1] - (pos(m.by) === 't' ? 40 : 26), m.out === 'cut' ? '截斷！' : m.out === 'harass' ? '襲擾！' : '伏兵被擊退', m.out === 'cut' ? '#a01414' : m.out === 'harass' ? '#b4540a' : '#1d7a46');
      if (m.out === 'cut') g.setAttribute('opacity', '.25'); else { g.remove(); await runCart(vp, m.route, 0.5, 1, 700); }
    } else if (m && m.k === 'miss') {
      const vp = pos(other(m.by)), a = AT[vp][m.route].ambush, o2 = m.route === 'main' ? 'path' : 'main';
      add(ghost(m.by, a, m.route)); burst(a[0], a[1] - (pos(m.by) === 't' ? 40 : 26), '撲空', '#52606d');
      await runCart(vp, o2, 0, 1, 1200);
    } else if (m && m.k === 'grain') {
      const p = pos(m.side), cp = AT[p].camp;
      if (m.hit === 'none') { await runCart(p, m.route, 0, 1, 1200); burst(cp[0], cp[1] + (p === 'b' ? 50 : -44), `糧到 ＋${m.n} 車`, '#1d7a46'); }
      else burst(cp[0], cp[1] + (p === 'b' ? 50 : -44), m.n ? `只到 ${m.n} 車` : '這一旬沒有糧', '#a01414');
    } else if (m && m.k === 'assault') {
      const p = pos(m.by), dp = p === 'b' ? 't' : 'b'; await charge(p, m.win);
      burst(AT[dp].camp[0], AT[dp].camp[1] + (dp === 'b' ? -46 : 52), m.win ? '壁壘被攻破！' : '攻不下來', m.win ? '#a01414' : '#1d7a46');
    } else if (m && m.k === 'field') {
      await Promise.all([charge('b'), charge('t')]); burst(180, 200, m.win ? `${m.win === 'red' ? '紅軍' : '藍軍'}擊潰對手` : '野戰不分勝負', '#52606d');
    } else if (m && (m.k === 'hunger' || m.k === 'fed' || m.k === 'wall')) {
      const p = pos(m.side), cp = AT[p].camp;
      burst(cp[0], cp[1] + (p === 'b' ? 50 : -44), m.k === 'hunger' ? `挨餓第 ${m.level} 級` : m.k === 'fed' ? '吃飽了' : '退守內壘', m.k === 'fed' ? '#1d7a46' : '#a01414');
    }
    await ctl.wait(wait);
  }
  fx.innerHTML = '';
}
