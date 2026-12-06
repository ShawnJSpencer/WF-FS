/* WF-FS · Secret reveals
   Armory (hold one finger on the opening animation).
   Everything is drawn in code on stacked canvases inside the opening screen:
     window.SFFS_REVEAL.play('armory', hostElement, { launch })
   launch = this device already uses that style, so play a shorter version of the scene
   instead of transforming the flowers. Resolves when the scene is finished. */
(function () {
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const TAU = Math.PI * 2, rad = d => d * Math.PI / 180;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    in3: t => t * t * t, in4: t => t * t * t * t, out3: t => 1 - (1 - t) ** 3,
    io: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
    back: t => { const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
    smooth: t => t * t * (3 - 2 * t)
  };
  // random numbers that are the same every time (the scene looks designed, not noisy)
  const rng = seed => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;

  // res < 1 draws the layer at lower resolution, which the browser smooths when it scales it up: a soft
  // focus without a CSS blur (on iPad, Safari draws faint seams between the tiles of a blurred canvas)
  function layer(host, z, css = '', res = 1) {
    const W = host.clientWidth, H = host.clientHeight, c = document.createElement('canvas');
    c.style.cssText = `position:absolute;inset:0;width:100%;height:100%;z-index:${z};pointer-events:none;${css}`;
    const d = DPR * res; c.width = Math.round(W * d); c.height = Math.round(H * d);
    const x = c.getContext('2d'); x.scale(d, d);
    host.append(c); return { c, x, W, H };
  }
  function off(w, h) {
    const c = document.createElement('canvas'); c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR);
    const x = c.getContext('2d'); x.scale(DPR, DPR); return { c, x, w, h };
  }
  function run(host, draw) {
    return new Promise(res => {
      const t0 = performance.now();
      const step = now => {
        const t = (now - t0) / 1000;
        if (host.__skip || draw(t) === false) return res();
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  function wordsEl(host, z, html, css) {
    const d = document.createElement('div');
    d.style.cssText = `position:absolute;left:0;right:0;z-index:${z};text-align:center;pointer-events:none;opacity:0;${css}`;
    d.innerHTML = html; host.append(d); return d;
  }
  // take over what's already on screen: freeze its CSS animations at their current look so our fades win
  function oldLayers(host) {
    const els = [...host.children];
    els.forEach(e => { const cs = getComputedStyle(e); const o = cs.opacity, tf = cs.transform; e.style.animation = 'none'; e.style.opacity = o; if (tf && tf !== 'none') e.style.transform = tf; });
    void host.offsetWidth;   // let the browser take the frozen values before transitions start
    return els;
  }
  const hideOld = old => old.forEach(e => { e.style.transition = 'opacity .25s'; e.style.opacity = '0'; });

  /* ═════════════════════════ ARMORY ═════════════════════════ */
  function drawMetal(x, W, H) {
    const r = rng(7);
    const g = x.createLinearGradient(0, 0, W * .35, H);
    g.addColorStop(0, '#3b3e43'); g.addColorStop(.45, '#26292d'); g.addColorStop(1, '#131416');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // brushed steel
    for (let i = 0; i < H * 2.4; i++) {
      const y = r() * H, len = W * (.2 + r() * .9), x0 = r() * W - len * .3, light = r() < .5;
      x.strokeStyle = light ? `rgba(255,255,255,${.01 + r() * .035})` : `rgba(0,0,0,${.03 + r() * .07})`;
      x.lineWidth = r() < .9 ? .6 : 1.4; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + len, y + (r() - .5) * 2); x.stroke();
    }
    // a cold sheen across the plate
    const s = x.createLinearGradient(0, 0, W, H);
    s.addColorStop(.2, 'rgba(255,255,255,0)'); s.addColorStop(.4, 'rgba(210,225,240,.07)'); s.addColorStop(.52, 'rgba(255,255,255,0)');
    x.fillStyle = s; x.fillRect(0, 0, W, H);
    // panel seams and rivets
    for (const yy of [H * .18, H * .82]) {
      x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, yy + 1.5); x.lineTo(W, yy + 1.5); x.stroke();
      for (let xx = 18; xx < W; xx += 46) {
        const rg = x.createRadialGradient(xx - 1.2, yy - 8.2, .3, xx, yy - 7, 3.6);
        rg.addColorStop(0, '#8d9298'); rg.addColorStop(.6, '#3d4146'); rg.addColorStop(1, '#16171a');
        x.fillStyle = rg; x.beginPath(); x.arc(xx, yy - 7, 3.3, 0, TAU); x.fill();
      }
    }
    // scratches
    for (let i = 0; i < 70; i++) {
      const x0 = r() * W, y0 = r() * H, a = r() * TAU, l = 6 + r() * 40;
      x.strokeStyle = `rgba(255,255,255,${.03 + r() * .06})`; x.lineWidth = .6;
      x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0 + Math.cos(a) * l * .5 + (r() - .5) * 4, y0 + Math.sin(a) * l * .5, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); x.stroke();
    }
    // grit
    for (let i = 0; i < W * H / 160; i++) { x.fillStyle = `rgba(${r() < .55 ? '0,0,0' : '255,255,255'},${r() * .09})`; x.fillRect(r() * W, r() * H, 1, 1); }
    const v = x.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .15, W / 2, H * .5, Math.hypot(W, H) * .62);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.72)');
    x.fillStyle = v; x.fillRect(0, 0, W, H);
  }

  // Cartridges (real proportions, in mm): .22 LR, 9mm, .45 ACP, 5.56, .308, .50 BMG
  const CAL = [
    { L: 25, C: 15.6, D: 5.7, neck: 5.7, lead: 1, nose: 'round' },
    { L: 29.7, C: 19.2, D: 9.9, neck: 9.9, nose: 'round' },
    { L: 32.4, C: 22.8, D: 12, neck: 12, nose: 'flat' },
    { L: 57.4, C: 44.7, D: 9.6, neck: 6.4, nose: 'spitzer', sh: .78 },
    { L: 71.1, C: 51.2, D: 12, neck: 8.7, nose: 'spitzer', sh: .8 },
    { L: 138, C: 99, D: 20.4, neck: 14, nose: 'spitzer', sh: .78 }
  ];
  // one cartridge, pointing up, base at the bottom of the sprite
  function cartridgeSprite(cal, w, h) {
    const o = off(w + 2, h + 2), x = o.x;
    x.translate(1 + w / 2, 1 + h);
    const sx = w / cal.D, sy = h / cal.L;
    const bands = (stops) => { const g = x.createLinearGradient(-w / 2, 0, w / 2, 0); stops.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
    const brass = bands([[0, '#22170a'], [.16, '#5e4318'], [.34, '#d6b06a'], [.46, '#f2dca0'], [.56, '#9a7330'], [.78, '#47320f'], [1, '#170f05']]);
    const copper = bands([[0, '#1e0a03'], [.2, '#5a2611'], [.38, '#c27b4c'], [.46, '#f0b58a'], [.58, '#8a4320'], [1, '#170702']]);
    const lead = bands([[0, '#1d1d20'], [.3, '#5c5c63'], [.45, '#b8b8c0'], [.6, '#55555c'], [1, '#161618']]);
    const X = v => v * sx, Y = v => -v * sy;
    // case
    const body = cal.D / 2, neck = cal.neck / 2, shY = cal.sh ? cal.C * cal.sh : cal.C;
    x.beginPath();
    x.moveTo(X(-body), Y(0)); x.lineTo(X(-body), Y(1.1)); x.lineTo(X(-body * .84), Y(1.4)); x.lineTo(X(-body * .84), Y(2.3)); x.lineTo(X(-body * .97), Y(2.7));
    x.lineTo(X(-body * .96), Y(shY));
    if (cal.sh) { x.lineTo(X(-neck), Y(shY + (cal.C - shY) * .45)); }
    x.lineTo(X(-neck), Y(cal.C)); x.lineTo(X(neck), Y(cal.C));
    if (cal.sh) x.lineTo(X(neck), Y(shY + (cal.C - shY) * .45));
    x.lineTo(X(body * .96), Y(shY)); x.lineTo(X(body * .97), Y(2.7)); x.lineTo(X(body * .84), Y(2.3)); x.lineTo(X(body * .84), Y(1.4)); x.lineTo(X(body), Y(1.1)); x.lineTo(X(body), Y(0)); x.closePath();
    x.fillStyle = brass; x.fill(); x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = .7; x.stroke();
    // bullet
    const bw = neck * .99, tipY = cal.L, baseY = cal.C - .2;
    x.beginPath(); x.moveTo(X(-bw), Y(baseY));
    if (cal.nose === 'spitzer') { x.lineTo(X(-bw), Y(baseY + (tipY - baseY) * .35)); x.quadraticCurveTo(X(-bw), Y(tipY - (tipY - baseY) * .1), X(0), Y(tipY)); x.quadraticCurveTo(X(bw), Y(tipY - (tipY - baseY) * .1), X(bw), Y(baseY + (tipY - baseY) * .35)); }
    else if (cal.nose === 'flat') { x.lineTo(X(-bw), Y(baseY + (tipY - baseY) * .3)); x.quadraticCurveTo(X(-bw), Y(tipY), X(-bw * .45), Y(tipY)); x.lineTo(X(bw * .45), Y(tipY)); x.quadraticCurveTo(X(bw), Y(tipY), X(bw), Y(baseY + (tipY - baseY) * .3)); }
    else { x.lineTo(X(-bw), Y(baseY + (tipY - baseY) * .25)); x.quadraticCurveTo(X(-bw), Y(tipY + 1), X(0), Y(tipY)); x.quadraticCurveTo(X(bw), Y(tipY + 1), X(bw), Y(baseY + (tipY - baseY) * .25)); }
    x.lineTo(X(bw), Y(baseY)); x.closePath();
    x.fillStyle = cal.lead ? lead : copper; x.fill(); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = .6; x.stroke();
    // a crisp specular streak — shiny, but the whole round stays dark
    x.strokeStyle = 'rgba(255,240,210,.55)'; x.lineWidth = Math.max(.6, w * .07);
    x.beginPath(); x.moveTo(X(-body * .25), Y(3)); x.lineTo(X(-body * .25), Y(shY * .95)); x.stroke();
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(8,6,4,.34)'; x.fillRect(-w / 2 - 1, -h - 1, w + 2, h + 2);
    return o;
  }
  // the same detailed cartridges as the menu petals, drawn from styles.js
  const CART_KEYS = ['22', '9', '45', '556', '308', '50'];
  function loadCarts() {
    const S = window.SFFS_STYLES;
    if (!S || !S.cartSVG) return Promise.resolve([]);
    return Promise.all(CART_KEYS.map(k => new Promise(res => {
      const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null);
      im.src = 'data:image/svg+xml,' + encodeURIComponent(S.cartSVG(k));
    })));
  }
  function cartridgeImgSprite(im, key, w, h) {
    const c = window.SFFS_STYLES.CARTS[key], m = c.D * .55, s = h / c.L, iw = 2 * m * s;
    const o = off(Math.max(w, iw) + 2, h + 2), x = o.x;
    x.drawImage(im, 1 + Math.max(w, iw) / 2 - m * s, 1 + h - (c.L + .6) * s, iw, (c.L + 1.2) * s);
    // a touch darker, so the lightning has something to reveal
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(8,6,4,.14)'; x.fillRect(0, 0, o.w, o.h);
    return o;
  }
  function hubSprite(r) {
    const o = off(r * 2 + 4, r * 2 + 4), x = o.x; x.translate(r + 2, r + 2);
    let g = x.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r);
    g.addColorStop(0, '#e0bd74'); g.addColorStop(.5, '#8d6a2e'); g.addColorStop(1, '#2a1d08');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.strokeStyle = '#120c04'; x.lineWidth = 1.4; x.stroke();
    x.strokeStyle = 'rgba(18,12,4,.6)'; x.lineWidth = 1.2; x.beginPath(); x.arc(0, 0, r * .86, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(255,230,170,.22)'; x.beginPath(); x.arc(0, 0, r * .82, 0, TAU); x.stroke();
    x.fillStyle = 'rgba(18,12,4,.72)'; x.font = `700 ${r * .26}px "Barlow Condensed","Arial Narrow",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('W F', 0, -r * .55); x.fillText('F S', 0, r * .58); x.fillText('★', -r * .56, 0); x.fillText('★', r * .56, 0);
    g = x.createRadialGradient(-r * .1, -r * .12, r * .02, 0, 0, r * .3);
    g.addColorStop(0, '#e9b48c'); g.addColorStop(.6, '#9a5e36'); g.addColorStop(1, '#3d1f0c');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, r * .3, 0, TAU); x.fill(); x.strokeStyle = '#120c04'; x.lineWidth = 1.3; x.stroke();
    x.strokeStyle = 'rgba(18,12,4,.45)'; x.beginPath(); x.arc(0, 0, r * .21, 0, TAU); x.stroke();
    x.fillStyle = 'rgba(18,12,4,.6)'; x.beginPath(); x.arc(r * .03, -r * .03, r * .075, 0, TAU); x.fill();
    return o;
  }

  async function armory(host, { launch }) {
    const carts = await loadCarts();
    const W = host.clientWidth, H = host.clientHeight, r = rng(42);
    const T = launch
      ? { metal: [0, .25], rust: .05, rustV: 2.1, hub: .65, ring0: .8, ringGap: .24, f1: 2.95, f2: 3.75, words: 4.25, end: 5.4 }
      : { metal: [.35, 2.0], rust: 1.05, rustV: 1, hub: 3.0, ring0: 3.25, ringGap: .34, f1: 6.0, f2: 6.95, words: 7.55, end: 8.9 };
    const old = oldLayers(host);
    const M = layer(host, 20, 'opacity:0'); drawMetal(M.x, W, H);
    const R = layer(host, 21);
    const S = layer(host, 22, 'opacity:0', .28);   // low resolution = a soft shadow edge
    const L = layer(host, 23);
    const F = layer(host, 24, 'opacity:0;mix-blend-mode:screen');
    const words = wordsEl(host, 25, `<div style="font:400 clamp(34px,10vw,64px)/1 'Black Ops One',Impact,sans-serif;letter-spacing:.04em;color:#d8cdbb;
        text-shadow:0 3px 0 #000,0 0 18px rgba(150,55,25,.45)">WOLZ FAMILY</div>
      <div style="margin-top:12px;font:700 clamp(14px,3.8vw,22px)/1 'Barlow Condensed','Arial Narrow',sans-serif;letter-spacing:.5em;color:#b9ab95;text-shadow:0 2px 0 #000">FOOD STORAGE</div>`,
      `bottom:calc(8vh + env(safe-area-inset-bottom));`);

    // the flowers go grey and cold, the tulips wilt
    if (!launch) {
      old.forEach(e => { e.style.transition = 'filter 1.5s ease-in, opacity 1.7s ease-in, transform 1.8s ease-in'; e.style.filter = 'grayscale(1) brightness(.42) contrast(1.35)'; });
      const t = host.querySelector('.tulips, .art');
      if (t) { t.style.transformOrigin = '50% 92%'; t.style.transform = 'translate(-50%,-50%) rotate(16deg) scale(.82)'; t.style.opacity = '0'; }
      const w = host.querySelector('.words'); if (w) { w.style.transition = 'opacity .6s'; w.style.opacity = '0'; }
    } else hideOld(old);

    /* rust: spots that start small, eat outward, seed new spots and bleed streaks downward */
    const spots = [];
    const RUST = [[34, 13, 7], [86, 32, 13], [128, 54, 20], [166, 84, 32]];
    const spawn = (t, x, y, R, v) => spots.push({ x, y, r: 0, R, v, born: t, kids: 0, fr: 0,
      edge: Array.from({ length: 5 }, (_, i) => [(.32 / (i + 1)) * (.5 + r()), 2 + i * 2 + Math.floor(r() * 3), r() * TAU]),
      drip: r() < .4 ? { len: 0, max: 40 + r() * 170, w: 1.4 + r() * 2.8, ox: (r() - .5) * R * .5 } : null });
    const seedRust = (t, n) => {
      for (let i = 0; i < n; i++) {
        const edge = r();
        const x = edge < .3 ? r() * W * .22 : edge < .6 ? W - r() * W * .22 : r() * W;
        const y = edge < .6 ? r() * H : (r() < .5 ? r() * H * .2 : H - r() * H * .22);
        spawn(t, x, y, (24 + r() * 80) * Math.max(.8, Math.min(W, H) / 420), (16 + r() * 20) * T.rustV);
      }
    };
    let seeded = 0;
    function growRust(t, dt) {
      if (seeded === 0 && t > T.rust) { seedRust(t, launch ? 9 : 6); seeded = 1; }
      if (seeded === 1 && t > T.rust + (launch ? .4 : .7)) { seedRust(t, 4); seeded = 2; }
      if (seeded === 2 && t > T.rust + (launch ? .9 : 1.6)) { seedRust(t, 3); seeded = 3; }
      const x = R.x;
      for (let i = 0; i < spots.length; i++) {
        const s = spots[i];
        const k = 1 - s.r / s.R;
        if (k > 0) {
          s.r += s.v * dt * (.3 + k); s.fr++;
          const edgeAt = a => 1 + s.edge.reduce((acc, [amp, f, ph]) => acc + amp * Math.sin(f * a + ph), 0);   // jagged outline
          // a faint stain spreads ahead of the rust
          if (s.fr % 5 === 0) { const g = x.createRadialGradient(s.x, s.y, s.r * .6, s.x, s.y, s.r * 1.45); g.addColorStop(0, 'rgba(40,16,6,.05)'); g.addColorStop(1, 'rgba(40,16,6,0)'); x.fillStyle = g; x.beginPath(); x.arc(s.x, s.y, s.r * 1.45, 0, TAU); x.fill(); }
          for (let j = 0; j < 18; j++) {
            const a = r() * TAU, lim = s.r * edgeAt(a), d = lim * Math.pow(r(), .7), q = d / Math.max(1, lim);
            const c = q < .4 ? 0 : q < .7 ? 1 : q < .9 ? 2 : 3, al = [.26, .2, .17, .2][c];
            const px = s.x + Math.cos(a) * d, py = s.y + Math.sin(a) * d * .88, sz = .6 + r() * (1.6 + s.r * .035);
            x.fillStyle = `rgba(${RUST[c][0]},${RUST[c][1]},${RUST[c][2]},${al})`;
            x.save(); x.translate(px, py); x.rotate(r() * TAU); x.fillRect(-sz / 2, -sz * .35, sz, sz * (.4 + r() * .6)); x.restore();   // flaky grains
          }
          if (r() < .35) { const a = r() * TAU, d = s.r * edgeAt(a) * .45 * r(); x.fillStyle = 'rgba(30,12,6,.16)'; x.beginPath(); x.ellipse(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, s.r * .1, s.r * .06, r() * 3, 0, TAU); x.fill(); }
          if (r() < .7) { x.fillStyle = 'rgba(12,5,3,.7)'; x.beginPath(); x.arc(s.x + (r() - .5) * s.r * 1.1, s.y + (r() - .5) * s.r * .9, .4 + r() * 1.4, 0, TAU); x.fill(); }   // pits
          if (r() < .6) { const a = r() * TAU, lim = s.r * edgeAt(a); x.fillStyle = `rgba(${r() < .5 ? '196,110,46' : '168,82,30'},.45)`; x.fillRect(s.x + Math.cos(a) * lim * .92, s.y + Math.sin(a) * lim * .82, 1.3, 1.3); }   // bright flecks at the edge
        }
        if (s.r > s.R * .42 && s.kids < 3 && r() < dt * 2.4 && spots.length < 80) {
          s.kids++; const a = r() * TAU, d = s.r * (.75 + r() * .6);
          spawn(t, s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, s.R * (.4 + r() * .45), s.v * .92);
        }
        const dr = s.drip;
        if (dr && s.r > s.R * .3 && dr.len < dr.max) {
          const k2 = dr.len / dr.max, step = (26 * (1 - k2) + 5) * dt * T.rustV;
          const xa = s.x + dr.ox + Math.sin((s.y + dr.len) / 11) * 1.2;
          x.strokeStyle = `rgba(66,22,9,${.3 * (1 - k2) + .08})`; x.lineWidth = dr.w * (1 - k2 * .6); x.lineCap = 'round';
          x.beginPath(); x.moveTo(xa, s.y + dr.len); dr.len += step; x.lineTo(s.x + dr.ox + Math.sin((s.y + dr.len) / 11) * 1.2, s.y + dr.len); x.stroke();
        }
      }
    }

    /* the bullet throne: rings of rounds fanned like a throne of swords, smallest inside */
    const cx = W / 2, cy = H * .47, maxR = Math.min(W * .46, H * .36);
    const r0 = maxR * .14, gap = 3.5;
    const nat = CAL.map(c => { const L = 14 + c.L * .32; return { L, D: carts.length ? L * c.D / c.L * 1.08 : 3 + c.D * .42 }; });   // true-to-life widths
    const k = (maxR - r0 - gap * 6) / nat.reduce((a, n) => a + n.L, 0);
    const sprites = CAL.map((c, i) => carts[i] ? cartridgeImgSprite(carts[i], CART_KEYS[i], nat[i].D * k, nat[i].L * k) : cartridgeSprite(c, nat[i].D * k, nat[i].L * k));
    const hub = hubSprite(r0 * 1.12);
    const A0 = rad(-203), A1 = rad(23);   // the fan, across the top
    const rounds = [];
    let rb = r0 + gap * .4;
    CAL.forEach((c, i) => {
      const Ld = nat[i].L * k, Dd = nat[i].D * k, rm = rb + Ld / 2;
      const n = Math.max(6, Math.floor((A1 - A0) * rm / (Dd * 1.22)));
      const sp = (A1 - A0) / n;
      for (let j = 0; j < n; j++) {
        if (r() < .06) continue;                                     // a few gaps — haphazard
        let a = A0 + sp * (j + .5) + (i % 2 ? sp * .5 : 0) + (r() - .5) * sp * .4;
        if (a > A1) continue;
        const up = Math.max(0, -Math.sin(a));                       // 1 straight up, 0 at the sides
        const crown = i >= 3 ? up ** 3 * maxR * .1 * (i - 2) / 3 : 0;  // taller toward the top, like a throne back
        rounds.push({ i, a, r: rb + crown + (r() - .5) * Dd * 1.1, tilt: (r() - .5) * .08,
          start: T.ring0 + i * T.ringGap + r() * .2, dur: .42 + r() * .08 });
      }
      rb += Ld + gap;
    });
    // a few heavy rounds below, like the throne's lower spikes
    for (const a of [rad(38), rad(58), rad(122), rad(142)]) rounds.push({ i: 5, a, r: r0 + 2, tilt: 0, start: T.ring0 + 5 * T.ringGap + .1, dur: .45, low: 1 });
    rounds.sort((p, q) => p.i - q.i);
    const lastLock = Math.max(...rounds.map(b => b.start + b.dur));
    let shakeUntil = 0, shakeAmp = 0;
    const ringShook = new Set();

    function drawThrone(t) {
      const x = L.x; x.clearRect(0, 0, W, H);
      for (const b of rounds) {
        const p = seg(t, b.start, b.start + b.dur); if (p <= 0) continue;
        const sp = sprites[b.i], len = nat[b.i].L * k;
        let rr = b.r * .25 + (b.r - b.r * .25) * E.in4(p);           // slow, then snaps out
        const q = seg(t, b.start + b.dur, b.start + b.dur + .14);
        if (p >= 1) {
          rr = b.r - 2.4 * Math.sin(Math.PI * q) * (1 - q);           // locks with a tiny recoil
          if (!ringShook.has(b.i) && b.i >= 3) { ringShook.add(b.i); shakeUntil = t + .14; shakeAmp = b.i === 5 ? 3.2 : 1.4; }
        }
        x.save(); x.translate(cx + Math.cos(b.a) * rr, cy + Math.sin(b.a) * rr); x.rotate(b.a + Math.PI / 2 + b.tilt);
        x.globalAlpha = clamp(p * 5);
        x.drawImage(sp.c, -sp.w / 2, -sp.h, sp.w, sp.h);
        if (p >= 1 && q < .6) { x.globalAlpha = .7 * (1 - q / .6); x.strokeStyle = '#ffe6b0'; x.lineWidth = Math.max(.8, sp.w * .18); x.beginPath(); x.moveTo(-sp.w * .2, -len * .92); x.lineTo(-sp.w * .2, -len * .55); x.stroke(); }
        x.restore();
      }
      const hp = seg(t, T.hub, T.hub + .45);
      if (hp > 0) { const s = E.back(hp); x.save(); x.translate(cx, cy); x.scale(s, s); x.drawImage(hub.c, -hub.w / 2, -hub.h / 2, hub.w, hub.h); x.restore(); }
    }

    /* lightning off-screen: the room flashes and the throne throws a shadow onto the metal */
    const sil = off(W, H);
    let silReady = false, flashDir = 0;
    function prepShadow(dir) {
      const s = S.x; s.clearRect(0, 0, W, H);
      const ox = dir * Math.max(16, maxR * .13), oy = Math.max(22, maxR * .17);
      s.drawImage(sil.c, ox, oy, W, H);
      const f = F.x; f.clearRect(0, 0, W, H);
      const lx = dir > 0 ? -W * .18 : W * 1.18, ly = -H * .14, rr = Math.hypot(W, H) * 1.25;
      const g = f.createRadialGradient(lx, ly, 0, lx, ly, rr);
      g.addColorStop(0, 'rgba(235,242,255,.95)'); g.addColorStop(.33, 'rgba(185,200,255,.42)'); g.addColorStop(1, 'rgba(110,130,200,0)');
      f.fillStyle = g; f.fillRect(0, 0, W, H);
    }
    const FLICK = [[0, 0], [.03, 1], [.09, .22], [.14, .95], [.22, .4], [.3, .7], [.48, .12], [.75, 0]];
    const flick = u => { if (u <= 0 || u >= .75) return 0; for (let i = 1; i < FLICK.length; i++) if (u <= FLICK[i][0]) return lerp(FLICK[i - 1][1], FLICK[i][1], (u - FLICK[i - 1][0]) / (FLICK[i][0] - FLICK[i - 1][0])); return 0; };

    let last = 0;
    await run(host, t => {
      const dt = Math.min(.05, t - last); last = t; host.__t = t;
      // metal creeps in, with a couple of dying-light flickers
      let ma = E.io(seg(t, T.metal[0], T.metal[1]));
      if (!launch && t > 1.1 && t < 1.9) ma *= 1 - .35 * (Math.sin(t * 47) > .82 ? 1 : 0);
      M.c.style.opacity = ma;
      growRust(t, dt);
      drawThrone(t);
      if (!silReady && (t > lastLock + .05 || t > T.f1 - .15)) {
        const s = sil.x; s.drawImage(L.c, 0, 0, W, H); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#000'; s.fillRect(0, 0, W, H); silReady = true;
      }
      const f1 = flick(t - T.f1), f2 = flick(t - T.f2), fl = Math.max(f1, f2);
      const dir = f1 > 0 ? 1 : f2 > 0 ? -1 : 0;
      if (dir && dir !== flashDir) { prepShadow(dir); flashDir = dir; }
      F.c.style.opacity = fl * .9; S.c.style.opacity = Math.min(1, fl * 1.25) * .92;
      host.style.transform = t < shakeUntil ? `translate(${(Math.random() - .5) * shakeAmp * 2}px,${(Math.random() - .5) * shakeAmp * 2}px)` : '';
      // the words flicker on, like a bulb catching
      const wq = t - T.words;
      words.style.opacity = wq < 0 ? 0 : wq < .08 ? .8 : wq < .16 ? .1 : wq < .26 ? .9 : wq < .32 ? .35 : Math.min(1, .6 + wq);
      return t < T.end;
    });
    host.style.transform = '';
  }

  window.SFFS_REVEAL = {
    play(kind, host, opts = {}) { host.__skip = false; return armory(host, opts); }
  };
})();
