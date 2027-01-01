/* ==========================================================================
   BABEQEEN — Ultra-Sharp 2x HiDPI (1200x1800) Canvas Compositor & Flat-Lay
   - 5 Native 1200x1800 Photorealistic Studio Models (straight graceful limbs)
   - Zero-Blur Single-Pass Rendering on Native Hourglass + Smooth Monotonic
     Zero-Bend Body-Shape Scaling across all 5 Body Shapes & 5 Face Contours
   - Calibrated 2x HiDPI Makeup, Hair Dye, Couture Ornaments & 260 Real Items
   - Interactive Indyx / Acloset / GetWardrobe Drag-and-Drop Flat-Lay Board
   ========================================================================== */

(function () {
  const B = window.BABEQEEN_BEAUTY;
  const W = window.BABEQEEN_WARDROBE;

  const LOGICAL_W = 600;
  const LOGICAL_H = 900;
  const EXPORT_SCALE = 2; // 1200x1800 native 2x HiDPI!

  const imgCache = new Map();
  let onAssetLoadedCb = null;

  function setOnAssetLoaded(cb) {
    onAssetLoadedCb = cb;
  }

  function getImage(src) {
    if (!src) return null;
    const cached = imgCache.get(src);
    if (cached) return cached.complete && cached.naturalWidth > 0 ? cached : null;
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      if (onAssetLoadedCb) onAssetLoadedCb(src);
    };
    im.onerror = () => {
      console.warn('[babeqeen] Could not load asset:', src);
    };
    im.src = src;
    imgCache.set(src, im);
    return null;
  }

  function loadImageAsync(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const cached = imgCache.get(src);
      if (cached && cached.complete) return resolve(cached.naturalWidth > 0 ? cached : null);
      const im = cached || new Image();
      if (!cached) {
        im.crossOrigin = 'anonymous';
        imgCache.set(src, im);
      }
      im.addEventListener('load', () => resolve(im), { once: true });
      im.addEventListener('error', () => resolve(null), { once: true });
      if (!cached) im.src = src;
    });
  }

  function getItemSrc(item) {
    if (!item) return null;
    return item.customSrc || ('assets/items/' + item.id + '.webp');
  }

  function findItem(cat, id, customItems) {
    if (!id) return null;
    if (customItems && customItems[cat]) {
      const foundCustom = customItems[cat].find(x => x.id === id);
      if (foundCustom) return foundCustom;
    }
    return (W[cat] || []).find(x => x.id === id) || null;
  }

  /* ------------------------------------------------------------------------
     SMOOTH ZERO-BEND BODY-SHAPE & FACE-CONTOUR EVALUATOR
     Exact verified 600x900 logical landmarks of our 1200x1800 HiDPI models:
       Crown=44, Brow=97.1, Eye=105.4, Ear=114.9, Cheek=117.5, Lip=133.8,
       Chin=151.3, Shoulder=193, Bust=252, Waist=317, Hip=384, Crotch=440,
       Knee=599, Calf=692, Ankle=785, Sole=852
     ------------------------------------------------------------------------ */
  function smoothstep(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  function buildWarpEvaluator(state) {
    const body = B.bodyShapes.find(b => b.id === state.bodyShape) || B.bodyShapes[0];
    const face = B.faceShapes.find(f => f.id === state.faceShape) || B.faceShapes[0];
    const w = body.warp;
    const isIdentity =
      Math.abs(w.sh - 1) < 0.002 &&
      Math.abs(w.bust - 1) < 0.002 &&
      Math.abs(w.waist - 1) < 0.002 &&
      Math.abs(w.hip - 1) < 0.002 &&
      Math.abs(w.thigh - 1) < 0.002 &&
      Math.abs(w.calf - 1) < 0.002 &&
      Math.abs(face.cheekScale - 1) < 0.002 &&
      Math.abs(face.jawScale - 1) < 0.002;

    const knots = [
      [0,   1.00],
      [94,  1.00],
      [118, face.cheekScale],
      [140, face.jawScale],
      [168, 1.00],
      [195, w.sh],
      [252, w.bust],
      [318, w.waist],
      [392, w.hip],
      [515, w.thigh],
      [692, w.calf],
      [790, 1.00],
      [900, 1.00]
    ];
    function evalWarp(y) {
      if (isIdentity) return 1.0;
      for (let i = 0; i < knots.length - 1; i++) {
        const [y0, v0] = knots[i];
        const [y1, v1] = knots[i + 1];
        if (y >= y0 && y <= y1) {
          const t = smoothstep((y - y0) / (y1 - y0));
          return v0 + (v1 - v0) * t;
        }
      }
      return 1.0;
    }
    evalWarp.isIdentity = isIdentity;
    return evalWarp;
  }

  /* ------------------------------------------------------------------------
     OFFSCREEN PHOTOGRAPHIC DYE / TINT HELPER (NATIVE FULL RESOLUTION!)
     ------------------------------------------------------------------------ */
  const workCanvas = document.createElement('canvas');
  const workCtx = workCanvas.getContext('2d');

  function prepareStyledAsset(im, custom) {
    if (!im) return null;
    const hasTint = custom && custom.color;
    const hasFilter = custom && (
      (custom.hue && custom.hue !== 0) ||
      (custom.sat && custom.sat !== 100) ||
      (custom.bright && custom.bright !== 100)
    );
    if (!hasTint && !hasFilter) return im;

    const w = im.naturalWidth || im.width;
    const h = im.naturalHeight || im.height;
    workCanvas.width = w;
    workCanvas.height = h;
    workCtx.clearRect(0, 0, w, h);

    workCtx.save();
    workCtx.imageSmoothingEnabled = true;
    workCtx.imageSmoothingQuality = 'high';
    if (hasFilter) {
      workCtx.filter = `hue-rotate(${custom.hue || 0}deg) saturate(${custom.sat ?? 100}%) brightness(${custom.bright ?? 100}%)`;
    }
    workCtx.drawImage(im, 0, 0, w, h);
    workCtx.filter = 'none';

    if (hasTint) {
      workCtx.globalCompositeOperation = 'source-atop';
      workCtx.globalAlpha = 0.72;
      workCtx.fillStyle = custom.color;
      workCtx.fillRect(0, 0, w, h);

      workCtx.globalCompositeOperation = 'luminosity';
      workCtx.globalAlpha = 0.88;
      workCtx.drawImage(im, 0, 0, w, h);

      workCtx.globalCompositeOperation = 'multiply';
      workCtx.globalAlpha = 0.24;
      workCtx.fillStyle = custom.color;
      workCtx.fillRect(0, 0, w, h);

      workCtx.globalCompositeOperation = 'destination-in';
      workCtx.globalAlpha = 1.0;
      workCtx.drawImage(im, 0, 0, w, h);
    }
    workCtx.restore();
    return workCanvas;
  }

  /* ------------------------------------------------------------------------
     DRAW ULTRA-SHARP 2x HiDPI (1200x1800) STUDIO MODEL
     Zero downsampling! Single-pass draw when warp is identity!
     ------------------------------------------------------------------------ */
  const modelOffCanvas = document.createElement('canvas');
  modelOffCanvas.width = LOGICAL_W * EXPORT_SCALE;
  modelOffCanvas.height = LOGICAL_H * EXPORT_SCALE;
  const modelOffCtx = modelOffCanvas.getContext('2d');

  const hairMaskCanvas = document.createElement('canvas');
  hairMaskCanvas.width = LOGICAL_W * EXPORT_SCALE;
  hairMaskCanvas.height = LOGICAL_H * EXPORT_SCALE;
  const hairMaskCtx = hairMaskCanvas.getContext('2d');

  function drawSharpModel(ctx, im, evalWarp, skinTone, hairColor) {
    const hiW = LOGICAL_W * EXPORT_SCALE;
    const hiH = LOGICAL_H * EXPORT_SCALE;
    const needsSkin = skinTone && (skinTone.bright !== 1 || skinTone.sat !== 1 || skinTone.tintAlpha > 0.01);
    const needsHair = hairColor && hairColor.tint && hairColor.alpha > 0.01;

    let srcForDraw = im;
    if (needsSkin || needsHair) {
      modelOffCtx.clearRect(0, 0, hiW, hiH);
      modelOffCtx.save();
      modelOffCtx.imageSmoothingEnabled = true;
      modelOffCtx.imageSmoothingQuality = 'high';
      if (skinTone && (skinTone.bright !== 1 || skinTone.sat !== 1)) {
        modelOffCtx.filter = `brightness(${skinTone.bright}) saturate(${skinTone.sat})`;
      }
      modelOffCtx.drawImage(im, 0, 0, hiW, hiH);
      modelOffCtx.filter = 'none';

      if (skinTone && skinTone.tintAlpha > 0.01) {
        modelOffCtx.globalCompositeOperation = skinTone.bright < 0.99 ? 'multiply' : 'soft-light';
        modelOffCtx.fillStyle = skinTone.tint;
        modelOffCtx.globalAlpha = skinTone.tintAlpha;
        modelOffCtx.fillRect(0, 0, hiW, hiH);

        modelOffCtx.globalCompositeOperation = 'destination-in';
        modelOffCtx.globalAlpha = 1;
        modelOffCtx.drawImage(im, 0, 0, hiW, hiH);
      }

      if (needsHair) {
        hairMaskCtx.clearRect(0, 0, hiW, hiH);
        hairMaskCtx.save();
        hairMaskCtx.drawImage(im, 0, 0, hiW, hiH);
        hairMaskCtx.globalCompositeOperation = 'destination-out';
        hairMaskCtx.fillStyle = '#000';
        // Face oval cutout at 2x HiDPI (cx=600, cy=230, rx=52, ry=72)
        hairMaskCtx.beginPath();
        hairMaskCtx.ellipse(600, 230, 52, 72, 0, 0, Math.PI * 2);
        hairMaskCtx.fill();
        hairMaskCtx.beginPath();
        hairMaskCtx.ellipse(600, 360, 44, 56, 0, 0, Math.PI * 2);
        hairMaskCtx.fill();
        hairMaskCtx.fillRect(0, 460, hiW, hiH - 460);

        hairMaskCtx.globalCompositeOperation = 'source-in';
        hairMaskCtx.fillStyle = hairColor.tint;
        hairMaskCtx.fillRect(0, 70, hiW, 400);
        hairMaskCtx.restore();

        modelOffCtx.globalCompositeOperation = 'soft-light';
        modelOffCtx.globalAlpha = hairColor.alpha;
        modelOffCtx.drawImage(hairMaskCanvas, 0, 0);
        modelOffCtx.globalCompositeOperation = 'color';
        modelOffCtx.globalAlpha = hairColor.alpha * 0.45;
        modelOffCtx.drawImage(hairMaskCanvas, 0, 0);
      }
      modelOffCtx.restore();
      srcForDraw = modelOffCanvas;
    }

    // FAST RAZOR-SHARP SINGLE PASS when default Hourglass + neutral contour!
    if (evalWarp.isIdentity) {
      ctx.drawImage(srcForDraw, 0, 0, srcForDraw.width, srcForDraw.height, 0, 0, LOGICAL_W, LOGICAL_H);
      return;
    }

    // Smooth 2x HiDPI strip warp when user chooses Pear / Inverted / Column / Soft Curve
    const cx = LOGICAL_W / 2;
    const sw = srcForDraw.width;
    const sh = srcForDraw.height;
    const yRatio = sh / LOGICAL_H;
    const step = 2;
    for (let y = 36; y < 868; y += step) {
      const s = evalWarp(y + step * 0.5);
      const dw = LOGICAL_W * s;
      const dx = cx - dw / 2;
      ctx.drawImage(srcForDraw, 0, y * yRatio, sw, step * yRatio, dx, y, dw, step + 0.15);
    }
  }

  /* ------------------------------------------------------------------------
     PHOTOREALISTIC 2x HiDPI MAKEUP LAYER
     Verified coordinates on 1200x1800 models (in 600x900 logical space):
       Brows:  y=97.1, left (276..293), right (307..324)
       Eyes:   y=105.4, left (285, 105.4), right (315, 105.4)
       Ears:   y=114.9, left (266.5, 115), right (333.5, 115)
       Cheeks: y=117.5, left (280, 117.5), right (320, 117.5)
       Lips:   y=133.8, cx=300, lw=9.9, uh=3.7, lh=4.9
     ------------------------------------------------------------------------ */
  function drawBeautyMakeup(ctx, state, evalWarp) {
    const cx = 300;
    const eyeScale = evalWarp(105.4);
    const cheekScale = evalWarp(117.5);
    const lipScale = evalWarp(133.8);
    const mapX = (x, s) => cx + (x - cx) * s;

    // 1. CHEEK BLUSH
    const blush = B.blushColors.find(x => x.id === state.blush);
    if (blush && blush.hex !== 'transparent') {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      for (const side of [-1, 1]) {
        const bx = mapX(cx + side * 20.0, cheekScale);
        const by = 117.5;
        const g = ctx.createRadialGradient(bx, by, 1, bx, by, 13);
        g.addColorStop(0, blush.hex);
        g.addColorStop(0.55, blush.hex + '55');
        g.addColorStop(1, blush.hex + '00');
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.36;
        ctx.beginPath();
        ctx.ellipse(bx, by, 13, 8.6, side * -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. EYESHADOW & DOUYIN AEGYO-SAL SHIMMER
    const shadow = B.eyeshadows.find(x => x.id === state.eyeshadow);
    const eyeShape = B.eyeShapes.find(x => x.id === state.eyeShape) || B.eyeShapes[0];
    if (shadow && shadow.color !== 'transparent') {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      for (const side of [-1, 1]) {
        const ex = mapX(cx + side * 15.1, eyeScale);
        const ey = 103.9;
        const g = ctx.createRadialGradient(ex + side * 1.6, ey, 0.8, ex + side * 1.3, ey, 11.4);
        g.addColorStop(0, shadow.color);
        g.addColorStop(0.65, shadow.color + '66');
        g.addColorStop(1, shadow.color + '00');
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.50;
        ctx.beginPath();
        ctx.ellipse(ex + side * 1.3, ey, 11.5, 5.4, side * -0.12, 0, Math.PI * 2);
        ctx.fill();
      }
      if (shadow.shimmer) {
        ctx.globalCompositeOperation = 'screen';
        for (const side of [-1, 1]) {
          const ex = mapX(cx + side * 14.6, eyeScale);
          const g2 = ctx.createRadialGradient(ex, 103.5, 0.4, ex, 103.5, 5.4);
          g2.addColorStop(0, 'rgba(255,248,238,0.40)');
          g2.addColorStop(1, 'rgba(255,248,238,0)');
          ctx.fillStyle = g2;
          ctx.fillRect(ex - 6, 98, 12, 9);

          if (eyeShape.aegyo > 0.25) {
            const g3 = ctx.createRadialGradient(ex, 109.1, 0.4, ex, 109.1, 5.2);
            g3.addColorStop(0, `rgba(255,244,236,${eyeShape.aegyo * 0.48})`);
            g3.addColorStop(1, 'rgba(255,244,236,0)');
            ctx.fillStyle = g3;
            ctx.fillRect(ex - 6, 106, 12, 6);
          }
        }
      }
      ctx.restore();
    }

    // 3. IRIS COLOR LENS
    const eyeColor = B.eyeColors.find(x => x.id === state.eyeColor);
    if (eyeColor && eyeColor.id !== 'espresso') {
      ctx.save();
      for (const side of [-1, 1]) {
        const ix = mapX(cx + side * 15.1, eyeScale);
        const iy = 105.4;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ix, iy, 3.55, 3.1, 0, 0, Math.PI * 2);
        ctx.clip();

        ctx.globalCompositeOperation = 'color';
        const ig = ctx.createRadialGradient(ix, iy, 0.9, ix, iy, 3.7);
        ig.addColorStop(0, eyeColor.inner);
        ig.addColorStop(0.7, eyeColor.inner);
        ig.addColorStop(1, eyeColor.outer);
        ctx.fillStyle = ig;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(ix - 5, iy - 5, 10, 10);

        ctx.globalCompositeOperation = 'soft-light';
        ctx.globalAlpha = 0.50;
        ctx.fillRect(ix - 5, iy - 5, 10, 10);

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#141010';
        ctx.beginPath();
        ctx.arc(ix, iy, 1.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath();
        ctx.arc(ix - 1.1, iy - 0.95, 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 4. EYELASHES & WINGED LINER (Subtle crisp enhancement over real photographic lashes)
    const lashId = state.eyelash || 'natural';
    ctx.save();
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      const ex = mapX(cx + side * 15.1, eyeScale);
      const innerX = ex - side * 6.8;
      const outerX = ex + side * 7.2;
      const lidY = 104.2;
      const wingLen = (lashId === 'winged-liner' || lashId === 'cat-siren' || lashId === 'couture-drama')
        ? Math.min(4.2, eyeShape.wing * 0.72 + 1.0)
        : Math.min(2.2, eyeShape.wing * 0.38);

      ctx.strokeStyle = 'rgba(26, 18, 16, 0.44)';
      ctx.lineWidth = lashId === 'couture-drama' ? 1.1 : (lashId === 'hollywood-vol' ? 0.92 : 0.74);
      ctx.beginPath();
      ctx.moveTo(innerX, lidY + 0.7);
      ctx.quadraticCurveTo(ex, lidY - 1.1, outerX, lidY + 0.2);
      ctx.quadraticCurveTo(outerX + side * (wingLen * 0.55), lidY + 0.1, outerX + side * wingLen, lidY - Math.min(1.4, eyeShape.lift * 0.48));
      ctx.stroke();

      const count = lashId === 'douyin-spikes' ? 5 : (lashId === 'hollywood-vol' || lashId === 'couture-drama' ? 6 : 4);
      ctx.lineWidth = lashId === 'douyin-spikes' ? 0.58 : 0.46;
      ctx.strokeStyle = 'rgba(24, 17, 15, 0.42)';
      for (let i = 0; i < count; i++) {
        const t = 0.20 + (i / Math.max(1, count - 1)) * 0.76;
        const lx = innerX + (outerX - innerX) * t;
        const ly = lidY + 0.65 - Math.sin(t * Math.PI) * 1.15;
        let len = 1.2 + t * 0.95;
        if (lashId === 'douyin-spikes') len = 1.55 + Math.sin(t * Math.PI) * 0.85;
        if (lashId === 'cat-siren') len = 1.1 + t * 1.75;
        if (lashId === 'couture-drama') len = 1.7 + t * 1.2;
        const angle = -Math.PI / 2 + side * (0.28 + t * 0.76);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.cos(angle) * len, ly + Math.sin(angle) * len);
        ctx.stroke();
      }
      if (lashId === 'douyin-spikes' || lashId === 'doll-lower') {
        ctx.lineWidth = 0.44;
        ctx.strokeStyle = 'rgba(42, 30, 26, 0.30)';
        for (let i = 0; i < 3; i++) {
          const t = 0.42 + i * 0.20;
          const lx = innerX + (outerX - innerX) * t;
          ctx.beginPath();
          ctx.moveTo(lx, 107.6);
          ctx.lineTo(lx + side * 0.55, 109.1);
          ctx.stroke();
        }
      }
    }
    ctx.restore();

    // 5. EYEBROWS
    const brow = B.eyebrows.find(x => x.id === state.eyebrow) || B.eyebrows[0];
    const browCol = B.browColors.find(x => x.id === state.browColor) || B.browColors[0];
    const bAlpha = Math.max(0.10, Math.min(1, state.browOpacity ?? 0.65)) * 0.30;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = browCol.hex;
    ctx.globalAlpha = bAlpha;
    for (const side of [-1, 1]) {
      const startX = mapX(cx + side * 6.7, eyeScale);
      const peakX  = mapX(cx + side * 16.6, eyeScale);
      const endX   = mapX(cx + side * 24.0, eyeScale);
      const baseY  = 97.1;
      ctx.beginPath();
      ctx.moveTo(startX, baseY + 0.3);
      ctx.quadraticCurveTo(peakX, baseY - brow.arch * 0.56 - brow.thick * 0.36, endX, baseY + 0.85 - brow.tilt * 0.56);
      ctx.quadraticCurveTo(peakX, baseY - brow.arch * 0.56 + brow.thick * 0.32, startX, baseY + brow.thick * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 6. LIPS & LIPSTICK (Calibrated to y=133.8)
    const lipShape = B.lipShapes.find(x => x.id === state.lipShape) || B.lipShapes[0];
    const lipColObj = B.lipColors.find(x => x.id === state.lipColor) || B.lipColors[0];
    const lipHex = state.customLipHex || lipColObj.hex;
    const finish = state.lipFinish || 'gloss';

    const lw = 9.9 * lipShape.wScale * lipScale;
    const uh = 3.7 * lipShape.hScale;
    const lh = 4.9 * lipShape.hScale;
    const ly = 133.8;

    function traceLipPath() {
      ctx.beginPath();
      ctx.moveTo(cx - lw, ly);
      ctx.bezierCurveTo(cx - lw * 0.55, ly - uh * 1.15, cx - lw * 0.25, ly - uh * 1.25 * lipShape.bow, cx, ly - uh * 0.55);
      ctx.bezierCurveTo(cx + lw * 0.25, ly - uh * 1.25 * lipShape.bow, cx + lw * 0.55, ly - uh * 1.15, cx + lw, ly);
      ctx.bezierCurveTo(cx + lw * 0.65, ly + lh * 1.2, cx - lw * 0.65, ly + lh * 1.2, cx - lw, ly);
      ctx.closePath();
    }

    ctx.save();
    traceLipPath();
    ctx.clip();

    if (finish === 'gradient') {
      const g = ctx.createRadialGradient(cx, ly + 0.4, 1.3, cx, ly + 0.4, lw * 1.05);
      g.addColorStop(0, lipHex);
      g.addColorStop(0.55, lipHex + 'CC');
      g.addColorStop(1, lipHex + '22');
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = g;
      ctx.fillRect(cx - lw - 2, ly - uh - 2, lw * 2 + 4, uh + lh + 5);
    } else {
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = finish === 'sheer' ? 0.42 : (finish === 'matte' ? 0.82 : 0.68);
      ctx.fillStyle = lipHex;
      ctx.fillRect(cx - lw - 2, ly - uh - 2, lw * 2 + 4, uh + lh + 5);

      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = finish === 'matte' ? 0.25 : 0.45;
      ctx.fillRect(cx - lw - 2, ly - uh - 2, lw * 2 + 4, uh + lh + 5);
    }

    ctx.globalCompositeOperation = 'multiply';
    ctx.strokeStyle = 'rgba(65, 20, 24, 0.34)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(cx - lw * 0.82, ly + 0.2);
    ctx.quadraticCurveTo(cx, ly + 0.85, cx + lw * 0.82, ly + 0.2);
    ctx.stroke();

    if (finish === 'gloss' || finish === 'satin' || finish === 'gradient') {
      ctx.globalCompositeOperation = 'screen';
      const shineA = finish === 'gloss' ? 0.70 : (finish === 'gradient' ? 0.46 : 0.30);
      ctx.fillStyle = `rgba(255, 250, 250, ${shineA})`;
      ctx.beginPath();
      ctx.ellipse(cx - 2.3, ly + 2.4, 3.1, 1.15, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 2.7, ly + 2.2, 1.75, 0.78, 0.15, 0, Math.PI * 2);
      ctx.fill();
      if (finish === 'gloss') {
        ctx.fillStyle = 'rgba(255,255,255,0.60)';
        ctx.beginPath();
        ctx.ellipse(cx - 2.7, ly - 1.65, 1.75, 0.60, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 7. SIGNATURE BEAUTY MARKS
    if (state.beautyMark && state.beautyMark !== 'none') {
      ctx.save();
      ctx.fillStyle = 'rgba(42, 28, 24, 0.76)';
      const dot = (x, y, r) => {
        ctx.beginPath();
        ctx.arc(mapX(x, cheekScale), y, r, 0, Math.PI * 2);
        ctx.fill();
      };
      if (state.beautyMark === 'douyin-duo') {
        dot(278.8, 122.3, 0.85);
        dot(310.0, 139.3, 0.78);
      } else if (state.beautyMark === 'teardrop') {
        dot(319.5, 111.0, 0.85);
      } else if (state.beautyMark === 'cheek') {
        dot(277.0, 119.3, 0.95);
      }
      ctx.restore();
    }
  }

  /* ------------------------------------------------------------------------
     DELICATE COUTURE HAIR ORNAMENTS (Scaled to 0.865 crown)
     ------------------------------------------------------------------------ */
  function drawHairOrnament(ctx, state) {
    const hs = B.hairstyles.find(h => h.id === state.hairstyle);
    if (!hs || !hs.ornament || hs.ornament === 'none') return;
    ctx.save();
    ctx.shadowColor = 'rgba(20, 14, 12, 0.24)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;

    if (hs.ornament === 'floral-pin') {
      for (const [px, py, sc] of [[267, 74, 0.88], [261, 85, 0.68]]) {
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(sc, sc);
        ctx.fillStyle = '#FAF5EC';
        for (let i = 0; i < 5; i++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -4.6, 3.0, 4.9, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#D9B166';
        ctx.beginPath();
        ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (hs.ornament === 'satin-bow' || hs.ornament === 'noir-bow') {
      const col = hs.ornament === 'noir-bow' ? '#1E1B1F' : '#F7F1E6';
      const hi  = hs.ornament === 'noir-bow' ? '#3B3640' : '#FFFFFF';
      const bx = 300, by = 52;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(bx - 15, by, 15, 7.8, -0.22, 0, Math.PI * 2);
      ctx.ellipse(bx + 15, by, 15, 7.8, 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx - 3.5, by + 2.5);
      ctx.quadraticCurveTo(bx - 15, by + 17, bx - 18, by + 34);
      ctx.lineTo(bx - 11, by + 31);
      ctx.quadraticCurveTo(bx - 7.5, by + 15, bx - 1, by + 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx + 3.5, by + 2.5);
      ctx.quadraticCurveTo(bx + 15, by + 17, bx + 18, by + 34);
      ctx.lineTo(bx + 11, by + 31);
      ctx.quadraticCurveTo(bx + 7.5, by + 15, bx + 1, by + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = hi;
      ctx.beginPath();
      ctx.ellipse(bx, by, 5.2, 4.3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (hs.ornament === 'pearl-crown') {
      for (let i = -5; i <= 5; i++) {
        const t = i / 5;
        const px = 300 + t * 33;
        const py = 57 + t * t * 12;
        const r = 2.8 - Math.abs(t) * 0.95;
        const g = ctx.createRadialGradient(px - 0.8, py - 0.8, 0.25, px, py, r);
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(0.6, '#F4EDE2');
        g.addColorStop(1, '#C9BCA8');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (hs.ornament === 'gold-comb') {
      ctx.strokeStyle = '#DFB96C';
      ctx.fillStyle = '#E8C882';
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.arc(324, 74, 14, -0.9, 0.7);
      ctx.stroke();
      for (let a = -0.8; a <= 0.65; a += 0.35) {
        const lx = 324 + Math.cos(a) * 15;
        const ly = 74 + Math.sin(a) * 15;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 3.9, 1.9, a, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (hs.ornament === 'noir-beret') {
      const g = ctx.createLinearGradient(255, 32, 348, 78);
      g.addColorStop(0, '#302C32');
      g.addColorStop(0.55, '#1A181C');
      g.addColorStop(1, '#100E12');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(304, 56, 45, 19, 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#18161A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(305, 38);
      ctx.lineTo(309, 33);
      ctx.stroke();
    } else if (hs.ornament === 'ivory-band') {
      ctx.strokeStyle = '#F3ECE0';
      ctx.lineWidth = 7.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(300, 94, 40, -Math.PI * 0.80, -Math.PI * 0.20);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(300, 92, 40, -Math.PI * 0.72, -Math.PI * 0.28);
      ctx.stroke();
    } else if (hs.ornament === 'jade-pin') {
      ctx.strokeStyle = '#8DBCA9';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(259, 92);
      ctx.lineTo(341, 62);
      ctx.stroke();
      ctx.fillStyle = '#B8DED0';
      ctx.beginPath();
      ctx.arc(341, 62, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#DFC27A';
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.moveTo(341, 66);
      ctx.lineTo(341, 81);
      ctx.stroke();
      ctx.fillStyle = '#FAF5EC';
      ctx.beginPath();
      ctx.arc(341, 82, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     CALIBRATED GARMENT PLACEMENT — SINGLE-PASS RAZOR-SHARP DRAW!
     ------------------------------------------------------------------------ */
  const centroidCache = new WeakMap();

  function getImageCentroidX(im) {
    if (centroidCache.has(im)) return centroidCache.get(im);
    try {
      const sw = Math.min(64, im.naturalWidth || im.width);
      const sh = Math.min(96, im.naturalHeight || im.height);
      const c = document.createElement('canvas');
      c.width = sw;
      c.height = sh;
      const g = c.getContext('2d');
      g.drawImage(im, 0, 0, sw, sh);
      const d = g.getImageData(0, 0, sw, sh).data;
      let sumX = 0, cnt = 0;
      const y0 = Math.floor(sh * 0.15), y1 = Math.ceil(sh * 0.78);
      for (let y = y0; y < y1; y++) {
        for (let x = 0; x < sw; x++) {
          if (d[(y * sw + x) * 4 + 3] > 60) {
            sumX += x + 0.5;
            cnt++;
          }
        }
      }
      const frac = cnt > 10 ? (sumX / cnt) / sw : 0.5;
      const clamped = Math.max(0.43, Math.min(0.57, frac));
      centroidCache.set(im, clamped);
      return clamped;
    } catch {
      return 0.5;
    }
  }

  function computeGarmentBox(slot, item, im, state) {
    const ar = (im.naturalWidth || im.width) / Math.max(1, (im.naturalHeight || im.height));
    const custom = (state.custom && state.custom[slot]) || {};
    const userScale = custom.scale || 1.0;
    const userOffY = custom.offsetY || 0;
    const sub = (item.sub || '').toLowerCase();
    const name = (item.name || '').toLowerCase();

    let topY = 186, targetH = 315, minW = 132, maxW = 232;

    if (slot === 'dress') {
      topY = 184;
      if (sub.includes('maxi') || name.includes('gown') || name.includes('maxi') || name.includes('mermaid')) {
        targetH = 666;
        minW = 148;
        maxW = 258;
      } else if (sub.includes('midi') || name.includes('midi') || name.includes('cheongsam') || name.includes('qipao') || name.includes('tea')) {
        targetH = 472;
        minW = 140;
        maxW = 230;
      } else {
        targetH = 314;
        minW = 136;
        maxW = 208;
      }
      if (name.includes('off-shoulder')) {
        topY = 192;
        targetH -= 8;
      } else if (name.includes('strapless')) {
        topY = 208;
        targetH -= 22;
      } else if (name.includes('tweed') || name.includes('shift') || name.includes('qipao') || name.includes('cheongsam') || name.includes('áo dài') || name.includes('mandarin') || name.includes('blazer') || name.includes('polo') || name.includes('boatneck') || name.includes('sailor') || name.includes('trench') || name.includes('shirt')) {
        topY = 175;
        targetH += 10;
      }
    } else if (slot === 'top') {
      const hasSleeves = ar > 0.82 || sub.includes('jacket') || sub.includes('blazer') || sub.includes('shirt') || sub.includes('knit') || sub.includes('off-shoulder') || name.includes('sleeve') || name.includes('bomber') || name.includes('sweater');
      topY = 184;
      if (sub.includes('jacket') || sub.includes('blazer') || name.includes('bomber') || name.includes('sweater')) {
        targetH = 206;
        minW = 166;
        maxW = 216;
      } else if (hasSleeves) {
        targetH = state.tuckTop ? 164 : 192;
        minW = 158;
        maxW = 208;
      } else {
        targetH = state.tuckTop ? 156 : 184;
        minW = 114;
        maxW = 152;
      }
      if (name.includes('halter') || name.includes('mandarin')) {
        topY = 174;
        targetH += 10;
      }
    } else if (slot === 'bottom') {
      topY = 314;
      if (sub.includes('mini')) {
        targetH = 158;
        minW = 122;
        maxW = 166;
      } else if (sub.includes('shorts')) {
        targetH = 138;
        minW = 120;
        maxW = 154;
      } else if (sub.includes('midi')) {
        targetH = 330;
        minW = 130;
        maxW = 194;
      } else if (sub.includes('maxi')) {
        targetH = 526;
        minW = 138;
        maxW = 216;
      } else {
        targetH = 534;
        minW = 128;
        maxW = 184;
      }
    }

    let w = targetH * ar;
    w = Math.max(minW, Math.min(maxW, w));
    const h = targetH * userScale;
    w = w * userScale;
    const cxFrac = getImageCentroidX(im);
    return {
      cx: 300,
      cxFrac,
      y: topY + userOffY,
      w,
      h
    };
  }

  function drawSharpGarment(ctx, slot, item, im, state, evalWarp) {
    const styled = prepareStyledAsset(im, state.custom && state.custom[slot]);
    if (!styled) return;
    const box = computeGarmentBox(slot, item, im, state);
    const sw = styled.naturalWidth || styled.width;
    const sh = styled.naturalHeight || styled.height;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.shadowColor = 'rgba(24, 18, 14, 0.18)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3.5;

    // ZERO-BLUR SINGLE-PASS DRAW on native Hourglass!
    if (evalWarp.isIdentity) {
      const dx = box.cx - box.w * box.cxFrac;
      ctx.drawImage(styled, 0, 0, sw, sh, dx, box.y, box.w, box.h);
      ctx.restore();
      return;
    }

    // Crisp HiDPI strip warp when non-default body shape is chosen
    const step = 4;
    for (let dy = 0; dy < box.h; dy += step) {
      const yPos = box.y + dy;
      const frac = dy / box.h;
      const sy = frac * sh;
      const sH = Math.min(sh - sy, (step / box.h) * sh);
      if (sH <= 0.1) continue;
      const wScale = evalWarp(yPos + step * 0.5);
      const dw = box.w * wScale;
      const dx = box.cx - dw * box.cxFrac;
      ctx.drawImage(styled, 0, sy, sw, sH, dx, yPos, dw, step + 0.15);
    }
    ctx.restore();
  }

  function drawShoesOnModel(ctx, item, im, state) {
    const styled = prepareStyledAsset(im, state.custom && state.custom.shoe);
    if (!styled) return;
    const custom = (state.custom && state.custom.shoe) || {};
    const userScale = custom.scale || 1.0;
    const userOffY = custom.offsetY || 0;
    const sub = (item.sub || '').toLowerCase();
    const isBoot = sub.includes('boot');
    const sw = styled.naturalWidth || styled.width;
    const sh = styled.naturalHeight || styled.height;
    const ar = sw / Math.max(1, sh);

    const targetW = (isBoot ? 112 : 110) * userScale;
    const targetH = Math.min(isBoot ? 142 : 82, targetW / ar);
    const dx = 301 - targetW / 2;
    const dy = (858 - targetH) + userOffY;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = 'rgba(28, 22, 18, 0.16)';
    ctx.beginPath();
    ctx.ellipse(300, 855 + userOffY, targetW * 0.46, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'rgba(24, 18, 14, 0.22)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    ctx.drawImage(styled, 0, 0, sw, sh, dx, dy, targetW, targetH);
    ctx.restore();
  }

  function drawNecklaceOnModel(ctx, item, im, state, evalWarp) {
    const styled = prepareStyledAsset(im, state.custom && state.custom.necklace);
    if (!styled) return;
    const custom = (state.custom && state.custom.necklace) || {};
    const userScale = custom.scale || 1.0;
    const userOffY = custom.offsetY || 0;
    const sw = styled.naturalWidth || styled.width;
    const sh = styled.naturalHeight || styled.height;
    const ar = sw / Math.max(1, sh);
    const sub = (item.sub || '').toLowerCase();

    const maxW = (sub.includes('collar') || sub.includes('choker') ? 48 : 54) * userScale;
    let w = maxW;
    let h = w / ar;
    if (h > 58 * userScale) {
      h = 58 * userScale;
      w = h * ar;
    }
    const y = (sub.includes('choker') || sub.includes('collar') ? 164 : 168) + userOffY;
    const dx = 300 - w / 2;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.shadowColor = 'rgba(28, 20, 14, 0.22)';
    ctx.shadowBlur = 3.5;
    ctx.shadowOffsetY = 1.5;
    ctx.drawImage(styled, 0, 0, sw, sh, dx, y, w, h);
    ctx.restore();
  }

  function drawEarringsOnModel(ctx, item, im, state, evalWarp) {
    const styled = prepareStyledAsset(im, state.custom && state.custom.earring);
    if (!styled) return;
    const custom = (state.custom && state.custom.earring) || {};
    const userScale = custom.scale || 1.0;
    const userOffY = custom.offsetY || 0;
    const sw = styled.naturalWidth || styled.width;
    const sh = styled.naturalHeight || styled.height;
    const halfW = sw / 2;

    const sub = (item.sub || '').toLowerCase();
    const name = (item.name || '').toLowerCase();
    const isStud = name.includes('stud') || name.includes('cuff');
    const isLong = sub.includes('chandelier') || name.includes('long') || name.includes('cascade') || name.includes('tassel') || name.includes('thread');

    const drawH = (isStud ? 12.5 : (isLong ? 30 : 20.5)) * userScale;
    const drawW = drawH * (halfW / Math.max(1, sh));

    const cheekS = evalWarp(117.5);
    const earLX = 300 - 33.5 * cheekS;
    const earRX = 300 + 33.5 * cheekS;
    const earY = (isStud ? 113.0 : 114.5) + userOffY;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.shadowColor = 'rgba(20, 14, 10, 0.26)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1.2;
    ctx.drawImage(styled, 0, 0, halfW, sh, earLX - drawW / 2, earY, drawW, drawH);
    ctx.drawImage(styled, halfW, 0, halfW, sh, earRX - drawW / 2, earY, drawW, drawH);
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     RENDER BACKDROP
     ------------------------------------------------------------------------ */
  function drawBackdrop(ctx, state) {
    const bp = B.backdrops.find(b => b.id === state.backdrop) || B.backdrops[0];
    const g = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    g.addColorStop(0, bp.c1);
    g.addColorStop(0.68, bp.c2);
    g.addColorStop(1, bp.c3);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    const rad = ctx.createRadialGradient(300, 320, 40, 300, 360, 420);
    rad.addColorStop(0, bp.dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.45)');
    rad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    ctx.strokeStyle = bp.dark ? 'rgba(255,255,255,0.08)' : 'rgba(130,112,92,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 856);
    ctx.lineTo(560, 856);
    ctx.stroke();

    ctx.save();
    ctx.fillStyle = bp.dark ? 'rgba(255,250,242,0.22)' : 'rgba(92,83,74,0.28)';
    ctx.font = '500 11px "Didot", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('b a b e q e e n   ·   a t e l i e r', 300, 882);
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     MAIN ENTRY 1: RENDER ULTRA-SHARP PHOTOREALISTIC MODEL TRY-ON
     ------------------------------------------------------------------------ */
  function renderModelCanvas(canvas, state, customItems) {
    if (!canvas) return;
    const dpr = EXPORT_SCALE;
    if (canvas.width !== LOGICAL_W * dpr || canvas.height !== LOGICAL_H * dpr) {
      canvas.width = LOGICAL_W * dpr;
      canvas.height = LOGICAL_H * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    drawBackdrop(ctx, state);

    const modelObj = B.models.find(m => m.id === state.modelId) || B.models[0];
    const modelImg = getImage(modelObj.src);
    const evalWarp = buildWarpEvaluator(state);
    const skinTone = B.skinTones.find(s => s.id === state.skinTone) || B.skinTones[0];
    const hairColor = B.hairColors.find(h => h.id === state.hairColor) || B.hairColors[0];

    ctx.save();
    ctx.fillStyle = 'rgba(28, 22, 16, 0.13)';
    ctx.beginPath();
    ctx.ellipse(300, 855, 58, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (modelImg) {
      drawSharpModel(ctx, modelImg, evalWarp, skinTone, hairColor);
      drawBeautyMakeup(ctx, state, evalWarp);
      drawHairOrnament(ctx, state);
    }

    const shoeItem = findItem('shoes', state.shoe, customItems);
    if (shoeItem) {
      const im = getImage(getItemSrc(shoeItem));
      if (im) drawShoesOnModel(ctx, shoeItem, im, state);
    }

    if (state.dress) {
      const dressItem = findItem('dresses', state.dress, customItems);
      if (dressItem) {
        const im = getImage(getItemSrc(dressItem));
        if (im) drawSharpGarment(ctx, 'dress', dressItem, im, state, evalWarp);
      }
    } else {
      const topItem = findItem('tops', state.top, customItems);
      const botItem = findItem('bottoms', state.bottom, customItems);
      const topIm = topItem ? getImage(getItemSrc(topItem)) : null;
      const botIm = botItem ? getImage(getItemSrc(botItem)) : null;

      if (state.tuckTop) {
        if (topItem && topIm) drawSharpGarment(ctx, 'top', topItem, topIm, state, evalWarp);
        if (botItem && botIm) drawSharpGarment(ctx, 'bottom', botItem, botIm, state, evalWarp);
      } else {
        if (botItem && botIm) drawSharpGarment(ctx, 'bottom', botItem, botIm, state, evalWarp);
        if (topItem && topIm) drawSharpGarment(ctx, 'top', topItem, topIm, state, evalWarp);
      }
    }

    const neckItem = findItem('necklaces', state.necklace, customItems);
    if (neckItem) {
      const im = getImage(getItemSrc(neckItem));
      if (im) drawNecklaceOnModel(ctx, neckItem, im, state, evalWarp);
    }

    const earItem = findItem('earrings', state.earring, customItems);
    if (earItem) {
      const im = getImage(getItemSrc(earItem));
      if (im) drawEarringsOnModel(ctx, earItem, im, state, evalWarp);
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     MAIN ENTRY 2: INDYX / ACLOSET / GETWARDROBE INTERACTIVE FLAT-LAY BOARD
     ------------------------------------------------------------------------ */
  function getDefaultBoardLayout(state, preset) {
    const p = preset || 'collage';
    if (p === 'grid') {
      return {
        muse:     { x: 462, y: 196, scale: 0.90, rot: 0, z: 1 },
        dress:    { x: 205, y: 472, scale: 1.04, rot: 0, z: 3 },
        top:      { x: 195, y: 280, scale: 1.00, rot: 0, z: 3 },
        bottom:   { x: 195, y: 620, scale: 1.00, rot: 0, z: 2 },
        earring:  { x: 458, y: 392, scale: 1.00, rot: 0, z: 4 },
        necklace: { x: 458, y: 542, scale: 1.00, rot: 0, z: 4 },
        shoe:     { x: 452, y: 735, scale: 1.00, rot: 0, z: 5 }
      };
    }
    if (p === 'magazine') {
      return {
        muse:     { x: 152, y: 202, scale: 0.90, rot: -2.5, z: 1 },
        dress:    { x: 356, y: 486, scale: 1.10, rot: 0, z: 3 },
        top:      { x: 382, y: 278, scale: 1.02, rot: 1.5, z: 4 },
        bottom:   { x: 368, y: 615, scale: 1.02, rot: -1, z: 3 },
        earring:  { x: 148, y: 412, scale: 1.00, rot: 0, z: 5 },
        necklace: { x: 156, y: 558, scale: 1.00, rot: 0, z: 5 },
        shoe:     { x: 170, y: 744, scale: 1.06, rot: -4, z: 6 }
      };
    }
    return {
      muse:     { x: 456, y: 198, scale: 0.90, rot: 2.2, z: 1 },
      dress:    { x: 215, y: 482, scale: 1.10, rot: 0, z: 3 },
      top:      { x: 210, y: 270, scale: 1.04, rot: -1.5, z: 4 },
      bottom:   { x: 216, y: 612, scale: 1.04, rot: 1.0, z: 3 },
      earring:  { x: 456, y: 396, scale: 1.02, rot: 0, z: 5 },
      necklace: { x: 456, y: 544, scale: 1.02, rot: 0, z: 5 },
      shoe:     { x: 446, y: 742, scale: 1.06, rot: -3.0, z: 6 }
    };
  }

  function getBoardItems(state, customItems, boardState) {
    const layout = boardState.positions || getDefaultBoardLayout(state, boardState.preset);
    const pieces = [];

    if (boardState.showMuse !== false) {
      const m = B.models.find(x => x.id === state.modelId) || B.models[0];
      pieces.push({
        key: 'muse',
        label: m.name,
        src: m.src,
        isMuseCard: true,
        baseW: 168,
        baseH: 210,
        ...(layout.muse || { x: 456, y: 198, scale: 0.90, rot: 2, z: 1 })
      });
    }

    if (state.dress) {
      const it = findItem('dresses', state.dress, customItems);
      if (it) pieces.push({ key: 'dress', slot: 'dress', label: it.name, src: getItemSrc(it), baseW: 320, baseH: 590, ...(layout.dress || {}) });
    } else {
      const top = findItem('tops', state.top, customItems);
      const bot = findItem('bottoms', state.bottom, customItems);
      if (top) pieces.push({ key: 'top', slot: 'top', label: top.name, src: getItemSrc(top), baseW: 270, baseH: 295, ...(layout.top || {}) });
      if (bot) pieces.push({ key: 'bottom', slot: 'bottom', label: bot.name, src: getItemSrc(bot), baseW: 275, baseH: 410, ...(layout.bottom || {}) });
    }

    const er = findItem('earrings', state.earring, customItems);
    if (er) pieces.push({ key: 'earring', slot: 'earring', label: er.name, src: getItemSrc(er), baseW: 155, baseH: 118, ...(layout.earring || {}) });

    const nk = findItem('necklaces', state.necklace, customItems);
    if (nk) pieces.push({ key: 'necklace', slot: 'necklace', label: nk.name, src: getItemSrc(nk), baseW: 168, baseH: 155, ...(layout.necklace || {}) });

    const sh = findItem('shoes', state.shoe, customItems);
    if (sh) pieces.push({ key: 'shoe', slot: 'shoe', label: sh.name, src: getItemSrc(sh), baseW: 215, baseH: 165, ...(layout.shoe || {}) });

    pieces.sort((a, b) => (a.z || 0) - (b.z || 0));
    return pieces;
  }

  function renderFlatLayCanvas(canvas, state, customItems, boardState, selectedKey) {
    if (!canvas) return [];
    const dpr = EXPORT_SCALE;
    if (canvas.width !== LOGICAL_W * dpr || canvas.height !== LOGICAL_H * dpr) {
      canvas.width = LOGICAL_W * dpr;
      canvas.height = LOGICAL_H * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    const bp = B.backdrops.find(b => b.id === state.backdrop) || B.backdrops[0];
    const g = ctx.createLinearGradient(0, 0, LOGICAL_W, LOGICAL_H);
    g.addColorStop(0, bp.c1);
    g.addColorStop(1, bp.c2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    ctx.strokeStyle = bp.dark ? 'rgba(255,255,255,0.12)' : 'rgba(130,112,92,0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 20, LOGICAL_W - 40, LOGICAL_H - 40);

    ctx.fillStyle = bp.dark ? 'rgba(255,248,238,0.65)' : 'rgba(27,24,21,0.72)';
    ctx.font = 'italic 26px "Didot", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('OOTD', 38, 60);

    ctx.fillStyle = bp.dark ? 'rgba(255,248,238,0.35)' : 'rgba(92,83,74,0.52)';
    ctx.font = '500 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('BABEQEEN · CURATED FLAT-LAY', LOGICAL_W - 38, 55);

    const pieces = getBoardItems(state, customItems, boardState);
    const hitBoxes = [];

    for (const p of pieces) {
      const im = getImage(p.src);
      if (!im) continue;
      const styled = p.slot ? prepareStyledAsset(im, state.custom && state.custom[p.slot]) : im;
      const sw = styled.naturalWidth || styled.width;
      const sh = styled.naturalHeight || styled.height;

      let dw, dh;
      if (p.isMuseCard) {
        dw = p.baseW * (p.scale || 1);
        dh = p.baseH * (p.scale || 1);
      } else {
        const fit = Math.min(p.baseW / sw, p.baseH / sh) * (p.scale || 1);
        dw = sw * fit;
        dh = sh * fit;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(((p.rot || 0) * Math.PI) / 180);

      if (p.isMuseCard) {
        ctx.shadowColor = 'rgba(27,24,21,0.16)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-dw / 2 - 7, -dh / 2 - 7, dw + 14, dh + 28);
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#F3EFE8';
        ctx.fillRect(-dw / 2, -dh / 2, dw, dh);
        // Crop upper portrait from native 1200x1800 studio model (face + swan neck + collarbones!)
        const sx = sw * 0.315;
        const sy = sh * 0.038;
        const cw = sw * 0.37;
        const ch = cw * (dh / dw);
        ctx.drawImage(im, sx, sy, cw, ch, -dw / 2, -dh / 2, dw, dh);
        ctx.fillStyle = '#5C534A';
        ctx.font = '500 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.label.toUpperCase(), 0, dh / 2 + 14);
      } else {
        ctx.shadowColor = 'rgba(24, 18, 14, 0.18)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        ctx.drawImage(styled, 0, 0, sw, sh, -dw / 2, -dh / 2, dw, dh);
      }

      if (selectedKey && selectedKey === p.key) {
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#B48A54';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(-dw / 2 - 6, -dh / 2 - 6, dw + 12, dh + 12);
        ctx.setLineDash([]);
      }
      ctx.restore();

      hitBoxes.push({ key: p.key, x: p.x, y: p.y, w: dw, h: dh, label: p.label });
    }

    ctx.restore();
    return hitBoxes;
  }

  /* ------------------------------------------------------------------------
     HIGH-RES PNG EXPORT (1200x1800 PNG)
     ------------------------------------------------------------------------ */
  async function exportStagePNG(state, customItems, stageMode, boardState) {
    const urls = [];
    const m = B.models.find(x => x.id === state.modelId) || B.models[0];
    urls.push(m.src);
    ['dress', 'top', 'bottom', 'earring', 'necklace', 'shoe'].forEach(slot => {
      const cat = slot === 'dress' ? 'dresses' : slot + 's';
      const it = findItem(cat, state[slot], customItems);
      if (it) urls.push(getItemSrc(it));
    });
    await Promise.all(urls.map(loadImageAsync));

    const out = document.createElement('canvas');
    out.width = LOGICAL_W * EXPORT_SCALE;
    out.height = LOGICAL_H * EXPORT_SCALE;
    if (stageMode === 'board') {
      renderFlatLayCanvas(out, state, customItems, boardState, null);
    } else {
      renderModelCanvas(out, state, customItems);
    }
    return out.toDataURL('image/png');
  }

  /* ------------------------------------------------------------------------
     CLIENT-SIDE BACKGROUND REMOVER FOR "+ ADD PIECE"
     ------------------------------------------------------------------------ */
  function extractUploadedGarment(file, tolerance = 34) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const im = new Image();
        im.onerror = reject;
        im.onload = () => {
          const maxDim = 640;
          const sc = Math.min(1, maxDim / Math.max(im.width, im.height));
          const w = Math.max(1, Math.round(im.width * sc));
          const h = Math.max(1, Math.round(im.height * sc));
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          ctx.drawImage(im, 0, 0, w, h);
          const imgData = ctx.getImageData(0, 0, w, h);
          const d = imgData.data;

          const sample = (x, y) => {
            const idx = (y * w + x) * 4;
            return [d[idx], d[idx + 1], d[idx + 2]];
          };
          const bg = sample(1, 1);
          const visited = new Uint8Array(w * h);
          const queue = new Int32Array(w * h);
          let head = 0, tail = 0;

          const isBg = (idx) => {
            const r = d[idx], g = d[idx + 1], b = d[idx + 2];
            const diff = Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]);
            return diff < tolerance * 3;
          };

          const push = (x, y) => {
            const p = y * w + x;
            if (!visited[p] && isBg(p * 4)) {
              visited[p] = 1;
              queue[tail++] = p;
            }
          };
          for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
          for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }

          while (head < tail) {
            const p = queue[head++];
            d[p * 4 + 3] = 0;
            const x = p % w;
            const y = (p - x) / w;
            if (x > 0) push(x - 1, y);
            if (x < w - 1) push(x + 1, y);
            if (y > 0) push(x, y - 1);
            if (y < h - 1) push(x, y + 1);
          }

          ctx.putImageData(imgData, 0, 0);

          let minX = w, minY = h, maxX = 0, maxY = 0;
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              if (d[(y * w + x) * 4 + 3] > 20) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
              }
            }
          }
          if (maxX <= minX || maxY <= minY) {
            return resolve(c.toDataURL('image/png'));
          }
          const cw = maxX - minX + 1;
          const ch = maxY - minY + 1;
          const out = document.createElement('canvas');
          out.width = cw + 8;
          out.height = ch + 8;
          out.getContext('2d').drawImage(c, minX, minY, cw, ch, 4, 4, cw, ch);
          resolve(out.toDataURL('image/png'));
        };
        im.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.BABEQEEN_RENDERER = {
    LOGICAL_W,
    LOGICAL_H,
    setOnAssetLoaded,
    renderModelCanvas,
    renderFlatLayCanvas,
    getDefaultBoardLayout,
    exportStagePNG,
    extractUploadedGarment
  };
})();
