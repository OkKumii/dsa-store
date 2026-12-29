/**
 * =============================================================================
 * D&A Store // Module 07 — Cinematic Theme Transitions (Glitch vs Sumi-e Ink)
 * - 3 distinct 420ms GPU-only transitions on `dsa:theme-change`:
 *   1) obsidian : Cyan/Crimson RGB Scanline Glitch Sweep
 *   2) washi    : Radial Sumi-e Ink-Wash Brush Reveal (from tap/click origin)
 *   3) neomanga : Diagonal Manga Speedline & Crimson Slash
 * - Self-contained <style id="dsa-fx-transitions-style"> & #dsa-theme-transition
 * - Safe on file:// & http://, zero fetch(), body.fx-clean & reduced-motion safe
 * =============================================================================
 */

(() => {
  "use strict";

  if (window.__dsaFxTransitionsInit) return;
  window.__dsaFxTransitionsInit = true;

  const STYLE_ID = "dsa-fx-transitions-style";
  const OVERLAY_ID = "dsa-theme-transition";
  const DURATION_MS = 430;
  const VALID_THEMES = new Set(["obsidian", "washi", "neomanga"]);
  const THEME_CTRL_SELECTOR =
    "[data-theme-set], [data-theme-btn], button[data-theme], [role='button'][data-theme], [role='radio'][data-theme], a[data-theme]";

  let lastTheme = "obsidian";
  let cleanupTimer = 0;
  let lastOrigin = { x: "50%", y: "50%", ts: 0 };
  let preloaded = false;

  const normalizeTheme = (val) => {
    const raw = String(val || "").trim().toLowerCase();
    return VALID_THEMES.has(raw) ? raw : "obsidian";
  };

  const clampPct = (num) => {
    if (!Number.isFinite(num)) return 50;
    return Math.max(0, Math.min(100, Math.round(num * 10) / 10));
  };

  const isReducedMotion = () =>
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);

  const isFxClean = () =>
    Boolean(document.body && document.body.classList.contains("fx-clean"));

  const shouldSkipFx = () =>
    Boolean(document.hidden || isFxClean() || isReducedMotion());

  function resolveStampPath(theme) {
    const brand = window.DSA_MASTER_ASSETS?.brand;
    if (!brand || typeof brand !== "object") return "";
    if (theme === "washi") {
      return brand.stamp_koubou_ink || brand.stamp_ryuu_ink || "";
    }
    if (theme === "neomanga") {
      return brand.stamp_manga_ink || brand.logo_da_crimson || "";
    }
    return brand.stamp_katana_white || brand.stamp_ryuu_white || "";
  }

  function preloadStamps() {
    if (preloaded) return;
    preloaded = true;
    const base = window.DSA_BASE || "";
    const keys = ["obsidian", "washi", "neomanga"];
    keys.forEach((t) => {
      const rel = resolveStampPath(t);
      if (!rel) return;
      try {
        const img = new Image();
        img.decoding = "async";
        img.src = `${base}${rel}`;
      } catch {
        // Ignore preload errors on restricted contexts
      }
    });
  }

  function injectStyles() {
    if (!document.head || document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      #${OVERLAY_ID} {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        height: 100dvh;
        z-index: 990;
        pointer-events: none;
        overflow: hidden;
        opacity: 0;
        contain: strict;
        --fx-ox: 50%;
        --fx-oy: 50%;
      }

      #${OVERLAY_ID}.is-fx-active {
        opacity: 1;
      }

      #${OVERLAY_ID}::before,
      #${OVERLAY_ID}::after,
      #${OVERLAY_ID} .dsa-fx-layer,
      #${OVERLAY_ID} .dsa-fx-layer-sub {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        opacity: 0;
      }

      #${OVERLAY_ID} .dsa-fx-stamp {
        position: absolute;
        top: 50%;
        left: 50%;
        width: clamp(96px, 28vw, 200px);
        height: clamp(96px, 28vw, 200px);
        transform: translate3d(-50%, -50%, 0) scale(0.92);
        background-image: var(--dsa-fx-stamp, none);
        background-repeat: no-repeat;
        background-position: center;
        background-size: contain;
        pointer-events: none;
        opacity: 0;
        display: none;
      }

      #${OVERLAY_ID}.has-stamp .dsa-fx-stamp {
        display: block;
      }

      /* -------------------------------------------------------------------
         1) OBSIDIAN: Cyan / Crimson RGB Scanline Glitch Sweep (420ms)
         ------------------------------------------------------------------- */
      #${OVERLAY_ID}.is-fx-obsidian::before {
        background: linear-gradient(
          180deg,
          rgba(0, 242, 254, 0.16) 0%,
          rgba(5, 5, 8, 0.42) 48%,
          rgba(255, 42, 85, 0.2) 100%
        );
        animation: dsa-fx-obsidian-snap 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      #${OVERLAY_ID}.is-fx-obsidian::after {
        background: linear-gradient(
          90deg,
          rgba(0, 242, 254, 0.5) 0% 18%,
          transparent 18% 40%,
          rgba(255, 42, 85, 0.52) 40% 62%,
          transparent 62% 82%,
          rgba(0, 242, 254, 0.42) 82% 100%
        );
        mix-blend-mode: screen;
        animation: dsa-fx-obsidian-rgb 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      #${OVERLAY_ID}.is-fx-obsidian .dsa-fx-layer {
        background:
          repeating-linear-gradient(
            0deg,
            rgba(0, 242, 254, 0.16) 0 2px,
            transparent 2px 5px
          ),
          linear-gradient(
            180deg,
            transparent 0%,
            rgba(0, 242, 254, 0.26) 44%,
            rgba(255, 42, 85, 0.32) 56%,
            transparent 100%
          );
        animation: dsa-fx-obsidian-sweep 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      #${OVERLAY_ID}.is-fx-obsidian .dsa-fx-layer-sub {
        background: linear-gradient(
          180deg,
          transparent 38%,
          rgba(0, 242, 254, 0.45) 49%,
          rgba(255, 42, 85, 0.48) 51%,
          transparent 62%
        );
        mix-blend-mode: screen;
        animation: dsa-fx-obsidian-sweep 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      #${OVERLAY_ID}.is-fx-obsidian.has-stamp .dsa-fx-stamp {
        animation: dsa-fx-stamp-flash 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      /* -------------------------------------------------------------------
         2) WASHI: Radial Sumi-e Ink-Wash Brush Reveal (420ms)
         ------------------------------------------------------------------- */
      #${OVERLAY_ID}.is-fx-washi::before {
        background: radial-gradient(
          circle at var(--fx-ox, 50%) var(--fx-oy, 50%),
          rgba(244, 239, 230, 0.72) 0%,
          rgba(244, 239, 230, 0.42) 38%,
          rgba(20, 20, 24, 0.36) 72%,
          rgba(20, 20, 24, 0.08) 100%
        );
        animation: dsa-fx-washi-wash 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      #${OVERLAY_ID}.is-fx-washi .dsa-fx-layer {
        background: radial-gradient(
          circle at var(--fx-ox, 50%) var(--fx-oy, 50%),
          transparent 0% 30%,
          rgba(217, 30, 54, 0.38) 42%,
          rgba(20, 20, 24, 0.46) 54%,
          transparent 68%
        );
        animation: dsa-fx-washi-halo 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      #${OVERLAY_ID}.is-fx-washi .dsa-fx-layer-sub {
        background: radial-gradient(
          circle at var(--fx-ox, 50%) var(--fx-oy, 50%),
          rgba(217, 30, 54, 0.24) 0% 14%,
          rgba(244, 239, 230, 0.28) 28%,
          transparent 52%
        );
        animation: dsa-fx-washi-wash 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      #${OVERLAY_ID}.is-fx-washi.has-stamp .dsa-fx-stamp {
        animation: dsa-fx-stamp-hanko 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      /* -------------------------------------------------------------------
         3) NEOMANGA: Diagonal Manga Speedline & Crimson Slash (420ms)
         ------------------------------------------------------------------- */
      #${OVERLAY_ID}.is-fx-neomanga::before {
        background: linear-gradient(
          115deg,
          rgba(5, 5, 8, 0.48) 0%,
          rgba(244, 239, 230, 0.22) 50%,
          rgba(5, 5, 8, 0.48) 100%
        );
        animation: dsa-fx-manga-flash 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      #${OVERLAY_ID}.is-fx-neomanga .dsa-fx-layer {
        left: -25vw;
        right: -25vw;
        background: repeating-linear-gradient(
          115deg,
          rgba(5, 5, 8, 0.86) 0 10px,
          rgba(244, 239, 230, 0.86) 10px 18px,
          transparent 18px 42px
        );
        animation: dsa-fx-neomanga-slash 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      #${OVERLAY_ID}.is-fx-neomanga .dsa-fx-layer-sub {
        left: -25vw;
        right: -25vw;
        background: linear-gradient(
          115deg,
          transparent 45%,
          rgba(217, 30, 54, 0.92) 48.8%,
          #ff2a55 50%,
          rgba(217, 30, 54, 0.92) 51.2%,
          transparent 55%
        );
        animation: dsa-fx-neomanga-slash 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      #${OVERLAY_ID}.is-fx-neomanga.has-stamp .dsa-fx-stamp {
        animation: dsa-fx-stamp-flash 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }

      /* -------------------------------------------------------------------
         Keyframes (GPU transform, opacity, clip-path only)
         ------------------------------------------------------------------- */
      @keyframes dsa-fx-obsidian-snap {
        0% {
          opacity: 0;
          transform: translate3d(0, 0, 0) skewX(0deg);
        }
        20% {
          opacity: 0.95;
          transform: translate3d(-6px, 0, 0) skewX(-4deg);
        }
        45% {
          opacity: 0.82;
          transform: translate3d(6px, 0, 0) skewX(4deg);
        }
        75% {
          opacity: 0.36;
          transform: translate3d(-2px, 0, 0) skewX(-1deg);
        }
        100% {
          opacity: 0;
          transform: translate3d(0, 0, 0) skewX(0deg);
        }
      }

      @keyframes dsa-fx-obsidian-rgb {
        0% {
          opacity: 0;
          transform: translate3d(0, 0, 0);
          clip-path: inset(15% 0 70% 0);
        }
        28% {
          opacity: 0.85;
          transform: translate3d(10px, 0, 0);
          clip-path: inset(28% 0 42% 0);
        }
        58% {
          opacity: 0.65;
          transform: translate3d(-10px, 0, 0);
          clip-path: inset(56% 0 18% 0);
        }
        100% {
          opacity: 0;
          transform: translate3d(0, 0, 0);
          clip-path: inset(82% 0 4% 0);
        }
      }

      @keyframes dsa-fx-obsidian-sweep {
        0% {
          opacity: 0;
          transform: translate3d(0, -100%, 0);
        }
        22% {
          opacity: 0.95;
        }
        78% {
          opacity: 0.72;
        }
        100% {
          opacity: 0;
          transform: translate3d(0, 100%, 0);
        }
      }

      @keyframes dsa-fx-washi-wash {
        0% {
          opacity: 0.92;
          clip-path: circle(0% at var(--fx-ox, 50%) var(--fx-oy, 50%));
        }
        55% {
          opacity: 0.85;
          clip-path: circle(105% at var(--fx-ox, 50%) var(--fx-oy, 50%));
        }
        100% {
          opacity: 0;
          clip-path: circle(150% at var(--fx-ox, 50%) var(--fx-oy, 50%));
        }
      }

      @keyframes dsa-fx-washi-halo {
        0% {
          opacity: 0.95;
          transform: scale(0.92);
          clip-path: circle(0% at var(--fx-ox, 50%) var(--fx-oy, 50%));
        }
        50% {
          opacity: 0.82;
          transform: scale(1);
          clip-path: circle(110% at var(--fx-ox, 50%) var(--fx-oy, 50%));
        }
        100% {
          opacity: 0;
          transform: scale(1.04);
          clip-path: circle(150% at var(--fx-ox, 50%) var(--fx-oy, 50%));
        }
      }

      @keyframes dsa-fx-manga-flash {
        0% {
          opacity: 0;
        }
        22% {
          opacity: 0.82;
        }
        68% {
          opacity: 0.45;
        }
        100% {
          opacity: 0;
        }
      }

      @keyframes dsa-fx-neomanga-slash {
        0% {
          opacity: 0;
          transform: translate3d(-120%, 0, 0) skewX(-24deg);
        }
        18% {
          opacity: 0.96;
        }
        75% {
          opacity: 0.85;
        }
        100% {
          opacity: 0;
          transform: translate3d(120%, 0, 0) skewX(-24deg);
        }
      }

      @keyframes dsa-fx-stamp-flash {
        0% {
          opacity: 0;
          transform: translate3d(-50%, -50%, 0) scale(1.18) rotate(-8deg);
        }
        30% {
          opacity: 0.16;
          transform: translate3d(-50%, -50%, 0) scale(1) rotate(-4deg);
        }
        70% {
          opacity: 0.13;
          transform: translate3d(-50%, -50%, 0) scale(1.01) rotate(-4deg);
        }
        100% {
          opacity: 0;
          transform: translate3d(-50%, -50%, 0) scale(0.96) rotate(-2deg);
        }
      }

      @keyframes dsa-fx-stamp-hanko {
        0% {
          opacity: 0;
          transform: translate3d(-50%, -50%, 0) scale(1.2) rotate(-10deg);
        }
        32% {
          opacity: 0.18;
          transform: translate3d(-50%, -50%, 0) scale(1) rotate(-5deg);
        }
        72% {
          opacity: 0.14;
          transform: translate3d(-50%, -50%, 0) scale(1) rotate(-5deg);
        }
        100% {
          opacity: 0;
          transform: translate3d(-50%, -50%, 0) scale(0.97) rotate(-5deg);
        }
      }

      body.fx-clean #${OVERLAY_ID},
      body.fx-clean #${OVERLAY_ID} * {
        display: none !important;
        animation: none !important;
        opacity: 0 !important;
      }

      @media (prefers-reduced-motion: reduce) {
        #${OVERLAY_ID},
        #${OVERLAY_ID} * {
          display: none !important;
          animation: none !important;
          opacity: 0 !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureOverlay() {
    if (!document.body) return null;
    let el = document.getElementById(OVERLAY_ID);
    if (el) return el;

    el = document.createElement("div");
    el.id = OVERLAY_ID;
    el.className = "dsa-theme-fx";
    el.setAttribute("aria-hidden", "true");

    const layerMain = document.createElement("div");
    layerMain.className = "dsa-fx-layer";

    const layerSub = document.createElement("div");
    layerSub.className = "dsa-fx-layer-sub";

    const stamp = document.createElement("div");
    stamp.className = "dsa-fx-stamp";

    el.appendChild(layerMain);
    el.appendChild(layerSub);
    el.appendChild(stamp);
    document.body.appendChild(el);
    return el;
  }

  function abortTransition() {
    if (cleanupTimer) {
      window.clearTimeout(cleanupTimer);
      cleanupTimer = 0;
    }
    const el = document.getElementById(OVERLAY_ID);
    if (!el) return;
    el.className = "dsa-theme-fx";
    el.style.removeProperty("--fx-ox");
    el.style.removeProperty("--fx-oy");
    el.style.removeProperty("--dsa-fx-stamp");
  }

  function resolveOrigin(customOrigin) {
    if (
      customOrigin &&
      typeof customOrigin.x === "string" &&
      typeof customOrigin.y === "string"
    ) {
      return { x: customOrigin.x, y: customOrigin.y };
    }
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (lastOrigin.ts && now - lastOrigin.ts < 2000) {
      return { x: lastOrigin.x, y: lastOrigin.y };
    }
    return { x: "50%", y: "50%" };
  }

  function triggerTransition(themeInput, opts) {
    if (shouldSkipFx()) {
      abortTransition();
      return false;
    }

    injectStyles();
    const el = ensureOverlay();
    if (!el) return false;

    const theme = normalizeTheme(themeInput);
    const origin = resolveOrigin(opts?.origin);
    const base = window.DSA_BASE || "";
    const stampRel = resolveStampPath(theme);

    if (cleanupTimer) {
      window.clearTimeout(cleanupTimer);
      cleanupTimer = 0;
    }

    // Cancel-on-reentry reset + synchronous reflow for clean restart
    el.className = "dsa-theme-fx";
    void el.offsetWidth;

    el.style.setProperty("--fx-ox", origin.x);
    el.style.setProperty("--fx-oy", origin.y);

    if (stampRel) {
      el.style.setProperty("--dsa-fx-stamp", `url("${base}${stampRel}")`);
      el.classList.add("has-stamp");
    } else {
      el.style.removeProperty("--dsa-fx-stamp");
    }

    el.classList.add("is-fx-active", `is-fx-${theme}`);
    cleanupTimer = window.setTimeout(abortTransition, DURATION_MS);
    return true;
  }

  function captureControlOrigin(target, clientX, clientY) {
    if (!target) return;
    const ctrl = target.closest?.(THEME_CTRL_SELECTOR);
    if (!ctrl) return;

    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    let px = clientX;
    let py = clientY;

    if (!Number.isFinite(px) || !Number.isFinite(py) || (px === 0 && py === 0)) {
      const rect = ctrl.getBoundingClientRect();
      px = rect.left + rect.width / 2;
      py = rect.top + rect.height / 2;
    }

    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    lastOrigin = {
      x: `${clampPct((px / vw) * 100)}%`,
      y: `${clampPct((py / vh) * 100)}%`,
      ts: now,
    };
  }

  function bindEvents() {
    document.addEventListener(
      "pointerdown",
      (e) => captureControlOrigin(e.target, e.clientX, e.clientY),
      { passive: true }
    );

    // Fallback for keyboard-triggered theme switches (Enter / Space)
    document.addEventListener(
      "click",
      (e) => {
        if (e.detail === 0) {
          captureControlOrigin(e.target, 0, 0);
        }
      },
      { passive: true }
    );

    window.addEventListener("dsa:theme-change", (e) => {
      const nextTheme = normalizeTheme(
        e?.detail?.theme || document.documentElement?.dataset?.theme || "obsidian"
      );
      const force = e?.detail?.force === true;
      const isInit = e?.detail?.init === true;

      if (isInit && !force) {
        lastTheme = nextTheme;
        return;
      }
      if (!force && nextTheme === lastTheme) {
        return;
      }

      lastTheme = nextTheme;
      triggerTransition(nextTheme);
    });

    if (document.body && typeof MutationObserver === "function") {
      const obs = new MutationObserver(() => {
        if (isFxClean()) abortTransition();
      });
      obs.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });
    }
  }

  function init() {
    if (!document.head || !document.body) return;
    lastTheme = normalizeTheme(
      document.documentElement?.dataset?.theme || "obsidian"
    );
    injectStyles();
    ensureOverlay();
    preloadStamps();
    bindEvents();
  }

  window.DSA_FX_TRANSITION = {
    play: (theme, opts) => triggerTransition(theme, opts),
    abort: abortTransition,
  };

  if (document.readyState !== "loading") {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  }
})();
