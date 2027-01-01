/* ==========================================================================
   BABEQEEN — Photorealistic Couture Studio & Indyx Flat-Lay Board Controller
   - 5 Photorealistic Reference Studio Models + Real-Time Body-Shape Warping
   - Granular Face & Makeup Controls (Body, Face, Skin, Brows, Eyes, Lashes,
     Lips, Lipstick Shades & Finishes, Blush, Beauty Marks, Hair)
   - 260 Real Photographic Wardrobe Cutouts + "+ Add My Piece" Photo Uploader
   - Dual Stage Mode: Photorealistic Model Try-On & Interactive Flat-Lay Board
   - Live Photographic Dye, Color Grade & Garment Fit Tailoring
   - Undo/Redo, Lookbook Persistence (localStorage), HD 1200x1800 PNG Export
   ========================================================================== */

(function () {
  const B = window.BABEQEEN_BEAUTY;
  const W = window.BABEQEEN_WARDROBE;
  const R = window.BABEQEEN_RENDERER;

  const STORAGE_KEY = 'babeqeen_lookbook_v2';

  const DEFAULT_STATE = {
    modelId: 'douyin',
    bodyShape: 'hourglass',
    faceShape: 'heart',
    skinTone: 'porcelain',
    hairstyle: 'douyin-bob',
    hairColor: 'espresso',
    eyebrow: 'natural-arch',
    browColor: 'espresso',
    browOpacity: 0.65,
    eyeShape: 'douyin-doll',
    eyeColor: 'espresso',
    eyeshadow: 'rose-petal',
    eyelash: 'natural',
    lipShape: 'heart-pout',
    lipColor: 'rose-tea',
    customLipHex: null,
    lipFinish: 'gloss',
    blush: 'petal',
    beautyMark: 'douyin-duo',
    dress: 'dr-13',
    top: null,
    bottom: null,
    tuckTop: true,
    earring: 'er-01',
    necklace: 'nk-01',
    shoe: 'sh-17',
    backdrop: 'atelier',
    custom: {
      dress: null,
      top: null,
      bottom: null,
      earring: null,
      necklace: null,
      shoe: null
    }
  };

  let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
  let historyPast = [];
  let historyFuture = [];

  // User-uploaded custom garments (Indyx / Acloset digitizer)
  const customItems = {
    dresses: [],
    tops: [],
    bottoms: [],
    earrings: [],
    necklaces: [],
    shoes: []
  };

  // Interactive Flat-Lay Board state
  const boardState = {
    preset: 'collage',
    showMuse: true,
    positions: null,
    selectedKey: null,
    hitBoxes: []
  };

  const ui = {
    stageMode: 'model',      // 'model' | 'board'
    tab: 'dresses',          // beauty | dresses | tops | bottoms | earrings | necklaces | shoes | atelier | lookbook
    beautySub: 'body',       // body | face | skin | brows | eyes | lashes | lips | lipstick | hair
    atelierSlot: 'dress',    // dress | top | bottom | earring | necklace | shoe
    filter: 'All',
    search: '',
    zoom: 'full',            // full | half | beauty
    craftOpen: false
  };

  function cloneState(s) {
    return JSON.parse(JSON.stringify(s));
  }

  function ensureBoardPositions() {
    if (!boardState.positions) {
      boardState.positions = R.getDefaultBoardLayout(state, boardState.preset);
    }
  }

  function commitChange(mutator, toastMsg) {
    historyPast.push(cloneState(state));
    if (historyPast.length > 40) historyPast.shift();
    historyFuture = [];
    mutator(state);
    renderAll();
    if (toastMsg) showToast(toastMsg);
  }

  function undo() {
    if (!historyPast.length) return;
    historyFuture.push(cloneState(state));
    state = historyPast.pop();
    renderAll();
    showToast('Undid last styling step');
  }

  function redo() {
    if (!historyFuture.length) return;
    historyPast.push(cloneState(state));
    state = historyFuture.pop();
    renderAll();
    showToast('Redid styling step');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('atelier-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function getAllItems(cat) {
    return [...(customItems[cat] || []), ...(W[cat] || [])];
  }

  function findItem(cat, id) {
    if (!id) return null;
    return getAllItems(cat).find(x => x.id === id) || null;
  }

  function getItemSrc(item) {
    return item.customSrc || ('assets/items/' + item.id + '.webp');
  }

  /* ------------------------------------------------------------------------
     STAGE RENDERING (MODEL TRY-ON & FLAT-LAY BOARD)
     ------------------------------------------------------------------------ */
  let rafScheduled = false;
  function scheduleCanvasDraw() {
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(() => {
      rafScheduled = false;
      drawStageCanvas();
    });
  }

  function drawStageCanvas() {
    const canvas = document.getElementById('atelier-stage-canvas');
    if (!canvas) return;
    if (ui.stageMode === 'board') {
      ensureBoardPositions();
      boardState.hitBoxes = R.renderFlatLayCanvas(canvas, state, customItems, boardState, boardState.selectedKey);
    } else {
      R.renderModelCanvas(canvas, state, customItems);
    }
  }

  R.setOnAssetLoaded(() => scheduleCanvasDraw());

  function renderStage() {
    const backdrop = B.backdrops.find(b => b.id === state.backdrop) || B.backdrops[0];
    const vp = document.getElementById('model-viewport');
    const wrap = document.getElementById('model-stage-wrapper');
    if (vp) {
      vp.style.background = backdrop.bg;
      vp.classList.toggle('board-mode', ui.stageMode === 'board');
    }
    if (wrap) {
      const z = ui.stageMode === 'board' ? 'full' : ui.zoom;
      wrap.className = 'model-svg-wrapper zoom-' + z;
    }

    // Stage View toggles
    document.querySelectorAll('.stage-view-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.stage === ui.stageMode);
    });
    const camSw = document.getElementById('camera-switch');
    const brdSw = document.getElementById('board-switch');
    if (camSw) camSw.style.display = ui.stageMode === 'model' ? 'inline-flex' : 'none';
    if (brdSw) brdSw.style.display = ui.stageMode === 'board' ? 'inline-flex' : 'none';

    document.querySelectorAll('.cam-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.zoom === ui.zoom);
    });
    document.querySelectorAll('.board-preset-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.preset === boardState.preset);
    });

    // Quick stage buttons
    const tuckBtn = document.getElementById('btn-tuck-toggle');
    if (tuckBtn) {
      const showingSeparates = ui.stageMode === 'model' && !state.dress && state.top && state.bottom;
      tuckBtn.style.display = showingSeparates ? 'inline-flex' : 'none';
      tuckBtn.classList.toggle('active', state.tuckTop);
      tuckBtn.textContent = state.tuckTop ? 'Top: Tucked' : 'Top: Untucked';
    }
    const museBtn = document.getElementById('btn-board-muse');
    if (museBtn) {
      museBtn.style.display = ui.stageMode === 'board' ? 'inline-flex' : 'none';
      museBtn.classList.toggle('active', boardState.showMuse);
      museBtn.textContent = boardState.showMuse ? 'Muse Card: On' : 'Muse Card: Off';
    }

    // Floating Flat-Lay Piece Controls Bar
    const bar = document.getElementById('board-item-bar');
    const selLabel = document.getElementById('board-sel-label');
    if (bar) {
      const showBar = ui.stageMode === 'board' && Boolean(boardState.selectedKey);
      bar.style.display = showBar ? 'flex' : 'none';
      if (showBar && selLabel) {
        const hb = boardState.hitBoxes.find(h => h.key === boardState.selectedKey);
        selLabel.textContent = (hb && hb.label) || boardState.selectedKey;
      }
    }

    // Backdrop dots
    const bpEl = document.getElementById('backdrop-pills');
    if (bpEl) {
      bpEl.innerHTML = B.backdrops.map(b => `
        <button class="backdrop-dot ${state.backdrop === b.id ? 'active' : ''}"
                data-backdrop="${b.id}"
                title="${b.name}"
                style="background:${b.swatch};"></button>
      `).join('');
    }

    // Wearing summary pill
    const summaryEl = document.getElementById('wearing-summary-text');
    if (summaryEl) {
      const parts = [];
      if (state.dress) {
        const d = findItem('dresses', state.dress);
        if (d) parts.push(d.name);
      } else {
        const t = findItem('tops', state.top);
        const bt = findItem('bottoms', state.bottom);
        if (t) parts.push(t.name);
        if (bt) parts.push(bt.name);
      }
      if (!parts.length) parts.push('Studio Base Muse');
      summaryEl.textContent = parts.join(' + ');
    }

    // Update rail counts (reflects any user-uploaded pieces)
    ['dresses', 'tops', 'bottoms', 'earrings', 'necklaces', 'shoes'].forEach(cat => {
      const badge = document.querySelector(`.rail-count[data-count="${cat}"]`);
      if (badge) badge.textContent = getAllItems(cat).length;
    });

    // Undo/Redo disabled states
    const uBtn = document.getElementById('btn-undo');
    const rBtn = document.getElementById('btn-redo');
    if (uBtn) uBtn.disabled = historyPast.length === 0;
    if (rBtn) rBtn.disabled = historyFuture.length === 0;

    drawStageCanvas();
    renderCraftDrawer();
  }

  /* ------------------------------------------------------------------------
     CRAFT & FIT ADVISOR DRAWER
     ------------------------------------------------------------------------ */
  function renderCraftDrawer() {
    const drawer = document.getElementById('craft-drawer');
    const btn = document.getElementById('btn-craft-notes');
    if (!drawer) return;
    drawer.classList.toggle('open', ui.craftOpen);
    if (btn) btn.classList.toggle('active', ui.craftOpen);
    if (!ui.craftOpen) return;

    const body = B.bodyShapes.find(b => b.id === state.bodyShape) || B.bodyShapes[0];
    const hair = B.hairstyles.find(h => h.id === state.hairstyle) || B.hairstyles[0];
    const model = B.models.find(m => m.id === state.modelId) || B.models[0];
    const worn = [];
    if (state.dress) worn.push(['Dress', findItem('dresses', state.dress)]);
    if (!state.dress && state.top) worn.push(['Top', findItem('tops', state.top)]);
    if (!state.dress && state.bottom) worn.push(['Bottom', findItem('bottoms', state.bottom)]);
    if (state.earring) worn.push(['Earrings', findItem('earrings', state.earring)]);
    if (state.necklace) worn.push(['Necklace', findItem('necklaces', state.necklace)]);
    if (state.shoe) worn.push(['Footwear', findItem('shoes', state.shoe)]);

    const bodyHtml = document.getElementById('craft-drawer-body');
    if (bodyHtml) {
      bodyHtml.innerHTML = `
        <div class="craft-block">
          <div class="craft-label">Studio Muse · ${model.name} (${model.ref})</div>
          <p class="craft-text">${model.desc}</p>
        </div>
        <div class="craft-block">
          <div class="craft-label">Silhouette Harmony · ${body.name}</div>
          <p class="craft-text">${body.fitNote}</p>
        </div>
        <div class="craft-block">
          <div class="craft-label">Hair Direction · ${hair.salon}</div>
          <p class="craft-text"><strong>${hair.name}</strong> (${hair.era}) — ${hair.desc}</p>
        </div>
        <div class="craft-block">
          <div class="craft-label">Garment Craftsmanship &amp; House Notes</div>
          ${worn.length ? worn.map(([label, item]) => item ? `
            <div class="craft-garment-row">
              <div>
                <strong>${item.name}</strong>
                <div class="craft-text" style="font-size:11px;margin-top:1px;">${item.craft || 'Custom uploaded closet piece'}</div>
              </div>
              <span>${label}<br/>${item.house || 'My Closet'}</span>
            </div>
          ` : '').join('') : '<p class="craft-text">Select garments from the 260-item digital closet to view tailoring notes.</p>'}
        </div>
      `;
    }
  }

  /* ------------------------------------------------------------------------
     NAVIGATION SYNC
     ------------------------------------------------------------------------ */
  function syncNav() {
    document.querySelectorAll('.rail-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === ui.tab);
    });
    document.querySelectorAll('.mode-pill').forEach(btn => {
      const m = btn.dataset.mode;
      const isActive =
        (m === 'beauty' && ui.tab === 'beauty') ||
        (m === 'wardrobe' && ['dresses', 'tops', 'bottoms', 'earrings', 'necklaces', 'shoes'].includes(ui.tab)) ||
        (m === 'atelier' && ui.tab === 'atelier') ||
        (m === 'lookbook' && ui.tab === 'lookbook');
      btn.classList.toggle('active', isActive);
    });
  }

  /* ------------------------------------------------------------------------
     WARDROBE INSPECTOR (260 REAL PHOTOGRAPHIC CUTOUTS + "+ ADD PIECE")
     ------------------------------------------------------------------------ */
  function getCategoryConfig(tab) {
    const map = {
      dresses:   { title: 'Dresses',           clearLabel: 'Remove Dress',    cat: 'dresses',   stateKey: 'dress',    filters: ['All', 'Gala', 'Classic', 'Neo-Asian', 'Coquette', 'Party', 'Modern', 'Dynamic'], filterField: 'style' },
      tops:      { title: 'Tops',              clearLabel: 'Remove Top',      cat: 'tops',      stateKey: 'top',      filters: ['All', 'Neo-Asian', 'Classic', 'Coquette', 'Modern', 'Party', 'Dynamic'],         filterField: 'style' },
      bottoms:   { title: 'Skirts & Trousers', clearLabel: 'Remove Bottom',   cat: 'bottoms',   stateKey: 'bottom',   filters: ['All', 'Mini Skirt', 'Midi Skirt', 'Maxi Skirt', 'Trousers', 'Jeans', 'Shorts'],  filterField: 'sub' },
      earrings:  { title: 'Earrings',          clearLabel: 'Remove Earrings', cat: 'earrings',  stateKey: 'earring',  filters: ['All', 'Gala', 'Classic', 'Neo-Asian', 'Coquette', 'Modern', 'Party', 'Dynamic'], filterField: 'style' },
      necklaces: { title: 'Necklaces',         clearLabel: 'Remove Necklace', cat: 'necklaces', stateKey: 'necklace', filters: ['All', 'Gala', 'Classic', 'Neo-Asian', 'Coquette', 'Modern', 'Party', 'Dynamic'], filterField: 'style' },
      shoes:     { title: 'Footwear',          clearLabel: 'Remove Shoes',    cat: 'shoes',     stateKey: 'shoe',     filters: ['All', 'Stilettos', 'Slingbacks', 'Strappy Heels', 'Mules', 'Mary Janes', 'Flats', 'Boots', 'Loafers', 'Sneakers'], filterField: 'sub' }
    };
    return map[tab] || null;
  }

  let lastWardrobeGridKey = null;

  function renderWardrobePanel(cfg) {
    const head = document.getElementById('panel-header');
    const body = document.getElementById('panel-body');
    const allItems = getAllItems(cfg.cat);
    const activeId = state[cfg.stateKey];

    const q = ui.search.trim().toLowerCase();
    const filtered = allItems.filter(it => {
      const fOk = ui.filter === 'All' || it[cfg.filterField] === ui.filter;
      const sOk = !q || it.name.toLowerCase().includes(q) || (it.house || '').toLowerCase().includes(q) || (it.style || '').toLowerCase().includes(q) || (it.sub || '').toLowerCase().includes(q);
      return fOk && sOk;
    });

    const gridKey = `${cfg.cat}|${ui.filter}|${q}|${allItems.length}`;

    head.innerHTML = `
      <div class="panel-title-row">
        <div>
          <h2>${cfg.title}</h2>
          <span class="panel-subtitle">${filtered.length} of ${allItems.length} photographic pieces</span>
        </div>
        <div class="panel-header-actions">
          <button id="btn-upload-piece" class="btn-upload-piece" title="Upload your own garment photo with automatic background removal">+ Add Piece</button>
          ${activeId ? `<button class="btn-ghost" data-clear-slot="${cfg.stateKey}" style="font-size:11px;padding:4px 8px;">${cfg.clearLabel}</button>` : ''}
        </div>
      </div>
      <div class="search-filter-bar">
        <div class="search-input-wrap">
          <svg class="search-icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
          <input id="wardrobe-search" class="search-input" type="search" placeholder="Search ${cfg.title.toLowerCase()}, silk, velvet, house..." value="${ui.search.replace(/"/g, '&quot;')}" />
        </div>
      </div>
      <div class="filter-strip">
        ${cfg.filters.map(f => `<button class="filter-chip ${ui.filter === f ? 'active' : ''}" data-filter="${f}">${f}</button>`).join('')}
      </div>
    `;

    // Reuse existing <img> grid DOM when only the selected item changed (zero reload flicker!)
    if (lastWardrobeGridKey === gridKey && body.querySelector('.wardrobe-grid')) {
      body.querySelectorAll('.item-card').forEach(card => {
        card.classList.toggle('selected', card.dataset.itemId === activeId);
      });
      return;
    }
    lastWardrobeGridKey = gridKey;

    body.innerHTML = `
      <div class="wardrobe-grid">
        ${filtered.map(it => {
          const isSel = activeId === it.id;
          return `
            <button class="item-card ${isSel ? 'selected' : ''}" data-select-slot="${cfg.stateKey}" data-item-id="${it.id}" title="${it.name} — ${it.craft || 'Custom uploaded piece'}">
              <div class="item-thumb">
                ${it.customSrc ? '<span class="item-custom-badge">My Closet</span>' : ''}
                <img class="item-photo-thumb" src="${getItemSrc(it)}" alt="${it.name}" loading="lazy" decoding="async" />
              </div>
              <div class="item-meta">
                <div class="item-name">${it.name}</div>
                <div class="item-sub-row">
                  <span class="item-house">${it.house || 'Atelier'}</span>
                  <span class="item-style-tag">${it.sub || it.style}</span>
                </div>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     MODEL & BEAUTY INSPECTOR (9 SEPARATE GRANULAR SUB-TABS)
     Body, Face, Skin, Brows, Eyes, Lashes, Lips, Lipstick, Hair
     ------------------------------------------------------------------------ */
  function renderBeautyPanel() {
    const head = document.getElementById('panel-header');
    const body = document.getElementById('panel-body');

    const subs = [
      { id: 'body',     label: 'Body' },
      { id: 'face',     label: 'Face' },
      { id: 'skin',     label: 'Skin' },
      { id: 'brows',    label: 'Brows' },
      { id: 'eyes',     label: 'Eyes' },
      { id: 'lashes',   label: 'Lashes' },
      { id: 'lips',     label: 'Lips' },
      { id: 'lipstick', label: 'Lipstick' },
      { id: 'hair',     label: 'Hair' }
    ];

    head.innerHTML = `
      <div class="panel-title-row">
        <div>
          <h2>Model &amp; Beauty</h2>
          <span class="panel-subtitle">Photorealistic Muses · Granular Sculpt &amp; Makeup</span>
        </div>
      </div>
      <div class="beauty-subtabs">
        ${subs.map(s => `<button class="subtab-btn ${ui.beautySub === s.id ? 'active' : ''}" data-beauty-sub="${s.id}">${s.label}</button>`).join('')}
      </div>
    `;

    let html = '';

    if (ui.beautySub === 'body') {
      const curBody = B.bodyShapes.find(b => b.id === state.bodyShape) || B.bodyShapes[0];
      html = `
        <div class="control-section">
          <div class="section-label"><span>Photorealistic Reference Model</span><span>5 Muses</span></div>
          <div class="muse-grid">
            ${B.models.map(m => `
              <button class="muse-card ${state.modelId === m.id ? 'active' : ''}" data-set-model="${m.id}">
                <div class="muse-portrait-frame">
                  <img class="muse-portrait-img" src="${m.src}" alt="${m.name}" />
                </div>
                <div class="muse-card-meta">
                  <span class="muse-card-name">${m.name}</span>
                  <span class="muse-card-ref">${m.ref}</span>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="control-section">
          <div class="section-label"><span>Body Silhouette (Live Mesh Warp)</span><span>5 Proportions</span></div>
          <div class="option-grid-2">
            ${B.bodyShapes.map(b => `
              <button class="choice-tile ${state.bodyShape === b.id ? 'active' : ''}" data-set-beauty="bodyShape" data-val="${b.id}">
                <span class="tile-title">${b.name}</span>
                <span class="tile-desc">${b.tag} · ${b.desc}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="atelier-card">
          <div class="craft-label">Styling Harmony · ${curBody.name}</div>
          <p class="craft-text">${curBody.fitNote}</p>
        </div>
      `;
    } else if (ui.beautySub === 'face') {
      html = `
        <div class="control-section">
          <div class="section-label"><span>Reference Face Contour</span><span>5 Shapes</span></div>
          <div class="option-grid-2">
            ${B.faceShapes.map(f => `
              <button class="choice-tile ${state.faceShape === f.id ? 'active' : ''}" data-set-face="${f.id}">
                <span class="tile-title">${f.name}</span>
                <span class="tile-desc">${f.desc}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="control-section">
          <div class="section-label"><span>Cheek Blush</span><span>Photographic Soft Bloom</span></div>
          <div class="swatch-grid">
            ${B.blushColors.map(c => `
              <button class="swatch-btn ${state.blush === c.id ? 'active' : ''}" data-set-beauty="blush" data-val="${c.id}" title="${c.name}"
                      style="background:${c.hex === 'transparent' ? 'repeating-linear-gradient(45deg,#eee,#eee 4px,#fff 4px,#fff 8px)' : c.hex};"></button>
            `).join('')}
          </div>
        </div>
        <div class="control-section">
          <div class="section-label"><span>Signature Beauty Marks</span><span>Editorial Accents</span></div>
          <div class="option-grid-2">
            ${B.beautyMarks.map(m => `
              <button class="choice-tile ${state.beautyMark === m.id ? 'active' : ''}" data-set-beauty="beautyMark" data-val="${m.id}">
                <span class="tile-title">${m.name}</span>
                <span class="tile-desc">${m.desc}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (ui.beautySub === 'skin') {
      const curSkin = B.skinTones.find(s => s.id === state.skinTone) || B.skinTones[0];
      html = `
        <div class="control-section">
          <div class="section-label"><span>Skin Tone &amp; Undertone Calibration</span><span>${curSkin.name}</span></div>
          <div class="swatch-grid">
            ${B.skinTones.map(s => `
              <button class="swatch-btn ${state.skinTone === s.id ? 'active' : ''}" data-set-beauty="skinTone" data-val="${s.id}" title="${s.name}"
                      style="background:radial-gradient(circle at 30% 30%, ${s.base}, ${s.tint});"></button>
            `).join('')}
          </div>
        </div>
        <div class="atelier-card">
          <div class="craft-label">Photographic Skin Grading</div>
          <p class="craft-text">Adjusts studio undertone and luminosity naturally while preserving real skin pores, collarbones, and portrait lighting.</p>
        </div>
      `;
    } else if (ui.beautySub === 'brows') {
      html = `
        <div class="control-section">
          <div class="section-label"><span>Eyebrow Architecture</span><span>8 Styles</span></div>
          <div class="option-grid-2">
            ${B.eyebrows.map(eb => `
              <button class="choice-tile ${state.eyebrow === eb.id ? 'active' : ''}" data-set-beauty="eyebrow" data-val="${eb.id}">
                <span class="tile-title">${eb.name}</span>
                <span class="tile-desc">${eb.desc}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="control-section">
          <div class="section-label"><span>Brow Pigment</span><span>8 Shades</span></div>
          <div class="swatch-grid">
            ${B.browColors.map(c => `
              <button class="swatch-btn ${state.browColor === c.id ? 'active' : ''}" data-set-beauty="browColor" data-val="${c.id}" title="${c.name}" style="background:${c.hex};"></button>
            `).join('')}
          </div>
        </div>
        <div class="control-section">
          <div class="slider-row">
            <label for="brow-opacity-slider">Brow Intensity</label>
            <input id="brow-opacity-slider" type="range" min="30" max="100" value="${Math.round((state.browOpacity ?? 0.80) * 100)}" />
            <span class="slider-val">${Math.round((state.browOpacity ?? 0.80) * 100)}%</span>
          </div>
        </div>
      `;
    } else if (ui.beautySub === 'eyes') {
      html = `
        <div class="control-section">
          <div class="section-label"><span>Eye Contour &amp; Liner Style</span><span>8 Silhouettes</span></div>
          <div class="option-grid-2">
            ${B.eyeShapes.map(e => `
              <button class="choice-tile ${state.eyeShape === e.id ? 'active' : ''}" data-set-beauty="eyeShape" data-val="${e.id}">
                <span class="tile-title">${e.name}</span>
                <span class="tile-desc">${e.desc}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="control-section">
          <div class="section-label"><span>Iris Color Lens</span><span>10 Shades</span></div>
          <div class="swatch-grid">
            ${B.eyeColors.map(c => `
              <button class="swatch-btn ${state.eyeColor === c.id ? 'active' : ''}" data-set-beauty="eyeColor" data-val="${c.id}" title="${c.name}"
                      style="background:radial-gradient(circle, ${c.inner} 35%, ${c.outer} 100%);"></button>
            `).join('')}
          </div>
        </div>
        <div class="control-section">
          <div class="section-label"><span>Eyeshadow &amp; Aegyo-Sal Wash</span><span>8 Palettes</span></div>
          <div class="option-grid-2">
            ${B.eyeshadows.map(sh => `
              <button class="choice-tile ${state.eyeshadow === sh.id ? 'active' : ''}" data-set-beauty="eyeshadow" data-val="${sh.id}">
                <span class="tile-title">${sh.name}</span>
                <span class="tile-desc">${sh.shimmer ? 'Pearl luminous shimmer' : 'Soft velvet contour'}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (ui.beautySub === 'lashes') {
      html = `
        <div class="control-section">
          <div class="section-label"><span>Eyelash Architecture</span><span>8 Styles</span></div>
          <div class="option-grid-2">
            ${B.eyelashes.map(l => `
              <button class="choice-tile ${state.eyelash === l.id ? 'active' : ''}" data-set-beauty="eyelash" data-val="${l.id}">
                <span class="tile-title">${l.name}</span>
                <span class="tile-desc">${l.desc}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (ui.beautySub === 'lips') {
      html = `
        <div class="control-section">
          <div class="section-label"><span>Lip Contour Shape</span><span>6 Sculptures</span></div>
          <div class="option-grid-2">
            ${B.lipShapes.map(l => `
              <button class="choice-tile ${state.lipShape === l.id ? 'active' : ''}" data-set-beauty="lipShape" data-val="${l.id}">
                <span class="tile-title">${l.name}</span>
                <span class="tile-desc">${l.desc}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (ui.beautySub === 'lipstick') {
      const curHex = state.customLipHex || (B.lipColors.find(l => l.id === state.lipColor) || B.lipColors[0]).hex;
      html = `
        <div class="control-section">
          <div class="section-label"><span>Lipstick Texture &amp; Finish</span><span>5 Finishes</span></div>
          <div class="option-grid-2">
            ${B.lipFinishes.map(f => `
              <button class="choice-tile ${state.lipFinish === f.id ? 'active' : ''}" data-set-beauty="lipFinish" data-val="${f.id}">
                <span class="tile-title">${f.name}</span>
                <span class="tile-desc">${f.desc}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="control-section">
          <div class="section-label"><span>Curated Lipstick Shades</span><span>16 Editorial Tones</span></div>
          <div class="swatch-grid">
            ${B.lipColors.map(c => `
              <button class="swatch-btn ${!state.customLipHex && state.lipColor === c.id ? 'active' : ''}" data-set-lip="${c.id}" title="${c.name}" style="background:${c.hex};"></button>
            `).join('')}
          </div>
          <div class="color-picker-row">
            <input id="custom-lip-picker" type="color" value="${curHex}" />
            <span class="craft-text">Bespoke Lipstick Shade: <strong>${curHex.toUpperCase()}</strong></span>
          </div>
        </div>
      `;
    } else if (ui.beautySub === 'hair') {
      html = `
        <div class="control-section">
          <div class="section-label"><span>Hair Color Tint</span><span>11 Studio Shades</span></div>
          <div class="swatch-grid">
            ${B.hairColors.map(c => `
              <button class="swatch-btn ${state.hairColor === c.id ? 'active' : ''}" data-set-beauty="hairColor" data-val="${c.id}" title="${c.name}"
                      style="background:${c.base};"></button>
            `).join('')}
          </div>
        </div>
        <div class="control-section">
          <div class="section-label"><span>Photographic Hairstyles &amp; Ornaments</span><span>12 Salon Looks</span></div>
          <div class="option-grid-2">
            ${B.hairstyles.map(h => `
              <button class="choice-tile ${state.hairstyle === h.id ? 'active' : ''}" data-set-hair="${h.id}">
                <span class="tile-title">${h.name}</span>
                <span class="tile-desc">${h.salon} · ${h.era}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    body.innerHTML = html;
  }

  /* ------------------------------------------------------------------------
     DYE & FIT TAILORING LAB (Photographic Color Grading + Scale & Offset)
     ------------------------------------------------------------------------ */
  function renderAtelierPanel() {
    const head = document.getElementById('panel-header');
    const body = document.getElementById('panel-body');

    const slots = [
      { key: 'dress',    label: 'Dress',    cat: 'dresses' },
      { key: 'top',      label: 'Top',      cat: 'tops' },
      { key: 'bottom',   label: 'Bottom',   cat: 'bottoms' },
      { key: 'earring',  label: 'Earrings', cat: 'earrings' },
      { key: 'necklace', label: 'Necklace', cat: 'necklaces' },
      { key: 'shoe',     label: 'Shoes',    cat: 'shoes' }
    ];

    if (!state[ui.atelierSlot]) {
      const firstWorn = slots.find(s => state[s.key]);
      if (firstWorn) ui.atelierSlot = firstWorn.key;
    }

    const activeSlot = slots.find(s => s.key === ui.atelierSlot) || slots[0];
    const wornItem = findItem(activeSlot.cat, state[activeSlot.key]);
    const custom = (state.custom && state.custom[activeSlot.key]) || {};

    const palette = [
      { name: 'Porcelain Ivory', hex: '#F6F1E7' },
      { name: 'Obsidian Noir',   hex: '#1E1D21' },
      { name: 'Bordeaux Velvet', hex: '#681C2B' },
      { name: 'Rouge Crimson',   hex: '#A81E2E' },
      { name: 'Emerald Silk',    hex: '#195442' },
      { name: 'Celadon Jade',    hex: '#B6D0C5' },
      { name: 'Midnight Navy',   hex: '#1E2B46' },
      { name: 'Blush Ballet',    hex: '#EFCAD0' },
      { name: 'Butter Cream',    hex: '#F6E7A8' },
      { name: 'Champagne Gold',  hex: '#DFC498' },
      { name: 'Espresso Mocha',  hex: '#4A3126' },
      { name: 'Olive Brocade',   hex: '#7C8149' }
    ];

    head.innerHTML = `
      <div class="panel-title-row">
        <div>
          <h2>Dye &amp; Fit Lab</h2>
          <span class="panel-subtitle">Photographic Recoloring &amp; Tailoring Adjustments</span>
        </div>
      </div>
      <div class="atelier-slot-tabs">
        ${slots.map(s => {
          const has = Boolean(state[s.key]);
          return `<button class="subtab-btn ${ui.atelierSlot === s.key ? 'active' : ''}" data-atelier-slot="${s.key}" style="${has ? '' : 'opacity:0.45;'}">${s.label}</button>`;
        }).join('')}
      </div>
    `;

    if (!wornItem) {
      body.innerHTML = `
        <div class="atelier-card">
          <div class="craft-label">No Piece Selected in ${activeSlot.label}</div>
          <p class="craft-text">Select a ${activeSlot.label.toLowerCase()} from the 260-item digital closet first, then return here to dye the fabric, shift hue, or fine-tune its fit on the model.</p>
        </div>
      `;
      return;
    }

    const scalePct = Math.round((custom.scale || 1.0) * 100);
    const offY = custom.offsetY || 0;
    const hue = custom.hue || 0;
    const sat = custom.sat ?? 100;
    const bright = custom.bright ?? 100;

    body.innerHTML = `
      <div class="atelier-card">
        <div class="craft-label">Currently Tailoring · ${activeSlot.label}</div>
        <div style="display:flex;align-items:center;gap:12px;margin-top:6px;">
          <img src="${getItemSrc(wornItem)}" alt="${wornItem.name}" style="width:56px;height:68px;object-fit:contain;background:#f5f0e8;border-radius:8px;padding:4px;" />
          <div style="flex:1;min-width:0;">
            <strong style="font-size:13.5px;display:block;">${wornItem.name}</strong>
            <span class="craft-text" style="font-size:11px;">${wornItem.craft || 'Custom uploaded piece'}</span>
          </div>
          <button id="btn-reset-slot-custom" class="btn-outline" style="padding:4px 9px;font-size:11px;">Reset</button>
        </div>
      </div>

      <div class="atelier-card">
        <div class="section-label"><span>Model Fit &amp; Drape Tailoring</span><span>Manual Control</span></div>
        <div class="slider-row" style="margin-bottom:8px;">
          <label for="fit-scale-slider">Garment Scale</label>
          <input id="fit-scale-slider" type="range" min="82" max="124" value="${scalePct}" />
          <span class="slider-val">${scalePct}%</span>
        </div>
        <div class="slider-row">
          <label for="fit-y-slider">Vertical Position</label>
          <input id="fit-y-slider" type="range" min="-36" max="36" value="${offY}" />
          <span class="slider-val">${offY > 0 ? '+' + offY : offY}px</span>
        </div>
      </div>

      <div class="atelier-card">
        <div class="section-label"><span>Photographic Dye Bath</span><span>Preserves Fabric Folds</span></div>
        <div class="swatch-grid">
          <button class="swatch-btn ${!custom.color ? 'active' : ''}" data-atelier-dye="" title="Original Photograph"
                  style="background:repeating-linear-gradient(45deg,#eee,#eee 4px,#fff 4px,#fff 8px);"></button>
          ${palette.map(p => `
            <button class="swatch-btn ${custom.color === p.hex ? 'active' : ''}" data-atelier-dye="${p.hex}" title="${p.name}" style="background:${p.hex};"></button>
          `).join('')}
        </div>
        <div class="color-picker-row">
          <input id="atelier-custom-color" type="color" value="${custom.color || '#B48A54'}" />
          <span class="craft-text">Custom Studio Dye: <strong>${custom.color ? custom.color.toUpperCase() : 'Original'}</strong></span>
        </div>
      </div>

      <div class="atelier-card">
        <div class="section-label"><span>Fine Color Grading</span><span>Hue · Saturation · Light</span></div>
        <div class="slider-row" style="margin-bottom:8px;">
          <label for="grade-hue">Hue Shift</label>
          <input id="grade-hue" type="range" min="-180" max="180" value="${hue}" />
          <span class="slider-val">${hue}°</span>
        </div>
        <div class="slider-row" style="margin-bottom:8px;">
          <label for="grade-sat">Saturation</label>
          <input id="grade-sat" type="range" min="20" max="180" value="${sat}" />
          <span class="slider-val">${sat}%</span>
        </div>
        <div class="slider-row">
          <label for="grade-bright">Luminosity</label>
          <input id="grade-bright" type="range" min="65" max="135" value="${bright}" />
          <span class="slider-val">${bright}%</span>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     LOOKBOOK & REFERENCE MUSES INSPECTOR
     ------------------------------------------------------------------------ */
  function loadSavedLooks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveSavedLooks(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch { /* ignore quota */ }
  }

  function renderLookbookPanel() {
    const head = document.getElementById('panel-header');
    const body = document.getElementById('panel-body');
    const saved = loadSavedLooks();

    head.innerHTML = `
      <div class="panel-title-row">
        <div>
          <h2>Editorial Lookbook</h2>
          <span class="panel-subtitle">Save Custom Looks &amp; Explore Reference Muses</span>
        </div>
      </div>
    `;

    body.innerHTML = `
      <div class="save-look-box">
        <div class="section-label" style="margin-bottom:2px;"><span>Save Current Look</span><span>Local Closet</span></div>
        <input id="lookbook-name-input" type="text" placeholder="Name your look (e.g., Saigon Midnight Gala)..." maxlength="52" />
        <button id="btn-save-look" class="btn-primary" style="justify-content:center;">Save to My Lookbook</button>
      </div>

      ${saved.length ? `
        <div class="control-section">
          <div class="section-label"><span>My Saved Looks</span><span>${saved.length} saved</span></div>
          <div class="lookbook-grid">
            ${saved.map(lk => `
              <div class="lookbook-card">
                <div class="lookbook-card-head">
                  <h4>${lk.name}</h4>
                  <span class="lookbook-tag">${lk.date}</span>
                </div>
                <p class="lookbook-desc">${lk.summary || 'Custom babeqeen outfit'}</p>
                <div class="lookbook-actions">
                  <button class="btn-primary" data-load-saved="${lk.id}">Wear</button>
                  <button class="btn-outline" data-delete-saved="${lk.id}" style="flex:0.45;">Del</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="control-section">
        <div class="section-label"><span>Curated Reference Muses</span><span>6 Complete Looks</span></div>
        <div class="lookbook-grid">
          ${W.museLooks.map(m => `
            <div class="lookbook-card">
              <div class="lookbook-card-head">
                <h4>${m.name}</h4>
                <span class="lookbook-tag">${m.tag}</span>
              </div>
              <p class="lookbook-desc">${m.desc}</p>
              <div class="lookbook-actions">
                <button class="btn-outline" data-load-muse="${m.id}">Try on Model</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderInspector() {
    if (ui.tab === 'beauty') {
      lastWardrobeGridKey = null;
      renderBeautyPanel();
    } else if (ui.tab === 'atelier') {
      lastWardrobeGridKey = null;
      renderAtelierPanel();
    } else if (ui.tab === 'lookbook') {
      lastWardrobeGridKey = null;
      renderLookbookPanel();
    } else {
      const cfg = getCategoryConfig(ui.tab);
      if (cfg) renderWardrobePanel(cfg);
    }
  }

  function renderAll() {
    syncNav();
    renderStage();
    renderInspector();
  }

  /* ------------------------------------------------------------------------
     INTERACTIVE FLAT-LAY BOARD POINTER DRAG & SELECT
     ------------------------------------------------------------------------ */
  let dragCtx = null;

  function canvasCoordsFromEvent(e) {
    const canvas = document.getElementById('atelier-stage-canvas');
    const rect = canvas.getBoundingClientRect();
    // Account for object-fit: contain letterboxing
    const scale = Math.min(rect.width / R.LOGICAL_W, rect.height / R.LOGICAL_H);
    const drawW = R.LOGICAL_W * scale;
    const drawH = R.LOGICAL_H * scale;
    const offX = (rect.width - drawW) / 2;
    const offY = (rect.height - drawH) / 2;
    return {
      x: (e.clientX - rect.left - offX) / scale,
      y: (e.clientY - rect.top - offY) / scale
    };
  }

  function setupBoardPointerHandlers() {
    const canvas = document.getElementById('atelier-stage-canvas');
    const vp = document.getElementById('model-viewport');
    if (!canvas) return;

    canvas.addEventListener('pointerdown', (e) => {
      if (ui.stageMode !== 'board') return;
      ensureBoardPositions();
      const pt = canvasCoordsFromEvent(e);
      // Hit test top-most piece first
      let hit = null;
      for (let i = boardState.hitBoxes.length - 1; i >= 0; i--) {
        const hb = boardState.hitBoxes[i];
        if (Math.abs(pt.x - hb.x) <= hb.w / 2 + 6 && Math.abs(pt.y - hb.y) <= hb.h / 2 + 6) {
          hit = hb;
          break;
        }
      }
      if (hit) {
        boardState.selectedKey = hit.key;
        const pos = boardState.positions[hit.key] || { x: hit.x, y: hit.y, scale: 1, rot: 0, z: 5 };
        // Bring gently to front on drag start
        const maxZ = Math.max(...Object.values(boardState.positions).map(p => p.z || 1), 1);
        pos.z = maxZ + 1;
        boardState.positions[hit.key] = pos;
        dragCtx = { key: hit.key, startX: pt.x, startY: pt.y, origX: pos.x, origY: pos.y };
        canvas.setPointerCapture(e.pointerId);
        if (vp) vp.classList.add('dragging');
      } else {
        boardState.selectedKey = null;
      }
      renderStage();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!dragCtx || ui.stageMode !== 'board') return;
      const pt = canvasCoordsFromEvent(e);
      const pos = boardState.positions[dragCtx.key];
      if (!pos) return;
      pos.x = Math.max(40, Math.min(R.LOGICAL_W - 40, dragCtx.origX + (pt.x - dragCtx.startX)));
      pos.y = Math.max(60, Math.min(R.LOGICAL_H - 50, dragCtx.origY + (pt.y - dragCtx.startY)));
      scheduleCanvasDraw();
    });

    const endDrag = () => {
      dragCtx = null;
      if (vp) vp.classList.remove('dragging');
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  /* ------------------------------------------------------------------------
     EVENT DELEGATION & INTERACTION WIRING
     ------------------------------------------------------------------------ */
  function switchTab(nextTab) {
    ui.tab = nextTab;
    ui.filter = 'All';
    ui.search = '';
    if (ui.stageMode === 'model') {
      if (nextTab === 'earrings' || nextTab === 'necklaces') {
        ui.zoom = 'half';
      } else if (nextTab === 'beauty') {
        ui.zoom = ui.beautySub === 'body' ? 'full' : 'beauty';
      } else if (nextTab === 'dresses' || nextTab === 'bottoms' || nextTab === 'shoes') {
        ui.zoom = 'full';
      } else if (nextTab === 'tops') {
        ui.zoom = 'half';
      }
    }
    renderAll();
  }

  function updateSlotCustom(slot, patch) {
    if (!state.custom) state.custom = {};
    const cur = state.custom[slot] ? { ...state.custom[slot] } : {};
    Object.assign(cur, patch);
    state.custom[slot] = cur;
    renderStage();
  }

  // Muse look -> studio model mapping
  const MUSE_MODEL_MAP = {
    'muse-gala-noir':   'hk_glam',
    'muse-neo-asian':   'neo_asian',
    'muse-dolce-vita':  'vintage',
    'muse-porcelain':   'douyin',
    'muse-ivory-gala':  'doll',
    'muse-seoul-street':'douyin'
  };

  function bindEvents() {
    setupBoardPointerHandlers();

    document.addEventListener('click', async (e) => {
      const target = e.target.closest('button');
      if (!target) return;

      // Left rail tabs
      if (target.dataset.tab) {
        switchTab(target.dataset.tab);
        return;
      }

      // Top mode pills
      if (target.dataset.mode) {
        const m = target.dataset.mode;
        if (m === 'wardrobe') {
          if (!['dresses', 'tops', 'bottoms', 'earrings', 'necklaces', 'shoes'].includes(ui.tab)) {
            switchTab('dresses');
          }
        } else {
          switchTab(m);
        }
        return;
      }

      // Stage view toggle: Model Try-On vs Flat-Lay Board
      if (target.dataset.stage) {
        ui.stageMode = target.dataset.stage;
        if (ui.stageMode === 'board') {
          ensureBoardPositions();
        }
        renderStage();
        showToast(ui.stageMode === 'board' ? 'Indyx Flat-Lay Board — drag pieces to style' : 'Photorealistic Model Try-On');
        return;
      }

      // Camera zoom pills
      if (target.dataset.zoom) {
        ui.zoom = target.dataset.zoom;
        renderStage();
        return;
      }

      // Board preset pills
      if (target.dataset.preset) {
        boardState.preset = target.dataset.preset;
        boardState.positions = R.getDefaultBoardLayout(state, boardState.preset);
        boardState.selectedKey = null;
        renderStage();
        return;
      }

      // Board Muse Card toggle
      if (target.id === 'btn-board-muse') {
        boardState.showMuse = !boardState.showMuse;
        renderStage();
        return;
      }

      // Board selected piece controls
      if (target.id === 'btn-bi-smaller' && boardState.selectedKey) {
        const p = boardState.positions[boardState.selectedKey];
        if (p) { p.scale = Math.max(0.45, +(p.scale - 0.1).toFixed(2)); renderStage(); }
        return;
      }
      if (target.id === 'btn-bi-larger' && boardState.selectedKey) {
        const p = boardState.positions[boardState.selectedKey];
        if (p) { p.scale = Math.min(1.85, +(p.scale + 0.1).toFixed(2)); renderStage(); }
        return;
      }
      if (target.id === 'btn-bi-rotl' && boardState.selectedKey) {
        const p = boardState.positions[boardState.selectedKey];
        if (p) { p.rot = (p.rot || 0) - 5; renderStage(); }
        return;
      }
      if (target.id === 'btn-bi-rotr' && boardState.selectedKey) {
        const p = boardState.positions[boardState.selectedKey];
        if (p) { p.rot = (p.rot || 0) + 5; renderStage(); }
        return;
      }
      if (target.id === 'btn-bi-front' && boardState.selectedKey) {
        const p = boardState.positions[boardState.selectedKey];
        if (p) {
          const maxZ = Math.max(...Object.values(boardState.positions).map(x => x.z || 1), 1);
          p.z = maxZ + 1;
          renderStage();
        }
        return;
      }
      if (target.id === 'btn-bi-reset') {
        boardState.positions = R.getDefaultBoardLayout(state, boardState.preset);
        boardState.selectedKey = null;
        renderStage();
        showToast('Flat-lay board layout reset');
        return;
      }

      // Backdrop dots
      if (target.dataset.backdrop) {
        commitChange(s => { s.backdrop = target.dataset.backdrop; });
        return;
      }

      // Filter chips
      if (target.dataset.filter) {
        ui.filter = target.dataset.filter;
        renderInspector();
        return;
      }

      // "+ Add Piece" uploader trigger
      if (target.id === 'btn-upload-piece') {
        const input = document.getElementById('upload-piece-input');
        if (input) {
          input.value = '';
          input.click();
        }
        return;
      }

      // Beauty sub-tabs
      if (target.dataset.beautySub) {
        ui.beautySub = target.dataset.beautySub;
        if (ui.stageMode === 'model') {
          ui.zoom = ui.beautySub === 'body' ? 'full' : 'beauty';
        }
        renderStage();
        renderBeautyPanel();
        return;
      }

      // Select Studio Model Muse
      if (target.dataset.setModel) {
        const m = B.models.find(x => x.id === target.dataset.setModel);
        if (m) {
          commitChange(s => {
            s.modelId = m.id;
            s.faceShape = m.faceShape;
            s.hairstyle = m.defaultHair;
          }, `Model: ${m.name}`);
        }
        return;
      }

      // Select Face Shape (also smoothly switches to its matching photographic muse!)
      if (target.dataset.setFace) {
        const f = B.faceShapes.find(x => x.id === target.dataset.setFace);
        if (f) {
          commitChange(s => {
            s.faceShape = f.id;
            if (f.modelId) s.modelId = f.modelId;
          }, `Face Contour: ${f.name}`);
        }
        return;
      }

      // Select Photographic Hairstyle (updates hair base + couture ornament!)
      if (target.dataset.setHair) {
        const h = B.hairstyles.find(x => x.id === target.dataset.setHair);
        if (h) {
          commitChange(s => {
            s.hairstyle = h.id;
            if (h.modelId) s.modelId = h.modelId;
          }, `Hair: ${h.name}`);
        }
        return;
      }

      // Beauty property setter
      if (target.dataset.setBeauty) {
        const key = target.dataset.setBeauty;
        const val = target.dataset.val;
        commitChange(s => { s[key] = val; });
        return;
      }

      // Lipstick preset swatch
      if (target.dataset.setLip) {
        commitChange(s => {
          s.lipColor = target.dataset.setLip;
          s.customLipHex = null;
        });
        return;
      }

      // Select wardrobe item
      if (target.dataset.selectSlot && target.dataset.itemId) {
        const slot = target.dataset.selectSlot;
        const id = target.dataset.itemId;
        commitChange(s => {
          if (s[slot] === id) {
            s[slot] = null;
          } else {
            s[slot] = id;
            if (slot === 'dress') {
              s.top = null;
              s.bottom = null;
            } else if (slot === 'top' || slot === 'bottom') {
              s.dress = null;
            }
          }
        });
        return;
      }

      // Clear wardrobe slot
      if (target.dataset.clearSlot) {
        const slot = target.dataset.clearSlot;
        commitChange(s => { s[slot] = null; }, `Removed ${slot}`);
        return;
      }

      // Atelier slot tab
      if (target.dataset.atelierSlot) {
        ui.atelierSlot = target.dataset.atelierSlot;
        renderAtelierPanel();
        return;
      }

      // Atelier dye swatch
      if (target.dataset.atelierDye !== undefined) {
        const hex = target.dataset.atelierDye || null;
        commitChange(s => {
          if (!s.custom) s.custom = {};
          const cur = s.custom[ui.atelierSlot] ? { ...s.custom[ui.atelierSlot] } : {};
          cur.color = hex;
          s.custom[ui.atelierSlot] = cur;
        }, hex ? 'Applied photographic dye bath' : 'Restored original fabric color');
        return;
      }

      // Reset slot customization
      if (target.id === 'btn-reset-slot-custom') {
        commitChange(s => {
          if (s.custom) s.custom[ui.atelierSlot] = null;
        }, 'Restored original piece color & fit');
        return;
      }

      // Tuck toggle
      if (target.id === 'btn-tuck-toggle') {
        commitChange(s => { s.tuckTop = !s.tuckTop; });
        return;
      }

      // Craft notes toggle
      if (target.id === 'btn-craft-notes' || target.id === 'btn-close-craft') {
        ui.craftOpen = target.id === 'btn-craft-notes' ? !ui.craftOpen : false;
        renderCraftDrawer();
        return;
      }

      // Undo / Redo / Reset
      if (target.id === 'btn-undo') { undo(); return; }
      if (target.id === 'btn-redo') { redo(); return; }
      if (target.id === 'btn-reset-look') {
        commitChange(() => {
          state = cloneState(DEFAULT_STATE);
          boardState.positions = null;
          boardState.selectedKey = null;
        }, 'Reset atelier to default porcelain muse');
        return;
      }

      // Save Lookbook entry
      if (target.id === 'btn-save-look') {
        const inp = document.getElementById('lookbook-name-input');
        const name = (inp && inp.value.trim()) || 'Untitled Atelier Look';
        const list = loadSavedLooks();
        const summary = document.getElementById('wearing-summary-text')?.textContent || '';
        const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        list.unshift({
          id: 'lk-' + Date.now(),
          name,
          date: dateStr,
          summary,
          snapshot: cloneState(state)
        });
        saveSavedLooks(list.slice(0, 24));
        renderLookbookPanel();
        showToast(`Saved "${name}" to Lookbook`);
        return;
      }

      // Load saved look
      if (target.dataset.loadSaved) {
        const found = loadSavedLooks().find(x => x.id === target.dataset.loadSaved);
        if (found && found.snapshot) {
          commitChange(() => {
            state = cloneState(found.snapshot);
            if (!state.modelId) state.modelId = 'douyin';
          }, `Loaded "${found.name}"`);
        }
        return;
      }

      // Delete saved look
      if (target.dataset.deleteSaved) {
        const next = loadSavedLooks().filter(x => x.id !== target.dataset.deleteSaved);
        saveSavedLooks(next);
        renderLookbookPanel();
        showToast('Removed look from Lookbook');
        return;
      }

      // Load Curated Reference Muse
      if (target.dataset.loadMuse) {
        const muse = W.museLooks.find(x => x.id === target.dataset.loadMuse);
        if (muse) {
          commitChange(s => {
            Object.assign(s, muse.state);
            s.modelId = MUSE_MODEL_MAP[muse.id] || 'douyin';
            s.custom = { dress: null, top: null, bottom: null, earring: null, necklace: null, shoe: null };
          }, `Loaded Muse: ${muse.name}`);
          boardState.positions = null;
          ui.zoom = 'full';
          renderStage();
        }
        return;
      }

      // High-Res 1200x1800 PNG Export
      if (target.id === 'btn-export-png') {
        showToast('Rendering 1200×1800 editorial PNG...');
        try {
          const dataUrl = await R.exportStagePNG(state, customItems, ui.stageMode, boardState);
          const a = document.createElement('a');
          a.download = `babeqeen-${ui.stageMode}-${Date.now()}.png`;
          a.href = dataUrl;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          showToast('Exported high-resolution PNG lookbook!');
        } catch (err) {
          console.error(err);
          showToast('Export failed — please try again');
        }
        return;
      }
    });

    // Live inputs (search, color pickers, sliders)
    document.addEventListener('input', (e) => {
      const el = e.target;
      if (el.id === 'wardrobe-search') {
        ui.search = el.value;
        const cfg = getCategoryConfig(ui.tab);
        if (cfg) {
          const pos = el.selectionStart;
          renderWardrobePanel(cfg);
          const nextEl = document.getElementById('wardrobe-search');
          if (nextEl) {
            nextEl.focus();
            nextEl.setSelectionRange(pos, pos);
          }
        }
      } else if (el.id === 'brow-opacity-slider') {
        state.browOpacity = Number(el.value) / 100;
        const valSpan = el.parentElement.querySelector('.slider-val');
        if (valSpan) valSpan.textContent = el.value + '%';
        renderStage();
      } else if (el.id === 'custom-lip-picker') {
        state.customLipHex = el.value;
        renderStage();
        const label = el.parentElement.querySelector('strong');
        if (label) label.textContent = el.value.toUpperCase();
      } else if (el.id === 'atelier-custom-color') {
        updateSlotCustom(ui.atelierSlot, { color: el.value });
        const label = el.parentElement.querySelector('strong');
        if (label) label.textContent = el.value.toUpperCase();
      } else if (el.id === 'fit-scale-slider') {
        updateSlotCustom(ui.atelierSlot, { scale: Number(el.value) / 100 });
        const valSpan = el.parentElement.querySelector('.slider-val');
        if (valSpan) valSpan.textContent = el.value + '%';
      } else if (el.id === 'fit-y-slider') {
        const v = Number(el.value);
        updateSlotCustom(ui.atelierSlot, { offsetY: v });
        const valSpan = el.parentElement.querySelector('.slider-val');
        if (valSpan) valSpan.textContent = (v > 0 ? '+' + v : v) + 'px';
      } else if (el.id === 'grade-hue') {
        updateSlotCustom(ui.atelierSlot, { hue: Number(el.value) });
        const valSpan = el.parentElement.querySelector('.slider-val');
        if (valSpan) valSpan.textContent = el.value + '°';
      } else if (el.id === 'grade-sat') {
        updateSlotCustom(ui.atelierSlot, { sat: Number(el.value) });
        const valSpan = el.parentElement.querySelector('.slider-val');
        if (valSpan) valSpan.textContent = el.value + '%';
      } else if (el.id === 'grade-bright') {
        updateSlotCustom(ui.atelierSlot, { bright: Number(el.value) });
        const valSpan = el.parentElement.querySelector('.slider-val');
        if (valSpan) valSpan.textContent = el.value + '%';
      }
    });

    // "+ Add Piece" real-photo upload handler (Indyx / Acloset client-side cutout)
    const uploadInp = document.getElementById('upload-piece-input');
    if (uploadInp) {
      uploadInp.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const cfg = getCategoryConfig(ui.tab);
        if (!cfg) return;
        showToast('Removing background & adding to your closet...');
        try {
          const dataUrl = await R.extractUploadedGarment(file, 36);
          const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 32) || 'My Uploaded Piece';
          const newItem = {
            id: 'usr-' + Date.now(),
            name: cleanName,
            house: 'My Closet',
            style: 'Modern',
            sub: cfg.filters[1] || 'Custom',
            craft: 'Uploaded from your personal wardrobe with instant background cutout.',
            customSrc: dataUrl
          };
          customItems[cfg.cat].unshift(newItem);
          commitChange(s => {
            s[cfg.stateKey] = newItem.id;
            if (cfg.stateKey === 'dress') { s.top = null; s.bottom = null; }
            if (cfg.stateKey === 'top' || cfg.stateKey === 'bottom') { s.dress = null; }
          }, `Added "${cleanName}" to ${cfg.title}`);
        } catch (err) {
          console.error(err);
          showToast('Could not process that image — please try a PNG or JPG');
        }
      });
    }

    // Keyboard Undo/Redo shortcuts
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) redo(); else undo();
        e.preventDefault();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        redo();
        e.preventDefault();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    renderAll();
  });
})();
