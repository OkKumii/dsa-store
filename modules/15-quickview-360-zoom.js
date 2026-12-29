/* ==========================================================================
   D&A Store // Module 15: 3D 360° Turntable & 2.5x Magnifier Loupe in Quick View
   Integrates non-destructively with catalog/index.html (#qv-modal, #qv-body).
   ========================================================================== */

(() => {
  "use strict";

  const STYLE_ID = "dsa-qv-360-styles";
  const STAGE_BG_STORAGE_KEY = "dsa_qv_stage_bg";
  const ZOOM_FACTOR = 2.5;
  const DRAG_STEP_PX = 24;
  const AUTOSPIN_MS = 480;

  function getBasePath() {
    return window.DSA_BASE || "";
  }

  function resolveAsset(relPath) {
    if (!relPath) return "";
    return `${getBasePath()}${relPath}`;
  }

  function getAssets() {
    return window.DSA_MASTER_ASSETS || {};
  }

  function getCurrentTheme() {
    return document.documentElement.dataset.theme || "obsidian";
  }

  function isFxClean() {
    return document.body && document.body.classList.contains("fx-clean");
  }

  function getPreferredStageMode() {
    try {
      const saved = sessionStorage.getItem(STAGE_BG_STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {
      // Ignore storage access errors in restricted contexts
    }
    return getCurrentTheme() === "washi" ? "light" : "dark";
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      /* Quick-View 360° Turntable & 2.5x Magnifier Loupe (Module 15) */
      .qv-stage {
        position: relative;
        background:
          radial-gradient(circle at 50% 42%, rgba(0, 242, 254, 0.08), transparent 68%),
          linear-gradient(180deg, #10131e 0%, #090a10 100%);
        user-select: none;
        -webkit-user-select: none;
        perspective: 900px;
        transition: background 0.24s ease, border-color 0.24s ease;
      }

      .qv-stage.is-light {
        background:
          radial-gradient(circle at 50% 40%, rgba(255, 255, 255, 0.72), transparent 72%),
          linear-gradient(rgba(20, 20, 24, 0.045) 1px, transparent 1px),
          linear-gradient(90deg, rgba(20, 20, 24, 0.045) 1px, transparent 1px),
          #f6f3ec;
        background-size: 100% 100%, 20px 20px, 20px 20px, 100% 100%;
        border-color: rgba(20, 20, 24, 0.22);
      }

      html[data-theme="washi"] .qv-stage {
        border: 1.5px solid #141418;
        box-shadow: 3px 3px 0 rgba(20, 20, 24, 0.16);
      }

      html[data-theme="neomanga"] .qv-stage {
        border: 2px solid var(--accent-red, #ef4444);
        box-shadow: 4px 4px 0 rgba(239, 68, 68, 0.34);
      }

      .qv-stage.is-draggable {
        cursor: grab;
      }

      .qv-stage.is-dragging {
        cursor: grabbing;
        touch-action: none;
      }

      .qv-stage.is-loupe-active {
        cursor: crosshair;
        touch-action: none;
      }

      .qv-stage #qv-main-img {
        -webkit-user-drag: none;
        user-drag: none;
        pointer-events: none;
        transform-style: preserve-3d;
        transition: transform 0.28s cubic-bezier(0.2, 0.85, 0.25, 1);
        will-change: transform;
      }

      .qv-stage.is-dragging #qv-main-img {
        transition: none;
      }

      body.fx-clean .qv-stage #qv-main-img {
        transition: none !important;
        transform: none !important;
      }

      /* Top-left interactive controls toolbar */
      .qv-stage-toolbar {
        position: absolute;
        top: 10px;
        left: 10px;
        z-index: 6;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        max-width: calc(100% - 20px);
      }

      .qv-toolbar-btn {
        height: 30px;
        padding: 0 10px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(7, 9, 14, 0.82);
        color: #f8f9fc;
        font-family: var(--font-mono, monospace);
        font-size: 0.72rem;
        font-weight: 700;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        cursor: pointer;
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
      }

      .qv-toolbar-btn:hover {
        border-color: var(--accent-cyan, #00f2fe);
      }

      .qv-stage.is-light .qv-toolbar-btn {
        background: rgba(255, 253, 249, 0.92);
        color: #141418;
        border-color: rgba(20, 20, 24, 0.24);
      }

      .qv-toolbar-btn.is-active {
        background: var(--accent-cyan, #00f2fe);
        color: #050508;
        border-color: var(--accent-cyan, #00f2fe);
        box-shadow: 0 0 14px rgba(0, 242, 254, 0.42);
      }

      html[data-theme="washi"] .qv-toolbar-btn.is-active {
        background: #d91e36;
        color: #ffffff;
        border-color: #141418;
        box-shadow: 2px 2px 0 #141418;
      }

      html[data-theme="neomanga"] .qv-toolbar-btn.is-active {
        background: var(--accent-red, #ef4444);
        color: #ffffff;
        border-color: #ffffff;
        box-shadow: 0 0 14px rgba(239, 68, 68, 0.48);
      }

      html[data-theme="neomanga"] .qv-counter {
        background: #f5f2eb;
        color: #141418;
        border: 1.5px solid #141418;
      }

      /* Workshop Seal Overlay (bottom-left provenance mark) */
      .qv-stage-seal {
        position: absolute;
        bottom: 10px;
        left: 10px;
        z-index: 3;
        height: 28px;
        width: auto;
        max-width: 112px;
        object-fit: contain;
        opacity: 0.26;
        pointer-events: none;
        user-select: none;
      }

      .qv-fallback-pill {
        position: absolute;
        bottom: 10px;
        right: 10px;
        z-index: 4;
        padding: 3px 9px;
        border-radius: 999px;
        background: rgba(7, 9, 14, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #e2e8f0;
        font-family: var(--font-mono, monospace);
        font-size: 0.7rem;
        font-weight: 700;
        pointer-events: none;
      }

      .qv-stage.is-light .qv-fallback-pill {
        background: rgba(255, 253, 249, 0.9);
        color: #141418;
        border-color: rgba(20, 20, 24, 0.22);
      }

      /* 2.5x Optical Magnifier Loupe */
      .qv-loupe-lens {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 7;
        width: 136px;
        height: 136px;
        border-radius: 50%;
        pointer-events: none;
        opacity: 0;
        transform: translate(-50%, -50%) scale(0.86);
        transition: opacity 0.14s ease, transform 0.14s ease;
        border: 2px solid var(--accent-cyan, #00f2fe);
        box-shadow:
          0 12px 30px rgba(0, 0, 0, 0.65),
          inset 0 0 0 1px rgba(255, 255, 255, 0.24);
        background-repeat: no-repeat;
        background-color: #0c0e16;
        overflow: hidden;
      }

      .qv-stage.is-light .qv-loupe-lens {
        background-color: #f6f3ec;
      }

      html[data-theme="washi"] .qv-loupe-lens {
        border-color: #d91e36;
      }

      html[data-theme="neomanga"] .qv-loupe-lens {
        border-color: var(--accent-red, #ef4444);
      }

      .qv-loupe-lens.is-visible {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
      }

      .qv-loupe-lens.is-touch.is-visible {
        transform: translate(-50%, -135%) scale(1);
      }

      .qv-loupe-lens::before,
      .qv-loupe-lens::after {
        content: "";
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 242, 254, 0.55);
        pointer-events: none;
      }

      .qv-loupe-lens::before {
        width: 14px;
        height: 1px;
      }

      .qv-loupe-lens::after {
        width: 1px;
        height: 14px;
      }

      html[data-theme="washi"] .qv-loupe-lens::before,
      html[data-theme="washi"] .qv-loupe-lens::after,
      html[data-theme="neomanga"] .qv-loupe-lens::before,
      html[data-theme="neomanga"] .qv-loupe-lens::after {
        background: rgba(217, 30, 54, 0.6);
      }

      /* 360° Scrubber Bar below stage */
      .qv-spin-bar {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 10px;
        border-radius: var(--radius-sm, 10px);
        background: var(--bg-surface, #13131e);
        border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.09));
      }

      html[data-theme="washi"] .qv-spin-bar {
        background: #ebe4d6;
        border-color: rgba(20, 20, 24, 0.22);
      }

      html[data-theme="neomanga"] .qv-spin-bar {
        border: 1.5px solid var(--accent-red, #ef4444);
      }

      .qv-drag-hint {
        font-family: var(--font-mono, monospace);
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--text-secondary, #c2c6d9);
        white-space: nowrap;
      }

      .qv-scrubber-range {
        flex: 1 1 auto;
        min-width: 60px;
        height: 6px;
        cursor: ew-resize;
        accent-color: var(--accent-cyan, #00f2fe);
      }

      html[data-theme="washi"] .qv-scrubber-range {
        accent-color: #d91e36;
      }

      html[data-theme="neomanga"] .qv-scrubber-range {
        accent-color: var(--accent-red, #ef4444);
      }

      .qv-angle-badge {
        margin-left: auto;
        font-family: var(--font-mono, monospace);
        font-size: 0.72rem;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(0, 242, 254, 0.14);
        color: var(--accent-cyan, #00f2fe);
        border: 1px solid rgba(0, 242, 254, 0.35);
        min-width: 48px;
        text-align: center;
        white-space: nowrap;
      }

      html[data-theme="washi"] .qv-angle-badge {
        background: rgba(217, 30, 54, 0.12);
        color: #d91e36;
        border-color: rgba(217, 30, 54, 0.38);
      }

      html[data-theme="neomanga"] .qv-angle-badge {
        background: rgba(239, 68, 68, 0.16);
        color: #ff6b81;
        border-color: rgba(239, 68, 68, 0.45);
      }

      body.fx-clean .qv-toolbar-btn,
      body.fx-clean .qv-loupe-lens,
      body.fx-clean .qv-stage {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        transition: none !important;
      }

      @media (max-width: 680px) {
        .qv-toolbar-btn {
          min-height: 36px;
          padding: 0 10px;
          font-size: 0.72rem;
        }

        .qv-loupe-lens {
          width: 108px;
          height: 108px;
        }

        .qv-spin-bar {
          gap: 8px;
          padding: 6px 8px;
        }

        .qv-drag-hint {
          font-size: 0.68rem;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function initQuickViewEnhancer() {
    const modal = document.getElementById("qv-modal") || document.getElementById("quick-view-modal");
    const body = document.getElementById("qv-body");
    if (!modal || !body) return;

    injectStyles();

    let activeDestroy = null;
    let activePause = null;

    function runDestroy() {
      if (typeof activeDestroy === "function") {
        activeDestroy();
        activeDestroy = null;
      }
      activePause = null;
    }

    function runPause() {
      if (typeof activePause === "function") {
        activePause();
      }
    }

    function ensureFallbackStageIfNeeded() {
      const assets = getAssets();
      const fallbackRel = assets.banners_2k && assets.banners_2k.collectibles_inspect;
      const fallbackSrc = resolveAsset(fallbackRel);
      if (!fallbackSrc) return;

      let gallery = body.querySelector(".qv-gallery");
      const existingImg = gallery ? gallery.querySelector("#qv-main-img") : body.querySelector("#qv-main-img");
      if (existingImg) return;

      if (!gallery) {
        gallery = document.createElement("div");
        gallery.className = "qv-gallery";
        body.prepend(gallery);
      }

      let stage = gallery.querySelector(".qv-stage");
      if (!stage) {
        stage = document.createElement("div");
        stage.className = "qv-stage";
        gallery.prepend(stage);
      }

      const titleEl = body.querySelector("#qv-title");
      const img = document.createElement("img");
      img.id = "qv-main-img";
      img.src = fallbackSrc;
      img.alt = titleEl ? titleEl.textContent.trim() : "D&A Store Preview";
      img.className = "qv-empty-fallback";
      stage.prepend(img);

      const pill = document.createElement("span");
      pill.className = "qv-fallback-pill";
      pill.textContent = "📷 Прев'ю стенду";
      stage.appendChild(pill);
    }

    function hydrateQuickView() {
      if (!body.children.length) return;

      ensureFallbackStageIfNeeded();

      const stage = body.querySelector(".qv-stage");
      const mainImg = body.querySelector("#qv-main-img");
      if (!stage || !mainImg) return;

      if (stage.dataset.qv360Ready === "1") return;
      runDestroy();
      stage.dataset.qv360Ready = "1";

      const gallery = stage.closest(".qv-gallery") || body;
      const thumbImgs = Array.from(gallery.querySelectorAll(".qv-thumbs .qv-thumb-btn img"));
      const frames = thumbImgs.length
        ? thumbImgs.map((img) => img.getAttribute("src") || img.src).filter(Boolean)
        : [mainImg.getAttribute("src") || mainImg.src].filter(Boolean);

      if (!frames.length) return;

      const isMulti = frames.length > 1;
      stage.classList.add("is-draggable");

      // State
      let autoSpinTimer = null;
      let autoSpinUserOn = false;
      let loupeActive = false;
      let isDragging = false;
      let dragStartX = 0;
      let dragStartY = 0;
      let dragStartIdx = 0;
      let dragMoved = false;
      let activePointerId = null;
      let lastPointerRel = null;

      // 1. Workshop Seal Overlay (bottom-left)
      const brand = getAssets().brand || {};
      const sealDarkSrc = resolveAsset(brand.stamp_koubou_white);
      const sealLightSrc = resolveAsset(brand.stamp_koubou_ink);
      let sealEl = null;

      if (sealDarkSrc || sealLightSrc) {
        sealEl = document.createElement("img");
        sealEl.className = "qv-stage-seal";
        sealEl.alt = "";
        sealEl.setAttribute("aria-hidden", "true");
        stage.appendChild(sealEl);
      }

      // 2. Top-left Toolbar
      const toolbar = document.createElement("div");
      toolbar.className = "qv-stage-toolbar";

      const bgBtn = document.createElement("button");
      bgBtn.type = "button";
      bgBtn.className = "qv-toolbar-btn";
      bgBtn.setAttribute("data-qv-bg-toggle", "");

      const loupeBtn = document.createElement("button");
      loupeBtn.type = "button";
      loupeBtn.className = "qv-toolbar-btn";
      loupeBtn.setAttribute("data-qv-loupe-toggle", "");
      loupeBtn.setAttribute("aria-pressed", "false");
      loupeBtn.textContent = "🔍 2.5×";

      toolbar.appendChild(bgBtn);
      toolbar.appendChild(loupeBtn);

      let spinBtn = null;
      if (isMulti) {
        spinBtn = document.createElement("button");
        spinBtn.type = "button";
        spinBtn.className = "qv-toolbar-btn";
        spinBtn.setAttribute("data-qv-autospin", "");
        spinBtn.setAttribute("aria-pressed", "false");
        spinBtn.textContent = "🔄 360°";
        toolbar.appendChild(spinBtn);
      }

      stage.appendChild(toolbar);

      // 3. Magnifier Loupe Lens
      const lens = document.createElement("div");
      lens.className = "qv-loupe-lens";
      lens.setAttribute("aria-hidden", "true");
      stage.appendChild(lens);

      // 4. Spin Bar below .qv-stage (above .qv-thumbs)
      const spinBar = document.createElement("div");
      spinBar.className = "qv-spin-bar";

      const dragHint = document.createElement("span");
      dragHint.className = "qv-drag-hint";
      dragHint.textContent = isMulti ? "⇄ Drag 360°" : "⇄ Drag 3D";
      spinBar.appendChild(dragHint);

      let scrubber = null;
      if (isMulti) {
        scrubber = document.createElement("input");
        scrubber.type = "range";
        scrubber.className = "qv-scrubber-range";
        scrubber.min = "0";
        scrubber.max = String(frames.length - 1);
        scrubber.step = "1";
        scrubber.setAttribute("aria-label", "Кут обертання 360°");
        spinBar.appendChild(scrubber);
      }

      const angleBadge = document.createElement("span");
      angleBadge.className = "qv-angle-badge";
      angleBadge.textContent = "0°";
      spinBar.appendChild(angleBadge);

      stage.insertAdjacentElement("afterend", spinBar);

      // Helpers
      function applyStageMode(mode) {
        const isLight = mode === "light";
        stage.classList.toggle("is-light", isLight);
        bgBtn.textContent = isLight ? "☀️ Light" : "🌑 Dark";
        bgBtn.setAttribute("aria-pressed", isLight ? "true" : "false");
        if (sealEl) {
          const nextSeal = isLight ? (sealLightSrc || sealDarkSrc) : (sealDarkSrc || sealLightSrc);
          if (nextSeal) sealEl.src = nextSeal;
        }
        if (loupeActive && lastPointerRel) {
          updateLoupePosition(lastPointerRel.clientX, lastPointerRel.clientY, lastPointerRel.pointerType);
        }
      }

      function getActiveIdx() {
        if (!isMulti) return 0;
        const activeBtn = gallery.querySelector(".qv-thumbs .qv-thumb-btn.is-active");
        if (activeBtn) {
          const parsed = Number(activeBtn.getAttribute("data-qv-thumb"));
          if (!Number.isNaN(parsed)) return ((parsed % frames.length) + frames.length) % frames.length;
        }
        const currentSrc = mainImg.getAttribute("src") || mainImg.src;
        const found = frames.indexOf(currentSrc);
        return found >= 0 ? found : 0;
      }

      function syncScrubberAndBadge(idx) {
        const norm = ((idx % frames.length) + frames.length) % frames.length;
        if (scrubber) scrubber.value = String(norm);
        if (isMulti) {
          const deg = Math.round((norm / frames.length) * 360) % 360;
          angleBadge.textContent = `${deg}°`;
        }
      }

      function goToFrame(idx) {
        if (!isMulti) return;
        const norm = ((idx % frames.length) + frames.length) % frames.length;
        if (norm === getActiveIdx()) {
          syncScrubberAndBadge(norm);
          return;
        }
        const thumbBtn = gallery.querySelector(`.qv-thumb-btn[data-qv-thumb="${norm}"]`);
        if (thumbBtn) {
          thumbBtn.click();
        } else {
          mainImg.src = frames[norm];
          const counter = gallery.querySelector("#qv-counter");
          if (counter) counter.textContent = `${norm + 1} / ${frames.length}`;
        }
        syncScrubberAndBadge(norm);
      }

      function resetSingleTilt() {
        mainImg.style.transform = "";
        if (!isMulti) angleBadge.textContent = "0°";
      }

      function stopAutoSpinTimer() {
        if (autoSpinTimer !== null) {
          clearInterval(autoSpinTimer);
          autoSpinTimer = null;
        }
      }

      function startAutoSpinTimer() {
        stopAutoSpinTimer();
        if (!isMulti || !autoSpinUserOn || isFxClean() || loupeActive || isDragging) return;
        autoSpinTimer = setInterval(() => {
          if (!modal.classList.contains("open") || isFxClean() || loupeActive || isDragging) {
            if (isFxClean()) setAutoSpin(false);
            else stopAutoSpinTimer();
            return;
          }
          goToFrame(getActiveIdx() + 1);
        }, AUTOSPIN_MS);
      }

      function setAutoSpin(on) {
        if (!isMulti || !spinBtn) return;
        autoSpinUserOn = Boolean(on) && !isFxClean();
        spinBtn.classList.toggle("is-active", autoSpinUserOn);
        spinBtn.setAttribute("aria-pressed", autoSpinUserOn ? "true" : "false");
        if (autoSpinUserOn) startAutoSpinTimer();
        else stopAutoSpinTimer();
      }

      function updateLoupePosition(clientX, clientY, pointerType) {
        const stageRect = stage.getBoundingClientRect();
        if (!stageRect.width || !stageRect.height) return;

        const natW = mainImg.naturalWidth || mainImg.clientWidth || stageRect.width;
        const natH = mainImg.naturalHeight || mainImg.clientHeight || stageRect.height;
        const scale = Math.min(stageRect.width / natW, stageRect.height / natH);
        const rw = natW * scale;
        const rh = natH * scale;
        const ox = (stageRect.width - rw) / 2;
        const oy = (stageRect.height - rh) / 2;

        const px = clientX - stageRect.left;
        const py = clientY - stageRect.top;
        const cx = Math.max(ox, Math.min(ox + rw, px));
        const cy = Math.max(oy, Math.min(oy + rh, py));

        const lensSize = lens.offsetWidth || (window.innerWidth <= 680 ? 108 : 136);
        const lensR = lensSize / 2;
        const srcUrl = mainImg.currentSrc || mainImg.src;

        lens.classList.toggle("is-touch", pointerType === "touch");
        lens.style.left = `${cx}px`;
        lens.style.top = `${cy}px`;
        lens.style.backgroundImage = `url("${srcUrl}")`;
        lens.style.backgroundSize = `${rw * ZOOM_FACTOR}px ${rh * ZOOM_FACTOR}px`;
        lens.style.backgroundPosition = `${-((cx - ox) * ZOOM_FACTOR - lensR)}px ${-((cy - oy) * ZOOM_FACTOR - lensR)}px`;
        lens.classList.add("is-visible");

        lastPointerRel = { clientX, clientY, pointerType };
      }

      function setLoupe(on) {
        loupeActive = Boolean(on);
        stage.classList.toggle("is-loupe-active", loupeActive);
        loupeBtn.classList.toggle("is-active", loupeActive);
        loupeBtn.setAttribute("aria-pressed", loupeActive ? "true" : "false");

        if (loupeActive) {
          resetSingleTilt();
          stopAutoSpinTimer();
          if (lastPointerRel) {
            updateLoupePosition(lastPointerRel.clientX, lastPointerRel.clientY, lastPointerRel.pointerType);
          }
        } else {
          lens.classList.remove("is-visible");
          if (autoSpinUserOn) startAutoSpinTimer();
        }
      }

      // Initialize stage background & scrubber
      applyStageMode(getPreferredStageMode());
      syncScrubberAndBadge(getActiveIdx());

      // Event handlers
      const onBgClick = (e) => {
        e.stopPropagation();
        const nextMode = stage.classList.contains("is-light") ? "dark" : "light";
        try {
          sessionStorage.setItem(STAGE_BG_STORAGE_KEY, nextMode);
        } catch (_) {
          // Ignore storage errors
        }
        applyStageMode(nextMode);
        window.dispatchEvent(
          new CustomEvent("dsa:vex-react", {
            detail: {
              type: "quickview-stage",
              text: nextMode === "light"
                ? "☀️ Світлий фон стенду для деталей!"
                : "🌑 Темний студійний фон стенду!"
            }
          })
        );
      };

      const onLoupeClick = (e) => {
        e.stopPropagation();
        setLoupe(!loupeActive);
      };

      const onSpinClick = (e) => {
        e.stopPropagation();
        if (isFxClean()) return;
        if (loupeActive) setLoupe(false);
        setAutoSpin(!autoSpinUserOn);
      };

      const onScrubberInput = () => {
        if (!scrubber) return;
        stopAutoSpinTimer();
        goToFrame(Number(scrubber.value));
      };

      const onScrubberChange = () => {
        if (autoSpinUserOn) startAutoSpinTimer();
      };

      const onStageDblClick = (e) => {
        if (e.target.closest(".qv-nav-btn, .qv-stage-toolbar")) return;
        lastPointerRel = { clientX: e.clientX, clientY: e.clientY, pointerType: "mouse" };
        setLoupe(!loupeActive);
      };

      const onPointerDown = (e) => {
        if (e.target.closest(".qv-nav-btn, .qv-stage-toolbar")) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;

        if (loupeActive) {
          updateLoupePosition(e.clientX, e.clientY, e.pointerType);
          if (e.pointerType === "touch") {
            activePointerId = e.pointerId;
            try { stage.setPointerCapture(e.pointerId); } catch (_) {}
          }
          return;
        }

        if (!isMulti && isFxClean()) return;

        isDragging = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragStartIdx = getActiveIdx();
        activePointerId = e.pointerId;
        stopAutoSpinTimer();

        if (!isMulti) {
          stage.classList.add("is-dragging");
        }
        try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      };

      const onPointerMove = (e) => {
        if (loupeActive) {
          updateLoupePosition(e.clientX, e.clientY, e.pointerType);
          return;
        }

        if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;

        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;

        if (isMulti) {
          if (Math.abs(dx) >= 6) {
            dragMoved = true;
            stage.classList.add("is-dragging");
          }
          if (!dragMoved) return;
          const step = Math.trunc(dx / DRAG_STEP_PX);
          goToFrame(dragStartIdx + step);
        } else if (!isFxClean()) {
          if (Math.abs(dx) >= 4 || Math.abs(dy) >= 4) dragMoved = true;
          const rect = stage.getBoundingClientRect();
          const spanX = Math.max(rect.width * 0.4, 80);
          const spanY = Math.max(rect.height * 0.4, 80);
          const rotY = Math.max(-16, Math.min(16, (dx / spanX) * 16));
          const rotX = Math.max(-9, Math.min(9, (-dy / spanY) * 9));
          mainImg.style.transform = `perspective(900px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(1.03)`;
          angleBadge.textContent = `${Math.round(rotY)}°`;
        }
      };

      const endDragOrTouch = (e) => {
        if (loupeActive && e.pointerType === "touch") {
          lens.classList.remove("is-visible");
        }
        if (activePointerId !== null && e.pointerId === activePointerId) {
          try {
            if (stage.hasPointerCapture && stage.hasPointerCapture(e.pointerId)) {
              stage.releasePointerCapture(e.pointerId);
            }
          } catch (_) {}
          activePointerId = null;
        }
        if (isDragging) {
          isDragging = false;
          stage.classList.remove("is-dragging");
          if (!isMulti) resetSingleTilt();
          if (autoSpinUserOn) startAutoSpinTimer();
        }
      };

      const onPointerLeave = (e) => {
        if (loupeActive && e.pointerType !== "touch") {
          lens.classList.remove("is-visible");
        }
      };

      const onThemeChange = () => {
        let manual = null;
        try {
          manual = sessionStorage.getItem(STAGE_BG_STORAGE_KEY);
        } catch (_) {}
        if (!manual) {
          applyStageMode(getCurrentTheme() === "washi" ? "light" : "dark");
        }
      };

      // Sync with external frame switches (#qv-prev, #qv-next, .qv-thumbs clicks)
      const imgSrcObserver = new MutationObserver(() => {
        syncScrubberAndBadge(getActiveIdx());
        if (loupeActive && lens.classList.contains("is-visible") && lastPointerRel) {
          updateLoupePosition(lastPointerRel.clientX, lastPointerRel.clientY, lastPointerRel.pointerType);
        }
      });
      imgSrcObserver.observe(mainImg, { attributes: true, attributeFilter: ["src"] });

      bgBtn.addEventListener("click", onBgClick);
      loupeBtn.addEventListener("click", onLoupeClick);
      if (spinBtn) spinBtn.addEventListener("click", onSpinClick);
      if (scrubber) {
        scrubber.addEventListener("input", onScrubberInput);
        scrubber.addEventListener("change", onScrubberChange);
      }
      stage.addEventListener("dblclick", onStageDblClick);
      stage.addEventListener("pointerdown", onPointerDown);
      stage.addEventListener("pointermove", onPointerMove);
      stage.addEventListener("pointerup", endDragOrTouch);
      stage.addEventListener("pointercancel", endDragOrTouch);
      stage.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("dsa:theme-change", onThemeChange);

      activePause = () => {
        setAutoSpin(false);
        setLoupe(false);
        isDragging = false;
        activePointerId = null;
        stage.classList.remove("is-dragging");
        resetSingleTilt();
      };

      activeDestroy = () => {
        activePause();
        imgSrcObserver.disconnect();
        bgBtn.removeEventListener("click", onBgClick);
        loupeBtn.removeEventListener("click", onLoupeClick);
        if (spinBtn) spinBtn.removeEventListener("click", onSpinClick);
        if (scrubber) {
          scrubber.removeEventListener("input", onScrubberInput);
          scrubber.removeEventListener("change", onScrubberChange);
        }
        stage.removeEventListener("dblclick", onStageDblClick);
        stage.removeEventListener("pointerdown", onPointerDown);
        stage.removeEventListener("pointermove", onPointerMove);
        stage.removeEventListener("pointerup", endDragOrTouch);
        stage.removeEventListener("pointercancel", endDragOrTouch);
        stage.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("dsa:theme-change", onThemeChange);
      };
    }

    // Observe dynamic renders of #qv-body (openQuickView / fav re-render)
    const bodyObserver = new MutationObserver(() => {
      hydrateQuickView();
    });
    bodyObserver.observe(body, { childList: true });

    // Observe #qv-modal open/close lifecycle
    const modalObserver = new MutationObserver(() => {
      if (modal.classList.contains("open")) {
        hydrateQuickView();
      } else {
        runPause();
      }
    });
    modalObserver.observe(modal, { attributes: true, attributeFilter: ["class"] });

    // Hydrate immediately if Quick View is already open
    if (modal.classList.contains("open") || body.children.length > 0) {
      hydrateQuickView();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initQuickViewEnhancer, { once: true });
  } else {
    initQuickViewEnhancer();
  }
})();
