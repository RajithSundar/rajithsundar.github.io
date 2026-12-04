// Whole-Site Real-Time Disintegration & Apple Liquid Glass Cluster Navigator
// Zero spheres or circular discs: actual rendered glyphs, portrait & images erode into
// organic fluid nebula ribbons, then crystallize directly into Apple Liquid Glass section cards.
(() => {
  const toggleBtn = document.querySelector('[data-cluster-toggle]');
  if (!toggleBtn) return;

  const SECTIONS = [
    { id: 'main',       num: '01', title: 'Overview',     meta: 'Hologram & intro',      ax: 0.50, ay: 0.23 },
    { id: 'tetherlm',   num: '02', title: 'TetherLM',     meta: 'Android NPU sidecar',   ax: 0.22, ay: 0.38 },
    { id: 'grantha',    num: '03', title: 'Grantha',      meta: '13,358 Indian books',   ax: 0.78, ay: 0.38 },
    { id: 'swiftrag',   num: '04', title: 'SwiftRAG',     meta: 'Visa policy audits',    ax: 0.20, ay: 0.64 },
    { id: 'vogue',      num: '05', title: 'Vogue Trends', meta: 'Gemini stylist store',  ax: 0.80, ay: 0.64 },
    { id: 'archive',    num: '06', title: 'Archive',      meta: 'Four public systems',   ax: 0.38, ay: 0.81 },
    { id: 'experience', num: '07', title: 'Experience',   meta: '9.06 CGPA & Handshake', ax: 0.62, ay: 0.81 }
  ];

  // Crisp luminous optical dust sprites
  function makeDotSprite(size, core, mid, glow) {
    const c = document.createElement('canvas');
    const s = Math.ceil(size * 3);
    c.width = s;
    c.height = s;
    const g = c.getContext('2d');
    const r = s * 0.5;
    const grad = g.createRadialGradient(r, r, r * 0.1, r, r, r);
    grad.addColorStop(0, core);
    grad.addColorStop(0.42, mid);
    grad.addColorStop(1, glow);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(r, r, r, 0, Math.PI * 2);
    g.fill();
    return c;
  }

  const sprites = [
    makeDotSprite(3.2, 'rgba(170, 152, 126, 0.78)', 'rgba(136, 122, 104, 0.38)', 'rgba(136, 122, 104, 0)'),
    makeDotSprite(3.8, 'rgba(224, 188, 132, 0.90)', 'rgba(204, 168, 114, 0.50)', 'rgba(204, 168, 114, 0)'),
    makeDotSprite(4.2, 'rgba(246, 214, 148, 0.98)', 'rgba(232, 192, 122, 0.60)', 'rgba(232, 192, 122, 0)'),
    makeDotSprite(4.4, 'rgba(250, 252, 255, 0.98)', 'rgba(226, 234, 246, 0.58)', 'rgba(226, 234, 246, 0)'),
    makeDotSprite(4.4, 'rgba(206, 236, 252, 0.98)', 'rgba(176, 218, 236, 0.60)', 'rgba(176, 218, 236, 0)')
  ];

  // Build overlay DOM once
  const overlay = document.createElement('div');
  overlay.className = 'cluster-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Cluster section navigator');
  overlay.hidden = true;

  const canvas = document.createElement('canvas');
  canvas.className = 'cluster-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  overlay.appendChild(canvas);

  const nodesLayer = document.createElement('div');
  nodesLayer.className = 'cluster-nodes';
  overlay.appendChild(nodesLayer);

  const exitBar = document.createElement('div');
  exitBar.className = 'cluster-hud';
  const exitBtn = document.createElement('button');
  exitBtn.type = 'button';
  exitBtn.className = 'btn btn--quiet cluster-exit';
  exitBtn.textContent = 'Close cluster';
  exitBar.appendChild(exitBtn);
  overlay.appendChild(exitBar);

  document.body.appendChild(overlay);
  const ctx = canvas.getContext('2d', { alpha: true });

  // 7 floating solid-clustered dot-matrix section buttons (same look & warp physics as Open GitHub)
  const nodeButtons = SECTIONS.map((sec, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--quiet cluster-node';
    b.dataset.sectionIndex = String(idx);
    b.style.setProperty('--node-i', String(idx));
    b.textContent = sec.title;
    nodesLayer.appendChild(b);
    return b;
  });

  function attachAllClusterButtons() {
    if (typeof window.attachHoloButton === 'function') {
      window.attachHoloButton(exitBtn);
      nodeButtons.forEach((b) => window.attachHoloButton(b));
    }
    if (typeof window.refreshHoloButtons === 'function') {
      window.refreshHoloButtons();
    }
  }

  // 3,000-particle pool for true high-detail disintegration & organic fluid ribbons
  const N = 3000;
  const px = new Float32Array(N);
  const py = new Float32Array(N);
  const pz = new Float32Array(N);
  const vx = new Float32Array(N);
  const vy = new Float32Array(N);
  const tx = new Float32Array(N);
  const ty = new Float32Array(N);
  const delay = new Float32Array(N);
  const tone = new Uint8Array(N);
  const secId = new Uint8Array(N);
  const cardPerimT = new Float32Array(N);
  const strandIdx = new Uint8Array(N);
  const strandPhase = new Float32Array(N);
  const pSize = new Float32Array(N);
  const trailX = new Float32Array(N);
  const trailY = new Float32Array(N);

  // 3D Horizon Wave coordinates for Magnetic Gravity Fold (sleek horizontal topographic wave plane)
  const waveU = new Float32Array(N); // -1..1 across horizon width
  const waveV = new Float32Array(N); // -1..1 depth across wave ribbon
  for (let i = 0; i < N; i++) {
    secId[i] = i % SECTIONS.length;
    cardPerimT[i] = ((i / SECTIONS.length) | 0) / Math.ceil(N / SECTIONS.length);
    const cols = 100;
    const col = i % cols;
    const row = (i / cols) | 0;
    const rows = Math.ceil(N / cols);
    waveU[i] = (col / (cols - 1)) * 2 - 1;
    waveV[i] = (row / Math.max(1, rows - 1)) * 2 - 1;
    strandIdx[i] = row % 5;
    strandPhase[i] = (i / N) * Math.PI * 2;
    pSize[i] = 2.0 + (i % 4) * 0.36;
  }

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = 1;
  let phase = 'idle'; // idle | disintegrate | gather | cards | travel | reassemble
  let phaseTime = 0;
  let clock = 0;
  let lastTs = 0;
  let rafId = 0;
  let hoveredSec = -1;
  let selectedSec = -1;
  let activeSec = 0;

  const pointer = { x: -9999, y: -9999, inside: false, normX: 0, normY: 0 };
  let smoothCamX = 0;
  let smoothCamY = 0;

  function setToggleLabel(text, pressed) {
    for (const node of toggleBtn.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim()) {
        node.nodeValue = text;
        break;
      }
    }
    toggleBtn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
  }

  function resizeCanvas() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    positionNodes();
  }

  function getAnchor(idx, parallaxX = 0, parallaxY = 0) {
    const s = SECTIONS[idx];
    const depth = 0.55 + (idx % 3) * 0.22;
    // Gentle asynchronous zero-gravity float for each floating section button
    const floatX = phase === 'cards' ? Math.sin(clock * 0.65 + idx * 1.35) * 6 : 0;
    const floatY = phase === 'cards' ? Math.cos(clock * 0.85 + idx * 1.75) * 9 : 0;
    if (vw < 760) {
      const mobileCoords = [
        [0.50, 0.16],
        [0.27, 0.33],
        [0.73, 0.33],
        [0.27, 0.53],
        [0.73, 0.53],
        [0.27, 0.73],
        [0.73, 0.73]
      ];
      return {
        x: mobileCoords[idx][0] * vw + parallaxX * depth + floatX * 0.6,
        y: mobileCoords[idx][1] * vh + parallaxY * depth + floatY * 0.7
      };
    }
    return {
      x: s.ax * vw + parallaxX * depth + floatX,
      y: s.ay * vh + parallaxY * depth + floatY
    };
  }

  // Cache each glass card's exact rendered half-width & half-height so particles hug its curved 20px bevel
  const cardHalfW = new Float32Array(SECTIONS.length).fill(102);
  const cardHalfH = new Float32Array(SECTIONS.length).fill(48);

  function measureCardSizes() {
    nodeButtons.forEach((btn, idx) => {
      const w = btn.offsetWidth;
      const h = btn.offsetHeight;
      if (w > 20 && h > 20) {
        cardHalfW[idx] = w * 0.5;
        cardHalfH[idx] = h * 0.5;
      }
    });
  }

  function positionNodes() {
    measureCardSizes();
    nodeButtons.forEach((btn, idx) => {
      const a = getAnchor(idx, smoothCamX, smoothCamY);
      btn.style.left = `${a.x.toFixed(1)}px`;
      btn.style.top = `${a.y.toFixed(1)}px`;
    });
  }

  // Exact point along each glass card's rounded-rectangle perimeter (matching border-radius: 20px / 14px)
  function getCardRimPoint(idx, t, parallaxX, parallaxY, spread) {
    const a = getAnchor(idx, parallaxX, parallaxY);
    const hw = cardHalfW[idx] * spread;
    const hh = cardHalfH[idx] * spread;
    const r = Math.min(vw < 760 ? 14 : 20, hw - 1, hh - 1);
    const sw = Math.max(0, (hw - r) * 2);
    const sh = Math.max(0, (hh - r) * 2);
    const arc = Math.PI * 0.5 * r;
    const perim = sw * 2 + sh * 2 + arc * 4;
    let d = (((t % 1) + 1) % 1) * perim;
    let rx, ry;

    if (d < sw) {
      rx = -(hw - r) + d;
      ry = -hh;
    } else if ((d -= sw) < arc) {
      const ang = -Math.PI * 0.5 + (d / arc) * (Math.PI * 0.5);
      rx = (hw - r) + Math.cos(ang) * r;
      ry = -(hh - r) + Math.sin(ang) * r;
    } else if ((d -= arc) < sh) {
      rx = hw;
      ry = -(hh - r) + d;
    } else if ((d -= sh) < arc) {
      const ang = (d / arc) * (Math.PI * 0.5);
      rx = (hw - r) + Math.cos(ang) * r;
      ry = (hh - r) + Math.sin(ang) * r;
    } else if ((d -= arc) < sw) {
      rx = (hw - r) - d;
      ry = hh;
    } else if ((d -= sw) < arc) {
      const ang = Math.PI * 0.5 + (d / arc) * (Math.PI * 0.5);
      rx = -(hw - r) + Math.cos(ang) * r;
      ry = (hh - r) + Math.sin(ang) * r;
    } else if ((d -= arc) < sh) {
      rx = -hw;
      ry = (hh - r) - d;
    } else {
      d -= sh;
      const ang = Math.PI + (d / arc) * (Math.PI * 0.5);
      rx = -(hw - r) + Math.cos(ang) * r;
      ry = -(hh - r) + Math.sin(ang) * r;
    }
    return { x: a.x + rx, y: a.y + ry };
  }

  // Sleek 3D tilted horizon wave plane across viewport center (Magnetic Gravity Fold)
  function getHorizonWavePoint(i, cx, cy, minDim, spanScale = 1) {
    const u = waveU[i];
    const v = waveV[i];
    const halfW = Math.min(vw * 0.42, 620) * spanScale;
    const depth = minDim * 0.14 * spanScale;
    // Perspective tilt so front edge is wider and brighter, back edge recedes smoothly
    const z = v * 0.85;
    const persp = 1 + z * 0.24;
    const ripple =
      Math.sin(u * 3.4 - clock * 4.2 + v * 1.4) * (minDim * 0.048) +
      Math.cos(u * 6.2 + clock * 2.8 - v * 2.1) * (minDim * 0.018);
    const x = cx + u * halfW * persp;
    const y = cy + (v * depth * 0.42) + ripple * persp;
    return { x, y, z };
  }

  function detectActiveSection() {
    const mid = vh * 0.45;
    let best = 0;
    let bestDist = Infinity;
    SECTIONS.forEach((sec, idx) => {
      const el = document.getElementById(sec.id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const center = (r.top + r.bottom) * 0.5;
      const dist = Math.abs(center - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = idx;
      }
    });
    return best;
  }

  // Sample ACTUAL rendered pixels of visible headings, portrait, buttons, copy, and product images
  function sampleRealPageParticles() {
    const pts = [];

    // 1. Live 3D holographic portrait exact points
    const holo = document.getElementById('holo-canvas');
    const rawCloud = window.PORTRAIT_CLOUD;
    if (holo && rawCloud) {
      const r = holo.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh && r.width > 40) {
        const scale = Math.min(r.width, r.height) * 0.495;
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.51;
        const total = (rawCloud.length / 6) | 0;
        const stride = Math.max(1, Math.floor(total / 1050));
        for (let i = 0; i < total; i += stride) {
          const b = i * 6;
          const x = cx + (rawCloud[b] / 1000) * scale;
          const y = cy + (rawCloud[b + 1] / 1000) * scale;
          if (y < -10 || y > vh + 10) continue;
          const lum = rawCloud[b + 3] / 255;
          const t = lum > 0.72 ? 3 : lum > 0.48 ? 2 : lum > 0.28 ? 1 : 0;
          pts.push([x, y, t]);
        }
      }
    }

    // 2. Actual rendered glyph pixels from visible holographic text canvases (exact letterforms!)
    document.querySelectorAll('.holo-text-canvas').forEach((hc) => {
      const r = hc.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh || r.width < 10 || hc.width < 4 || hc.height < 4) return;
      try {
        const g = hc.getContext('2d', { willReadFrequently: true });
        const d = g.getImageData(0, 0, hc.width, hc.height).data;
        const step = Math.max(4, Math.round(Math.min(hc.width, hc.height) / 34));
        const sx = r.width / hc.width;
        const sy = r.height / hc.height;
        for (let y = 0; y < hc.height; y += step) {
          for (let x = 0; x < hc.width; x += step) {
            const idx = (y * hc.width + x) * 4;
            if (d[idx + 3] > 90) {
              const pxScreen = r.left + x * sx;
              const pyScreen = r.top + y * sy;
              if (pyScreen >= -5 && pyScreen <= vh + 5) {
                const isGold = d[idx] > d[idx + 2] + 20;
                pts.push([pxScreen, pyScreen, isGold ? 2 : 3]);
              }
            }
          }
        }
      } catch (_) {}
    });

    // 3. Actual rendered pixels from visible product screenshots (.product-frame img)
    document.querySelectorAll('.product-frame img').forEach((img) => {
      const r = img.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh || r.width < 40 || !img.complete || !img.naturalWidth) return;
      const gw = 54;
      const gh = 34;
      try {
        const off = document.createElement('canvas');
        off.width = gw;
        off.height = gh;
        const og = off.getContext('2d', { willReadFrequently: true });
        og.drawImage(img, 0, 0, gw, gh);
        const data = og.getImageData(0, 0, gw, gh).data;
        for (let y = 0; y < gh; y++) {
          for (let x = 0; x < gw; x++) {
            const idx = (y * gw + x) * 4;
            const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
            if (lum < 0.08 && (x + y) % 3 !== 0) continue;
            const sx = r.left + ((x + 0.5) / gw) * r.width;
            const sy = r.top + ((y + 0.5) / gh) * r.height;
            if (sy >= 0 && sy <= vh) {
              const t = lum > 0.75 ? 3 : lum > 0.48 ? 4 : lum > 0.24 ? 2 : 1;
              pts.push([sx, sy, t]);
            }
          }
        }
      } catch (_) {}
    });

    // 4. Visible buttons, body copy, and archive/exp rows
    document.querySelectorAll('.btn, .lead, .work-copy p, .archive-cell p, .exp-note').forEach((el) => {
      if (overlay.contains(el)) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh || r.width < 16 || r.height < 10) return;
      const isBtn = el.classList.contains('btn');
      const stepX = isBtn ? 6 : 11;
      const stepY = isBtn ? 6 : 10;
      const top = Math.max(0, r.top);
      const bottom = Math.min(vh, r.bottom);
      const left = Math.max(0, r.left);
      const right = Math.min(vw, r.right);
      for (let y = top + 3; y < bottom - 2; y += stepY) {
        for (let x = left + 3; x < right - 2; x += stepX) {
          pts.push([x, y, isBtn ? 2 : 1]);
        }
      }
    });

    const outX = new Float32Array(N);
    const outY = new Float32Array(N);
    const outT = new Uint8Array(N);

    if (pts.length === 0) {
      for (let i = 0; i < N; i++) {
        outX[i] = (i * 97) % vw;
        outY[i] = (i * 53) % vh;
        outT[i] = (i % 3) + 1;
      }
      return { x: outX, y: outY, t: outT };
    }

    for (let i = 0; i < N; i++) {
      const src = pts[Math.floor((i * pts.length) / N) % pts.length];
      outX[i] = src[0];
      outY[i] = src[1];
      outT[i] = src[2];
    }
    return { x: outX, y: outY, t: outT };
  }

  function openClusterMode() {
    if (phase !== 'idle') return;
    resizeCanvas();
    activeSec = detectActiveSection();
    hoveredSec = -1;
    selectedSec = -1;
    smoothCamX = 0;
    smoothCamY = 0;

    nodeButtons.forEach((b, idx) => {
      b.classList.toggle('is-current', idx === activeSec);
      b.classList.remove('is-hovered', 'is-selected');
    });

    const snap = sampleRealPageParticles();
    for (let i = 0; i < N; i++) {
      px[i] = snap.x[i];
      py[i] = snap.y[i];
      trailX[i] = snap.x[i];
      trailY[i] = snap.y[i];
      pz[i] = 0;
      tone[i] = snap.t[i];
      // Instant crisp magnetic pull impulse toward the horizontal center plane
      vx[i] = (vw * 0.5 - snap.x[i]) * 0.012;
      vy[i] = (vh * 0.5 - snap.y[i]) * 0.045;
      // Tight 0 -> 0.14s shatter wave from outer edges inward into the 3D horizon fold
      const distCenter = Math.abs(snap.y[i] - vh * 0.5) / Math.max(1, vh * 0.5);
      delay[i] = Math.max(0, Math.min(0.14, (1 - distCenter) * 0.10 + (i % 7) * 0.005));
    }

    overlay.hidden = false;
    attachAllClusterButtons();
    measureCardSizes();
    overlay.classList.remove('is-nodes-ready', 'is-backdrop-in');
    requestAnimationFrame(() => overlay.classList.add('is-backdrop-in'));
    document.body.classList.add('is-cluster-open');
    setToggleLabel('Exit', true);

    phase = 'fold';
    phaseTime = 0;
    lastTs = 0;
    startLoop();
  }

  function travelToSection(idx) {
    if (phase !== 'cards' && phase !== 'fold') return;
    selectedSec = idx;
    overlay.classList.remove('is-nodes-ready');
    nodeButtons.forEach((b, i) => b.classList.toggle('is-selected', i === idx));

    // Crisp magnetic fold into a horizontal wave centered on the chosen button
    const anchor = getAnchor(idx, smoothCamX, smoothCamY);
    for (let i = 0; i < N; i++) {
      vx[i] = (anchor.x - px[i]) * 0.08;
      vy[i] = (anchor.y - py[i]) * 0.12;
    }

    phase = 'travel';
    phaseTime = 0;
  }

  function closeClusterMode() {
    if (phase === 'idle' || phase === 'reassemble') return;
    overlay.classList.remove('is-nodes-ready');

    const dest = sampleRealPageParticles();
    for (let i = 0; i < N; i++) {
      tx[i] = dest.x[i];
      ty[i] = dest.y[i];
      tone[i] = dest.t[i];
    }
    phase = 'reassemble';
    phaseTime = 0;
  }

  function finishClose() {
    phase = 'idle';
    overlay.hidden = true;
    overlay.classList.remove('is-nodes-ready', 'is-backdrop-in');
    document.body.classList.remove('is-cluster-open');
    setToggleLabel('Cluster', false);
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function stepFrame(dt) {
    clock += dt;
    phaseTime += dt;

    ctx.clearRect(0, 0, vw, vh);

    const targetCamX = (phase === 'cards' && pointer.inside) ? -pointer.normX * 14 : 0;
    const targetCamY = (phase === 'cards' && pointer.inside) ? -pointer.normY * 10 : 0;
    smoothCamX += (targetCamX - smoothCamX) * 0.045;
    smoothCamY += (targetCamY - smoothCamY) * 0.045;
    if (phase === 'cards') positionNodes();

    const cx = vw * 0.5;
    const cy = vh * 0.50;
    const minDim = Math.min(vw, vh);

    // Snappy Cinematic (~1.1s total): 0.56s Magnetic Gravity Fold -> 0.54s Snap to 7 Floating Buttons
    if (phase === 'fold' && phaseTime >= 0.56) {
      phase = 'cards';
      phaseTime = 0;
      // Snappy elastic launch straight from the 3D horizon wave into each floating button
      for (let i = 0; i < N; i++) {
        const rim = getCardRimPoint(secId[i], cardPerimT[i], smoothCamX, smoothCamY, 1.0);
        vx[i] += (rim.x - px[i]) * 0.065;
        vy[i] += (rim.y - py[i]) * 0.065;
      }
      setTimeout(() => {
        if (phase === 'cards') overlay.classList.add('is-nodes-ready');
      }, 170);
    } else if (phase === 'travel' && phaseTime >= 0.26) {
      const targetEl = document.getElementById(SECTIONS[selectedSec].id);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'instant' });
      }
      const dest = sampleRealPageParticles();
      for (let i = 0; i < N; i++) {
        tx[i] = dest.x[i];
        ty[i] = dest.y[i];
        tone[i] = dest.t[i];
      }
      phase = 'reassemble';
      phaseTime = 0;
    } else if (phase === 'reassemble') {
      if (phaseTime >= 0.28) {
        document.body.classList.remove('is-cluster-open');
        overlay.classList.remove('is-backdrop-in');
      }
      if (phaseTime >= 0.64) {
        finishClose();
        return;
      }
    }

    // Subtle luminous horizon crest hairline during Magnetic Gravity Fold
    if (phase === 'fold') {
      const p = easeInOutCubic(Math.min(1, phaseTime / 0.52));
      const halfW = Math.min(vw * 0.44, 650);
      const grad = ctx.createLinearGradient(cx - halfW, cy, cx + halfW, cy);
      grad.addColorStop(0, 'rgba(176, 218, 236, 0)');
      grad.addColorStop(0.28, `rgba(232, 192, 122, ${(0.22 * p).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(176, 218, 236, ${(0.34 * p).toFixed(3)})`);
      grad.addColorStop(0.72, `rgba(232, 192, 122, ${(0.22 * p).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(176, 218, 236, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let step = -24; step <= 24; step++) {
        const u = step / 24;
        const hx = cx + u * halfW;
        const hy = cy + Math.sin(u * 3.4 - clock * 4.2) * (minDim * 0.048);
        if (step === -24) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.stroke();
    }

    // Ultra-delicate curved filaments between the 7 floating buttons
    if (phase === 'cards') {
      const bloom = easeInOutCubic(Math.min(1, phaseTime / 0.55));
      const edges = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6]];
      for (let eIdx = 0; eIdx < edges.length; eIdx++) {
        const [aIdx, bIdx] = edges[eIdx];
        const a = getAnchor(aIdx, smoothCamX, smoothCamY);
        const b = getAnchor(bIdx, smoothCamX, smoothCamY);
        const mx = (a.x + b.x) * 0.5 + (cx - (a.x + b.x) * 0.5) * 0.16;
        const my = (a.y + b.y) * 0.5 + (cy - (a.y + b.y) * 0.5) * 0.16;
        const hot = hoveredSec === aIdx || hoveredSec === bIdx;

        ctx.strokeStyle = hot
          ? `rgba(176, 218, 236, ${(0.28 * bloom).toFixed(3)})`
          : `rgba(232, 192, 122, ${(0.09 * bloom).toFixed(3)})`;
        ctx.lineWidth = hot ? 1.0 : 0.7;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.stroke();
      }
    }

    const fadeAlpha = phase === 'reassemble'
      ? Math.max(0, 1 - easeInOutCubic(Math.max(0, (phaseTime - 0.24) / 0.40)))
      : phase === 'cards'
        ? Math.max(0.12, 1 - easeInOutCubic(Math.min(1, Math.max(0, (phaseTime - 0.18) / 0.46))) * 0.88)
        : 1;
    ctx.globalAlpha = fadeAlpha;

    const foldProg = phase === 'fold' ? easeInOutCubic(Math.min(1, phaseTime / 0.54)) : 0;
    const reassembleProg = phase === 'reassemble' ? easeInOutCubic(Math.min(1, phaseTime / 0.58)) : 0;
    const repelR = 92;
    const repelRSq = repelR * repelR;

    for (let i = 0; i < N; i++) {
      trailX[i] = px[i];
      trailY[i] = py[i];

      if (phase === 'fold') {
        if (phaseTime >= delay[i]) {
          // Crisp magnetic gravity fold into the 3D horizon wave
          const hw = getHorizonWavePoint(i, cx, cy, minDim, 1.0);
          const stiff = 0.085 + foldProg * 0.11;
          const damp = 0.80;
          vx[i] = (vx[i] + (hw.x - px[i]) * stiff) * damp;
          vy[i] = (vy[i] + (hw.y - py[i]) * stiff) * damp;
          px[i] += vx[i];
          py[i] += vy[i];
          pz[i] += (hw.z - pz[i]) * 0.14;
        }
      } else if (phase === 'cards') {
        // Snappy elastic settle onto the 7 floating buttons
        const s = secId[i];
        const isHov = hoveredSec === s;
        const driftT = cardPerimT[i] + clock * (isHov ? 0.05 : 0.018) * (s % 2 === 0 ? 1 : -1);
        const spread = isHov ? 1.06 : 1.0;
        const rim = getCardRimPoint(s, driftT, smoothCamX, smoothCamY, spread);
        const aura = (i % 7 === 0) ? (Math.sin(clock * 1.4 + i) * 8) : 0;
        let fx = (rim.x + aura - px[i]) * 0.115;
        let fy = (rim.y + aura * 0.6 - py[i]) * 0.115;

        if (pointer.inside) {
          const dx = px[i] - pointer.x;
          const dy = py[i] - pointer.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < repelRSq && dSq > 0.01) {
            const dist = Math.sqrt(dSq);
            const falloff = 1 - dist / repelR;
            const push = falloff * falloff * 2.4;
            const inv = 1 / dist;
            fx += dx * inv * push;
            fy += dy * inv * push;
          }
        }

        vx[i] = (vx[i] + fx) * 0.81;
        vy[i] = (vy[i] + fy) * 0.81;
        px[i] += vx[i];
        py[i] += vy[i];
        pz[i] += (0 - pz[i]) * 0.14;
      } else if (phase === 'travel') {
        // Crisp horizontal wave collapse centered on the chosen floating button
        const anchor = getAnchor(selectedSec >= 0 ? selectedSec : 0, smoothCamX, smoothCamY);
        const hw = getHorizonWavePoint(i, anchor.x, anchor.y, minDim, 0.42);
        vx[i] = (vx[i] + (hw.x - px[i]) * 0.14) * 0.78;
        vy[i] = (vy[i] + (hw.y - py[i]) * 0.14) * 0.78;
        px[i] += vx[i];
        py[i] += vy[i];
      } else {
        // Snappy, silky deceleration straight into the destination section's real layout
        const stiff = 0.12 + reassembleProg * 0.16;
        vx[i] = (vx[i] + (tx[i] - px[i]) * stiff) * 0.77;
        vy[i] = (vy[i] + (ty[i] - py[i]) * stiff) * 0.77;
        px[i] += vx[i];
        py[i] += vy[i];
        pz[i] *= 0.84;
      }

      const speed = Math.abs(vx[i]) + Math.abs(vy[i]);

      // Crisp kinetic streaks on fast-folding particles
      if ((i & 3) === 0 && speed > 3.2) {
        const alpha = Math.min(0.36, (speed - 2.6) * 0.028) * fadeAlpha;
        ctx.strokeStyle = speed > 8.5
          ? `rgba(176, 218, 236, ${alpha.toFixed(3)})`
          : `rgba(232, 192, 122, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(trailX[i] - vx[i] * 1.4, trailY[i] - vy[i] * 1.4);
        ctx.lineTo(px[i], py[i]);
        ctx.stroke();
      }

      let spIdx;
      if (speed > 6.5 || (phase === 'fold' && pz[i] > 0.45 && (i & 1) === 0) || (phase === 'cards' && hoveredSec === secId[i] && i % 2 === 0)) {
        spIdx = 4; // silver-ice specular crest glint
      } else {
        spIdx = tone[i];
      }

      const depthScale = 1 + pz[i] * 0.28;
      const sz = (pSize[i] + (speed > 6 ? 0.65 : 0)) * depthScale;
      const half = sz * 0.5;
      ctx.drawImage(sprites[spIdx], px[i] - half, py[i] - half, sz, sz);
    }

    ctx.globalAlpha = 1;
  }

  function tick(ts) {
    rafId = 0;
    if (phase === 'idle') return;
    const dt = lastTs ? Math.min(0.04, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    stepFrame(dt);
    if (phase !== 'idle') {
      rafId = requestAnimationFrame(tick);
    }
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  toggleBtn.addEventListener('click', () => {
    if (phase === 'idle') openClusterMode();
    else closeClusterMode();
  });

  exitBtn.addEventListener('click', () => closeClusterMode());

  nodeButtons.forEach((btn, idx) => {
    btn.addEventListener('pointerenter', () => {
      hoveredSec = idx;
      btn.classList.add('is-hovered');
    });
    btn.addEventListener('pointerleave', () => {
      if (hoveredSec === idx) hoveredSec = -1;
      btn.classList.remove('is-hovered');
    });
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--gx', `${Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100)}%`);
      btn.style.setProperty('--gy', `${Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100)}%`);
    });
    btn.addEventListener('focus', () => {
      hoveredSec = idx;
      btn.classList.add('is-hovered');
    });
    btn.addEventListener('blur', () => {
      if (hoveredSec === idx) hoveredSec = -1;
      btn.classList.remove('is-hovered');
    });
    btn.addEventListener('click', () => travelToSection(idx));
  });

  overlay.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.normX = (e.clientX / Math.max(1, vw)) * 2 - 1;
    pointer.normY = (e.clientY / Math.max(1, vh)) * 2 - 1;
    pointer.inside = true;
  });

  overlay.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && phase !== 'idle') closeClusterMode();
  });

  window.addEventListener('resize', () => {
    if (phase !== 'idle') resizeCanvas();
  }, { passive: true });
})();
