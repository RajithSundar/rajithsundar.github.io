// Studio-Grade 3D Volumetric Hologram & Interactive K-Means Cluster Engine
// Pre-rendered anti-aliased optical node sprites + velocity-preserving damped springs
(() => {
  const raw = window.PORTRAIT_CLOUD;
  const canvas = document.getElementById('holo-canvas');
  if (!raw || !canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const stage = canvas.closest('[data-holo-stage]');
  const pauseBtn = document.querySelector('[data-loop-toggle]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const count = (raw.length / 6) | 0;
  const nx = new Float32Array(count);
  const ny = new Float32Array(count);
  const nz = new Float32Array(count);
  const lum = new Float32Array(count);
  const edge = new Float32Array(count);
  const cluster = new Uint8Array(count);

  const px = new Float32Array(count);
  const py = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);

  const cCount = new Int32Array(6);
  const cOrbX = new Float32Array(count);
  const cOrbY = new Float32Array(count);
  const cSeen = new Int32Array(6);

  for (let i = 0; i < count; i++) {
    const b = i * 6;
    nx[i] = raw[b] / 1000;
    ny[i] = raw[b + 1] / 1000;
    nz[i] = raw[b + 2] / 1000;
    lum[i] = raw[b + 3] / 255;
    edge[i] = raw[b + 4] / 255;
    const cid = raw[b + 5] % 6;
    cluster[i] = cid;
    cCount[cid]++;
  }

  for (let i = 0; i < count; i++) {
    const cid = cluster[i];
    const k = cSeen[cid]++;
    const total = Math.max(1, cCount[cid]);
    const frac = (k + 0.5) / total;
    const r = Math.sqrt(frac) * (0.17 + (1 - lum[i]) * 0.05);
    const theta = k * 2.39996323 + nz[i] * 0.85;
    cOrbX[i] = Math.cos(theta) * r;
    cOrbY[i] = Math.sin(theta) * r;
  }

  const clusterAnchors = [
    [-0.50, -0.48],
    [0.50, -0.46],
    [-0.55, 0.06],
    [0.55, 0.08],
    [-0.36, 0.54],
    [0.38, 0.54]
  ];

  // Pre-rendered crisp circular optical dot sprites (anti-aliased, 120fps drawImage!)
  function makeDotSprite(size, fill, glow) {
    const c = document.createElement('canvas');
    const s = size * 2;
    c.width = s;
    c.height = s;
    const g = c.getContext('2d');
    const r = s * 0.5;
    const grad = g.createRadialGradient(r, r, r * 0.15, r, r, r);
    grad.addColorStop(0, fill);
    grad.addColorStop(0.58, fill);
    grad.addColorStop(1, glow);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(r, r, r, 0, Math.PI * 2);
    g.fill();
    return c;
  }

  const sprites = [
    makeDotSprite(3, 'rgba(130, 114, 96, 0.42)', 'rgba(130, 114, 96, 0)'),       // Tier 0: deep slate-bronze
    makeDotSprite(4, 'rgba(198, 162, 108, 0.68)', 'rgba(198, 162, 108, 0)'),     // Tier 1: champagne midtone
    makeDotSprite(4.5, 'rgba(232, 192, 122, 0.90)', 'rgba(232, 192, 122, 0)'),   // Tier 2: sunlit champagne phosphor
    makeDotSprite(5, 'rgba(242, 245, 250, 0.96)', 'rgba(242, 245, 250, 0)'),     // Tier 3: studio silver-ivory peak
    makeDotSprite(4.5, 'rgba(176, 218, 236, 0.92)', 'rgba(176, 218, 236, 0)')    // Tier 4: optical silver-ice glint
  ];

  const featureIdx = [];
  for (let i = 0; i < count; i += 25) {
    if (lum[i] > 0.42 || edge[i] > 0.55) featureIdx.push(i);
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let scale = 1;
  let cx = 0;
  let cy = 0;
  let initialized = false;

  const pointer = {
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    prevX: 0,
    prevY: 0,
    inside: false,
    down: false,
    normX: 0,
    normY: 0
  };

  let smoothYaw = 0;
  let smoothPitch = 0;
  let clustered = false;
  let paused = reducedMotion.matches;
  let inView = true;
  let rafId = 0;
  let clock = 0;
  let lastTs = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(240, rect.width);
    height = Math.max(280, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(width, height) * 0.495;
    cx = width * 0.5;
    cy = height * 0.51;

    if (!initialized) {
      for (let i = 0; i < count; i++) {
        px[i] = cx + nx[i] * scale;
        py[i] = cy + ny[i] * scale;
      }
      initialized = true;
    }
    renderFrame(0.016, true);
  }

  function setBtnText(btn, text) {
    if (!btn) return;
    for (const node of btn.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim()) {
        node.nodeValue = text;
        return;
      }
    }
    btn.prepend(document.createTextNode(text));
  }

  function setClusterMode(next) {
    clustered = next;
    if (modeBtn) {
      setBtnText(modeBtn, clustered ? 'Regroup hologram' : 'Split into clusters');
      modeBtn.setAttribute('aria-pressed', clustered ? 'true' : 'false');
    }
    for (let i = 0; i < count; i++) {
      const dx = px[i] - cx;
      const dy = py[i] - cy;
      const inv = 1 / (Math.hypot(dx, dy) + 24);
      const kick = clustered ? 4.0 : -3.0;
      vx[i] += dx * inv * kick;
      vy[i] += dy * inv * kick;
    }
    ensureLoop();
  }

  function updatePauseUI() {
    if (pauseBtn) {
      setBtnText(pauseBtn, paused ? 'Play' : 'Pause');
    }
    if (stage) {
      stage.classList.toggle('is-running', !paused && inView);
    }
  }

  function renderFrame(dt, staticSnap) {
    ctx.clearRect(0, 0, width, height);

    // Calibrated subtle optical scanlines
    ctx.fillStyle = 'rgba(176, 218, 236, 0.016)';
    for (let y = 3; y < height; y += 7) {
      ctx.fillRect(0, y, width, 1);
    }

    const idleYaw = (!paused && !pointer.inside) ? Math.sin(clock * 0.8) * 0.08 : 0;
    const idlePitch = (!paused && !pointer.inside) ? Math.cos(clock * 0.58) * 0.04 : 0;
    const yawGain = pointer.down ? 0.48 : 0.30;
    const pitchGain = pointer.down ? 0.28 : 0.18;
    const targetYaw = pointer.inside ? pointer.normX * yawGain : idleYaw;
    const targetPitch = pointer.inside ? pointer.normY * pitchGain : idlePitch;

    smoothYaw += (targetYaw - smoothYaw) * 0.09;
    smoothPitch += (targetPitch - smoothPitch) * 0.09;

    const cosY = Math.cos(smoothYaw);
    const sinY = Math.sin(smoothYaw);
    const cosP = Math.cos(smoothPitch);
    const sinP = Math.sin(smoothPitch);

    const scanY = !paused ? ((clock * 0.30) % 1.4 - 0.2) * height : -999;

    const stiffness = clustered ? 0.068 : 0.092;
    const damping = clustered ? 0.855 : 0.825;
    const repelRadius = Math.max(84, scale * 0.42);
    const repelRadiusSq = repelRadius * repelRadius;

    if (clustered) {
      ctx.strokeStyle = 'rgba(176, 218, 236, 0.16)';
      ctx.lineWidth = 1;
      for (let c = 0; c < 6; c++) {
        const wobX = !paused ? Math.cos(clock * 1.05 + c * 1.1) * 6 : 0;
        const wobY = !paused ? Math.sin(clock * 0.9 + c * 1.35) * 6 : 0;
        const ax = cx + clusterAnchors[c][0] * scale * 0.88 + wobX;
        const ay = cy + clusterAnchors[c][1] * scale * 0.88 + wobY;
        ctx.beginPath();
        ctx.arc(ax, ay, scale * 0.22, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    for (let i = 0; i < count; i++) {
      let tx, ty;
      if (clustered) {
        const cid = cluster[i];
        const spin = !paused ? clock * (0.26 + (cid % 3) * 0.08) * (cid % 2 ? 1 : -1) : 0;
        const cs = Math.cos(spin);
        const sn = Math.sin(spin);
        const rx = cOrbX[i] * cs - cOrbY[i] * sn;
        const ry = cOrbX[i] * sn + cOrbY[i] * cs;
        const wobX = !paused ? Math.cos(clock * 1.05 + cid * 1.1) * 6 : 0;
        const wobY = !paused ? Math.sin(clock * 0.9 + cid * 1.35) * 6 : 0;
        tx = cx + (clusterAnchors[cid][0] * 0.88 + rx) * scale + wobX;
        ty = cy + (clusterAnchors[cid][1] * 0.88 + ry) * scale + wobY;
      } else {
        const x0 = nx[i];
        const y0 = ny[i];
        const z0 = nz[i];
        const rx = x0 * cosY + z0 * sinY;
        const rz = -x0 * sinY + z0 * cosY;
        const ry = y0 * cosP - rz * sinP;
        const rz2 = y0 * sinP + rz * cosP;
        const persp = 1 + rz2 * 0.14;
        tx = cx + rx * scale * persp;
        ty = cy + ry * scale * persp;
      }

      if (staticSnap && paused && !pointer.inside && !clustered) {
        px[i] = tx;
        py[i] = ty;
        vx[i] = 0;
        vy[i] = 0;
        continue;
      }

      let fx = (tx - px[i]) * stiffness;
      let fy = (ty - py[i]) * stiffness;

      if (pointer.inside) {
        const dx = px[i] - pointer.x;
        const dy = py[i] - pointer.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < repelRadiusSq && dSq > 0.01) {
          const dist = Math.sqrt(dSq);
          const falloff = 1 - dist / repelRadius;
          const push = falloff * falloff * 5.2;
          const invD = 1 / dist;
          fx += dx * invD * push + (-dy * invD) * push * 0.26 + pointer.vx * falloff * 0.12;
          fy += dy * invD * push + (dx * invD) * push * 0.26 + pointer.vy * falloff * 0.12;
        }
      }

      vx[i] = (vx[i] + fx) * damping;
      vy[i] = (vy[i] + fy) * damping;
      px[i] += vx[i];
      py[i] += vy[i];
    }

    pointer.vx *= 0.82;
    pointer.vy *= 0.82;

    // Delicate optical constellation filaments between excited or clustered feature nodes
    ctx.lineWidth = 0.7;
    const maxLinkDistSq = clustered ? 1950 : 1350;
    for (let a = 0; a < featureIdx.length; a++) {
      const i = featureIdx[a];
      const x1 = px[i];
      const y1 = py[i];
      const speed = Math.abs(vx[i]) + Math.abs(vy[i]);
      if (!clustered && speed < 0.48 && edge[i] < 0.76) continue;
      let links = 0;
      for (let b = a + 1; b < featureIdx.length && links < 2; b++) {
        const j = featureIdx[b];
        if (clustered && cluster[i] !== cluster[j]) continue;
        const dx = x1 - px[j];
        const dy = y1 - py[j];
        const dSq = dx * dx + dy * dy;
        if (dSq < maxLinkDistSq) {
          const alpha = (1 - dSq / maxLinkDistSq) * (speed > 0.6 ? 0.30 : 0.13);
          ctx.strokeStyle = speed > 1.0
            ? `rgba(176, 218, 236, ${alpha.toFixed(3)})`
            : `rgba(232, 192, 122, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(px[j], py[j]);
          ctx.stroke();
          links++;
        }
      }
    }

    // Draw crisp anti-aliased optical circular sprites
    for (let i = 0; i < count; i++) {
      const speed = Math.abs(vx[i]) + Math.abs(vy[i]);
      const nearScan = Math.abs(py[i] - scanY) < 12;
      let sp, sz;
      if (speed > 1.15 || edge[i] > 0.74) {
        sp = sprites[4];
        sz = speed > 2.2 ? 3.8 : 3.0;
      } else if (lum[i] >= 0.75 || nearScan) {
        sp = sprites[3];
        sz = nearScan ? 3.8 : 3.5;
      } else if (lum[i] >= 0.52) {
        sp = sprites[2];
        sz = 3.2;
      } else if (lum[i] >= 0.30) {
        sp = sprites[1];
        sz = 2.7;
      } else {
        sp = sprites[0];
        sz = 2.1;
      }
      const half = sz * 0.5;
      ctx.drawImage(sp, px[i] - half, py[i] - half, sz, sz);
    }
  }

  function hasResidualMotion() {
    if (pointer.inside) return true;
    for (let i = 0; i < count; i += 12) {
      if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.04) return true;
    }
    return false;
  }

  function tick(ts) {
    rafId = 0;
    if (!inView) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (!paused) clock += dt;
    renderFrame(dt, false);
    if (!paused || hasResidualMotion()) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function ensureLoop() {
    if (!rafId && inView) {
      lastTs = 0;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  let downX = 0;
  let downY = 0;
  canvas.addEventListener('pointerdown', (e) => {
    pointer.down = true;
    downX = e.clientX;
    downY = e.clientY;
    ensureLoop();
  });

  window.addEventListener('pointerup', () => {
    pointer.down = false;
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (pointer.inside) {
      pointer.vx = Math.max(-24, Math.min(24, x - pointer.prevX));
      pointer.vy = Math.max(-24, Math.min(24, y - pointer.prevY));
    }
    pointer.prevX = x;
    pointer.prevY = y;
    pointer.x = x;
    pointer.y = y;
    pointer.normX = (x / Math.max(1, rect.width)) * 2 - 1;
    pointer.normY = (y / Math.max(1, rect.height)) * 2 - 1;
    pointer.inside = true;
    ensureLoop();
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    pointer.down = false;
    pointer.x = -9999;
    pointer.y = -9999;
    ensureLoop();
  });

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      updatePauseUI();
      if (!paused) ensureLoop();
    });
  }

  reducedMotion.addEventListener('change', (e) => {
    paused = e.matches;
    updatePauseUI();
    if (!paused) ensureLoop();
  });

  new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    updatePauseUI();
    if (inView) ensureLoop();
  }).observe(canvas);

  window.addEventListener('resize', resize, { passive: true });
  updatePauseUI();
  resize();
  if (!paused) ensureLoop();

  // Site-wide pointer-tracking optical sheen on archive cells (composite-only CSS custom properties)
  document.querySelectorAll('.archive-cell').forEach((cell) => {
    cell.addEventListener('pointermove', (e) => {
      const r = cell.getBoundingClientRect();
      cell.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
      cell.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
    });
  });
})();
