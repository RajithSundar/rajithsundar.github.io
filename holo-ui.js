// Holographic Dot-Cluster Typography & Solid-Clustered Interactive Buttons
// Shares the portrait's optical circular dot aesthetic + velocity-preserving damped springs
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Pre-rendered crisp anti-aliased optical dot sprites (matching hologram.js palette)
  function makeDotSprite(size, fill, glow) {
    const c = document.createElement('canvas');
    const s = Math.ceil(size * 2);
    c.width = s;
    c.height = s;
    const g = c.getContext('2d');
    const r = s * 0.5;
    const grad = g.createRadialGradient(r, r, r * 0.12, r, r, r);
    grad.addColorStop(0, fill);
    grad.addColorStop(0.62, fill);
    grad.addColorStop(1, glow);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(r, r, r, 0, Math.PI * 2);
    g.fill();
    return c;
  }

  const textSprites = {
    ivory: makeDotSprite(5, 'rgba(244, 246, 250, 0.98)', 'rgba(244, 246, 250, 0)'),
    champagne: makeDotSprite(5, 'rgba(232, 192, 122, 0.94)', 'rgba(232, 192, 122, 0)'),
    warmMid: makeDotSprite(4, 'rgba(206, 172, 118, 0.80)', 'rgba(206, 172, 118, 0)'),
    glint: makeDotSprite(5, 'rgba(176, 218, 236, 0.96)', 'rgba(176, 218, 236, 0)')
  };

  const btnSprites = {
    primaryCore: makeDotSprite(4, 'rgba(252, 236, 198, 0.92)', 'rgba(252, 236, 198, 0)'),
    primaryDark: makeDotSprite(3, 'rgba(20, 24, 32, 0.16)', 'rgba(20, 24, 32, 0)'),
    primaryEdge: makeDotSprite(4.5, 'rgba(255, 250, 235, 0.98)', 'rgba(255, 250, 235, 0)'),
    primaryText: makeDotSprite(3, 'rgba(16, 20, 28, 0.98)', 'rgba(16, 20, 28, 0)'),
    primaryTextExcited: makeDotSprite(3.5, 'rgba(34, 40, 52, 0.98)', 'rgba(34, 40, 52, 0)'),
    quietCore: makeDotSprite(3.5, 'rgba(196, 210, 226, 0.22)', 'rgba(196, 210, 226, 0)'),
    quietGold: makeDotSprite(4, 'rgba(232, 192, 122, 0.88)', 'rgba(232, 192, 122, 0)'),
    quietGlint: makeDotSprite(4.5, 'rgba(176, 218, 236, 0.96)', 'rgba(176, 218, 236, 0)'),
    quietText: makeDotSprite(3, 'rgba(244, 246, 250, 0.98)', 'rgba(244, 246, 250, 0)'),
    quietTextExcited: makeDotSprite(3.5, 'rgba(176, 218, 236, 0.98)', 'rgba(176, 218, 236, 0)')
  };

  // =========================================================================
  // 1. HOLOGRAPHIC DOT-CLUSTER TYPOGRAPHY (h1, h2, h3, .stat-num, .wordmark)
  // =========================================================================
  const textInstances = [];

  // Measure exact browser-wrapped lines using Range API so Canvas aligns 1:1 with DOM glyphs
  function measureWrappedLines(el) {
    const elRect = el.getBoundingClientRect();
    const lines = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      const text = node.nodeValue;
      if (!text || !text.trim()) continue;
      const re = /\S+\s*/g;
      let match;
      while ((match = re.exec(text))) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const rects = range.getClientRects();
        if (!rects.length) continue;
        const r = rects[0];
        const relTop = r.top - elRect.top;
        const relLeft = r.left - elRect.left;
        const relHeight = r.height;
        let line = lines.find((l) => Math.abs(l.top - relTop) < Math.max(6, relHeight * 0.45));
        if (!line) {
          line = { top: relTop, left: relLeft, height: relHeight, text: '' };
          lines.push(line);
        }
        line.left = Math.min(line.left, relLeft);
        line.height = Math.max(line.height, relHeight);
        line.text += match[0];
      }
    }
    lines.sort((a, b) => a.top - b.top);
    for (const l of lines) {
      l.text = l.text.trimEnd();
    }
    return lines;
  }

  function createHoloText(el) {
    const pad = 12;
    const canvas = document.createElement('canvas');
    canvas.className = 'holo-text-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    el.classList.add('holo-text');
    el.appendChild(canvas);

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return null;

    const inst = {
      el,
      canvas,
      ctx,
      pad,
      width: 0,
      height: 0,
      dpr: 1,
      count: 0,
      ox: null,
      oy: null,
      px: null,
      py: null,
      vx: null,
      vy: null,
      tier: null,
      phase: null,
      dotSize: 2.6,
      repelRadius: 68,
      inView: false,
      pointerInside: false,
      mx: -9999,
      my: -9999,
      mvx: 0,
      mvy: 0,
      prevMx: 0,
      prevMy: 0,
      rafId: 0,
      clock: Math.random() * 10,
      lastTs: 0
    };

    function sample() {
      const rect = el.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const cs = window.getComputedStyle(el);
      const fontSize = parseFloat(cs.fontSize) || 32;
      const fontWeight = cs.fontWeight || '600';
      const fontFamily = cs.fontFamily || '"Clash Display", sans-serif';
      const letterSpacing = cs.letterSpacing && cs.letterSpacing !== 'normal' ? cs.letterSpacing : '0px';

      const w = Math.ceil(rect.width) + pad * 2;
      const h = Math.ceil(rect.height) + pad * 2;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      inst.width = w;
      inst.height = h;
      inst.dpr = dpr;
      canvas.style.left = `${-pad}px`;
      canvas.style.top = `${-pad}px`;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 2x oversampled offscreen rasterization for razor-sharp small & large glyph edges
      const os = 2;
      const off = document.createElement('canvas');
      off.width = w * os;
      off.height = h * os;
      const og = off.getContext('2d', { willReadFrequently: true });
      og.scale(os, os);
      og.clearRect(0, 0, w, h);
      og.fillStyle = '#ffffff';
      og.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      og.textBaseline = 'alphabetic';
      if ('letterSpacing' in og) {
        og.letterSpacing = letterSpacing;
      }

      const lines = measureWrappedLines(el);
      // Calibrate alphabetic baseline inside each measured line box
      const metrics = og.measureText('Hyg');
      const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.76;
      const descent = metrics.actualBoundingBoxDescent || fontSize * 0.18;
      const glyphH = ascent + descent;

      for (const line of lines) {
        const yOffset = (line.height - glyphH) * 0.5 + ascent;
        og.fillText(line.text, pad + line.left, pad + line.top + yOffset);
      }

      const img = og.getImageData(0, 0, off.width, off.height).data;

      // Choose crisp optical dot pitch & radius proportional to font size
      let step, dotSize, repelRadius;
      if (fontSize >= 58) {
        step = 3.2;
        dotSize = 2.85;
        repelRadius = 78;
      } else if (fontSize >= 38) {
        step = 2.75;
        dotSize = 2.45;
        repelRadius = 64;
      } else if (fontSize >= 26) {
        step = 1.75;
        dotSize = 1.48;
        repelRadius = 46;
      } else {
        step = 1.5;
        dotSize = 1.25;
        repelRadius = 40;
      }

      inst.dotSize = dotSize;
      inst.repelRadius = repelRadius;

      const ptsX = [];
      const ptsY = [];
      const ptsTier = [];
      const ptsPhase = [];

      // Sample on a clean calibrated optical grid (just like the portrait)
      const startY = pad % step;
      const startX = pad % step;
      const ow = off.width;
      const oh = off.height;
      for (let y = startY; y < h; y += step) {
        const iy = Math.round(y * os);
        if (iy < 0 || iy >= oh) continue;
        for (let x = startX; x < w; x += step) {
          const ix = Math.round(x * os);
          if (ix < 0 || ix >= ow) continue;
          const alpha = img[(iy * ow + ix) * 4 + 3];
          if (alpha > 110) {
            ptsX.push(x);
            ptsY.push(y);
            // Subtle warm-champagne to silver-ivory luminance gradient echoing the portrait
            const ny = (y - pad) / Math.max(1, rect.height);
            const nx = (x - pad) / Math.max(1, rect.width);
            const wave = Math.sin(nx * 5.2 + ny * 3.1) * 0.5 + 0.5;
            let tier;
            if (alpha < 185) {
              tier = 2; // warm champagne edge dot
            } else if (wave > 0.62 || ny > 0.65) {
              tier = 1; // sunlit champagne phosphor
            } else {
              tier = 0; // studio silver-ivory peak
            }
            ptsTier.push(tier);
            ptsPhase.push((nx * 6.28 + ny * 3.14) % 6.28);
          }
        }
      }

      const n = ptsX.length;
      inst.count = n;
      inst.ox = Float32Array.from(ptsX);
      inst.oy = Float32Array.from(ptsY);
      inst.px = Float32Array.from(ptsX);
      inst.py = Float32Array.from(ptsY);
      inst.vx = new Float32Array(n);
      inst.vy = new Float32Array(n);
      inst.tier = Uint8Array.from(ptsTier);
      inst.phase = Float32Array.from(ptsPhase);

      el.classList.add('is-holo-ready');
      render(true);
    }

    function render(staticSnap) {
      const n = inst.count;
      if (!n) return;
      ctx.clearRect(0, 0, inst.width, inst.height);

      const ox = inst.ox;
      const oy = inst.oy;
      const px = inst.px;
      const py = inst.py;
      const vx = inst.vx;
      const vy = inst.vy;
      const tier = inst.tier;
      const phase = inst.phase;

      const stiffness = 0.092;
      const damping = 0.83;
      const r = inst.repelRadius;
      const rSq = r * r;
      const active = inst.pointerInside;
      const mx = inst.mx;
      const my = inst.my;
      const mvx = inst.mvx;
      const mvy = inst.mvy;

      // Slow subtle optical shimmer sweep across the heading
      const scanX = !reducedMotion.matches ? ((inst.clock * 0.28) % 1.6 - 0.3) * inst.width : -999;

      const excited = [];

      for (let i = 0; i < n; i++) {
        if (staticSnap) {
          px[i] = ox[i];
          py[i] = oy[i];
          vx[i] = 0;
          vy[i] = 0;
        } else {
          let fx = (ox[i] - px[i]) * stiffness;
          let fy = (oy[i] - py[i]) * stiffness;

          if (active) {
            const dx = px[i] - mx;
            const dy = py[i] - my;
            const dSq = dx * dx + dy * dy;
            if (dSq < rSq && dSq > 0.01) {
              const dist = Math.sqrt(dSq);
              const falloff = 1 - dist / r;
              const push = falloff * falloff * 7.8;
              const invD = 1 / dist;
              fx += dx * invD * push + (-dy * invD) * push * 0.28 + mvx * falloff * 0.26;
              fy += dy * invD * push + (dx * invD) * push * 0.28 + mvy * falloff * 0.26;
            }
          }

          vx[i] = (vx[i] + fx) * damping;
          vy[i] = (vy[i] + fy) * damping;
          px[i] += vx[i];
          py[i] += vy[i];
        }

        const speed = Math.abs(vx[i]) + Math.abs(vy[i]);
        if (speed > 1.25 && excited.length < 48) {
          excited.push(i);
        }
      }

      inst.mvx *= 0.8;
      inst.mvy *= 0.8;

      // Subtle optical filaments between scattered dots on hover
      if (excited.length > 2) {
        ctx.lineWidth = 0.65;
        for (let a = 0; a < excited.length; a++) {
          const i = excited[a];
          let links = 0;
          for (let b = a + 1; b < excited.length && links < 2; b++) {
            const j = excited[b];
            const dx = px[i] - px[j];
            const dy = py[i] - py[j];
            const dSq = dx * dx + dy * dy;
            if (dSq < 625) {
              const alpha = (1 - dSq / 625) * 0.28;
              ctx.strokeStyle = `rgba(176, 218, 236, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(px[i], py[i]);
              ctx.lineTo(px[j], py[j]);
              ctx.stroke();
              links++;
            }
          }
        }
      }

      const baseSz = inst.dotSize;
      for (let i = 0; i < n; i++) {
        const speed = Math.abs(vx[i]) + Math.abs(vy[i]);
        const nearScan = Math.abs(px[i] - scanX) < 18;
        let sp;
        let sz = baseSz;

        if (speed > 0.95) {
          sp = textSprites.glint;
          sz = baseSz * (speed > 2.2 ? 1.22 : 1.08);
        } else if (nearScan) {
          sp = textSprites.ivory;
          sz = baseSz * 1.12;
        } else if (tier[i] === 0) {
          sp = textSprites.ivory;
        } else if (tier[i] === 1) {
          sp = textSprites.champagne;
        } else {
          sp = textSprites.warmMid;
          sz = baseSz * 0.88;
        }

        // Micro-breathing shimmer on idle
        const breathe = !reducedMotion.matches && speed < 0.1
          ? Math.sin(inst.clock * 1.6 + phase[i]) * 0.12
          : 0;
        const drawSz = sz + breathe;
        const half = drawSz * 0.5;
        ctx.drawImage(sp, px[i] - half, py[i] - half, drawSz, drawSz);
      }
    }

    function hasMotion() {
      if (inst.pointerInside) return true;
      const vx = inst.vx;
      const vy = inst.vy;
      for (let i = 0; i < inst.count; i += 6) {
        if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.035) return true;
      }
      return false;
    }

    function tick(ts) {
      inst.rafId = 0;
      if (!inst.inView) return;
      const dt = inst.lastTs ? Math.min(0.05, (ts - inst.lastTs) / 1000) : 0.016;
      inst.lastTs = ts;
      if (!reducedMotion.matches) inst.clock += dt;
      render(false);
      // Keep running smoothly while hovered, settling, or for subtle ambient scan in hero h1
      if (hasMotion() || (!reducedMotion.matches && el.tagName === 'H1')) {
        inst.rafId = window.requestAnimationFrame(tick);
      }
    }

    function ensureLoop() {
      if (!inst.rafId && inst.inView) {
        inst.lastTs = 0;
        inst.rafId = window.requestAnimationFrame(tick);
      }
    }

    el.addEventListener('pointermove', (e) => {
      const cr = canvas.getBoundingClientRect();
      const x = (e.clientX - cr.left) * (inst.width / Math.max(1, cr.width));
      const y = (e.clientY - cr.top) * (inst.height / Math.max(1, cr.height));
      if (inst.pointerInside) {
        inst.mvx = Math.max(-22, Math.min(22, x - inst.prevMx));
        inst.mvy = Math.max(-22, Math.min(22, y - inst.prevMy));
      }
      inst.prevMx = x;
      inst.prevMy = y;
      inst.mx = x;
      inst.my = y;
      inst.pointerInside = true;
      ensureLoop();
    });

    el.addEventListener('pointerleave', () => {
      inst.pointerInside = false;
      inst.mx = -9999;
      inst.my = -9999;
      ensureLoop();
    });

    inst.sample = sample;
    inst.render = render;
    inst.ensureLoop = ensureLoop;
    return inst;
  }

  // =========================================================================
  // 2. SOLID-CLUSTERED INTERACTIVE BUTTONS (.btn, .btn--quiet)
  // =========================================================================
  const btnInstances = [];

  function createHoloButton(btn) {
    const pad = 8;
    const canvas = document.createElement('canvas');
    canvas.className = 'btn-holo-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    btn.classList.add('btn-holo');
    btn.appendChild(canvas);

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return null;

    const isQuiet = btn.classList.contains('btn--quiet');

    const inst = {
      btn,
      canvas,
      ctx,
      isQuiet,
      pad,
      width: 0,
      height: 0,
      dpr: 1,
      count: 0,
      ox: null,
      oy: null,
      px: null,
      py: null,
      vx: null,
      vy: null,
      isEdge: null,
      inside: false,
      mx: -9999,
      my: -9999,
      rafId: 0
    };

    function buildGrid() {
      const bw = btn.offsetWidth;
      const bh = btn.offsetHeight;
      if (bw < 10 || bh < 10) return;

      const w = Math.ceil(bw) + pad * 2;
      const h = Math.ceil(bh) + pad * 2;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      inst.width = w;
      inst.height = h;
      inst.dpr = dpr;
      canvas.style.left = `${-pad}px`;
      canvas.style.top = `${-pad}px`;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const ptsX = [];
      const ptsY = [];
      const ptsKind = []; // 0 = interior grid, 1 = perimeter grid, 2 = text glyph dot

      const step = 4.5;
      const x0 = pad + 2;
      const y0 = pad + 2;
      const x1 = pad + bw - 2;
      const y1 = pad + bh - 2;

      // Dense packed solid interior + crisp perimeter dots
      for (let y = y0; y <= y1; y += step) {
        for (let x = x0; x <= x1; x += step) {
          const nearEdge = (x - x0 < step * 1.15) || (x1 - x < step * 1.15) ||
                           (y - y0 < step * 1.15) || (y1 - y < step * 1.15);
          ptsX.push(x);
          ptsY.push(y);
          ptsKind.push(nearEdge ? 1 : 0);
        }
      }

      // Sample button label text into crisp, fine optical dots so text warps with the button
      const labelText = (btn.textContent || '').trim();
      if (labelText) {
        const cs = window.getComputedStyle(btn);
        const fontSize = parseFloat(cs.fontSize) || 16;
        const fontWeight = cs.fontWeight || '500';
        const fontFamily = cs.fontFamily || '"Satoshi", sans-serif';
        const os = 2;
        const off = document.createElement('canvas');
        off.width = w * os;
        off.height = h * os;
        const og = off.getContext('2d', { willReadFrequently: true });
        og.scale(os, os);
        og.fillStyle = '#ffffff';
        og.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        og.textAlign = 'center';
        og.textBaseline = 'middle';
        og.fillText(labelText, w * 0.5, h * 0.5 + 0.5);

        const img = og.getImageData(0, 0, off.width, off.height).data;
        const tStep = 1.25;
        const ow = off.width;
        const oh = off.height;
        for (let y = y0; y <= y1; y += tStep) {
          const iy = Math.round(y * os);
          if (iy < 0 || iy >= oh) continue;
          for (let x = x0; x <= x1; x += tStep) {
            const ix = Math.round(x * os);
            if (ix < 0 || ix >= ow) continue;
            if (img[(iy * ow + ix) * 4 + 3] > 95) {
              ptsX.push(x);
              ptsY.push(y);
              ptsKind.push(2);
            }
          }
        }
      }

      const n = ptsX.length;
      inst.count = n;
      inst.ox = Float32Array.from(ptsX);
      inst.oy = Float32Array.from(ptsY);
      inst.px = Float32Array.from(ptsX);
      inst.py = Float32Array.from(ptsY);
      inst.vx = new Float32Array(n);
      inst.vy = new Float32Array(n);
      inst.isEdge = Uint8Array.from(ptsKind);
      btn.classList.add('is-holo-btn-ready');
      render(true);
    }

    function render(staticSnap) {
      const n = inst.count;
      if (!n) return;
      ctx.clearRect(0, 0, inst.width, inst.height);

      const ox = inst.ox;
      const oy = inst.oy;
      const px = inst.px;
      const py = inst.py;
      const vx = inst.vx;
      const vy = inst.vy;
      const kind = inst.isEdge;

      const stiffness = 0.15;
      const damping = 0.79;
      const r = 56;
      const rSq = r * r;
      const active = inst.inside;
      const mx = inst.mx;
      const my = inst.my;

      for (let i = 0; i < n; i++) {
        const k = kind[i];
        if (staticSnap) {
          px[i] = ox[i];
          py[i] = oy[i];
          vx[i] = 0;
          vy[i] = 0;
        } else {
          let fx = (ox[i] - px[i]) * (k === 2 ? 0.165 : stiffness);
          let fy = (oy[i] - py[i]) * (k === 2 ? 0.165 : stiffness);

          if (active) {
            const dx = px[i] - mx;
            const dy = py[i] - my;
            const dSq = dx * dx + dy * dy;
            if (dSq < rSq && dSq > 0.01) {
              const dist = Math.sqrt(dSq);
              const falloff = 1 - dist / r;
              const strength = k === 1 ? 4.2 : (k === 2 ? 3.2 : 2.2);
              const push = falloff * falloff * strength;
              const invD = 1 / dist;
              fx += dx * invD * push;
              fy += dy * invD * push;
            }
          }

          vx[i] = (vx[i] + fx) * damping;
          vy[i] = (vy[i] + fy) * damping;
          px[i] += vx[i];
          py[i] += vy[i];
        }

        const speed = Math.abs(vx[i]) + Math.abs(vy[i]);
        const disp = Math.abs(px[i] - ox[i]) + Math.abs(py[i] - oy[i]);
        const excited = speed > 0.35 || disp > 1.1;
        let sp, sz;

        if (k === 2) {
          if (inst.isQuiet) {
            sp = excited ? btnSprites.quietTextExcited : btnSprites.quietText;
          } else {
            sp = excited ? btnSprites.primaryTextExcited : btnSprites.primaryText;
          }
          sz = excited ? 1.45 : 1.28;
        } else if (inst.isQuiet) {
          if (excited) {
            sp = btnSprites.quietGlint;
            sz = k === 1 ? 2.8 : 2.3;
          } else if (k === 1) {
            sp = btnSprites.quietGold;
            sz = 2.0;
          } else {
            sp = btnSprites.quietCore;
            sz = 1.65;
          }
        } else {
          if (excited) {
            sp = btnSprites.primaryEdge;
            sz = k === 1 ? 3.0 : 2.4;
          } else if (k === 1) {
            sp = btnSprites.primaryCore;
            sz = 2.15;
          } else {
            sp = btnSprites.primaryDark;
            sz = 1.6;
          }
        }

        const half = sz * 0.5;
        ctx.drawImage(sp, px[i] - half, py[i] - half, sz, sz);
      }
    }

    function hasMotion() {
      if (inst.inside) return true;
      const vx = inst.vx;
      const vy = inst.vy;
      for (let i = 0; i < inst.count; i += 3) {
        if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.03) return true;
      }
      return false;
    }

    function tick() {
      inst.rafId = 0;
      render(false);
      if (hasMotion()) {
        inst.rafId = window.requestAnimationFrame(tick);
      }
    }

    function ensureLoop() {
      if (!inst.rafId) {
        inst.rafId = window.requestAnimationFrame(tick);
      }
    }

    btn.addEventListener('pointermove', (e) => {
      const cr = canvas.getBoundingClientRect();
      inst.mx = (e.clientX - cr.left) * (inst.width / Math.max(1, cr.width));
      inst.my = (e.clientY - cr.top) * (inst.height / Math.max(1, cr.height));
      inst.inside = true;
      ensureLoop();
    });

    btn.addEventListener('pointerleave', () => {
      inst.inside = false;
      inst.mx = -9999;
      inst.my = -9999;
      ensureLoop();
    });

    btn.addEventListener('pointerdown', (e) => {
      const cr = canvas.getBoundingClientRect();
      const cx = (e.clientX - cr.left) * (inst.width / Math.max(1, cr.width));
      const cy = (e.clientY - cr.top) * (inst.height / Math.max(1, cr.height));
      for (let i = 0; i < inst.count; i++) {
        const dx = inst.px[i] - cx;
        const dy = inst.py[i] - cy;
        const inv = 1 / (Math.hypot(dx, dy) + 12);
        const kick = inst.isEdge[i] ? 3.2 : 1.8;
        inst.vx[i] += dx * inv * kick;
        inst.vy[i] += dy * inv * kick;
      }
      ensureLoop();
    });

    inst.buildGrid = buildGrid;
    return inst;
  }

  // =========================================================================
  // 3. BOOTSTRAP AFTER FONT LOAD + OBSERVE VISIBILITY & RESIZE
  // =========================================================================
  function init() {
    const textTargets = document.querySelectorAll('h1, h2, h3, .stat-num, .wordmark');
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const inst = textInstances.find((t) => t.el === entry.target);
        if (!inst) continue;
        inst.inView = entry.isIntersecting;
        if (inst.inView && (!reducedMotion.matches && inst.el.tagName === 'H1')) {
          inst.ensureLoop();
        }
      }
    }, { rootMargin: '60px 0px' });

    textTargets.forEach((el) => {
      const inst = createHoloText(el);
      if (inst) {
        textInstances.push(inst);
        io.observe(el);
      }
    });

    document.querySelectorAll('.btn').forEach((btn) => {
      const inst = createHoloButton(btn);
      if (inst) btnInstances.push(inst);
    });

    // Expose button dot-matrix enhancer for dynamically created floating cluster buttons
    window.attachHoloButton = (btn) => {
      if (!btn || btn.classList.contains('btn-holo')) return null;
      const inst = createHoloButton(btn);
      if (inst) {
        btnInstances.push(inst);
        inst.buildGrid();
      }
      return inst;
    };

    window.refreshHoloButtons = () => {
      btnInstances.forEach((b) => b.buildGrid());
    };

    function layoutAll() {
      textInstances.forEach((t) => t.sample());
      btnInstances.forEach((b) => b.buildGrid());
    }

    // Auto-resample any heading or button if font swap, zoom, or layout changes its size
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const t = textInstances.find((x) => x.el === entry.target);
          if (t) {
            const rect = t.el.getBoundingClientRect();
            const nw = Math.ceil(rect.width) + t.pad * 2;
            const nh = Math.ceil(rect.height) + t.pad * 2;
            if (Math.abs(nw - t.width) > 1 || Math.abs(nh - t.height) > 1) {
              t.sample();
            }
            continue;
          }
          const b = btnInstances.find((x) => x.btn === entry.target);
          if (b) {
            const rect = b.btn.getBoundingClientRect();
            const nw = Math.ceil(rect.width) + b.pad * 2;
            const nh = Math.ceil(rect.height) + b.pad * 2;
            if (Math.abs(nw - b.width) > 1 || Math.abs(nh - b.height) > 1) {
              b.buildGrid();
            }
          }
        }
      });
      textInstances.forEach((t) => ro.observe(t.el));
      btnInstances.forEach((b) => ro.observe(b.btn));
    }

    if (document.fonts) {
      document.fonts.ready.then(() => {
        layoutAll();
      });
      if (document.fonts.addEventListener) {
        document.fonts.addEventListener('loadingdone', layoutAll);
      }
    } else {
      layoutAll();
    }

    // Re-sync button label if hologram mode/pause button text changes
    const holoControls = document.querySelector('.holo-controls');
    if (holoControls) {
      new MutationObserver(() => {
        btnInstances.forEach((b) => b.buildGrid());
      }).observe(holoControls, { childList: true, subtree: true, characterData: true });
    }

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layoutAll, 140);
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
