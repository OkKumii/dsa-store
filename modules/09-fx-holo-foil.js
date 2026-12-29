/**
 * =============================================================================
 * DsA Store // Module 09: Holographic Rainbow Foil & Rarity Shader
 * - Realistic pointer-tracked dual-layer prismatic foil + micro-glitter
 * - Supports UR / SSR / SR / Limited badges, 3D card, TCG & Quick View
 * - 3-Theme harmonized (obsidian, washi, neomanga), fx-clean & mobile-safe
 * - Zero fetch(), safe on file:// and http://, strictly scoped IIFE
 * =============================================================================
 */
(() => {
  "use strict";

  const STYLE_ID = "dsa-holo-foil-styles";
  const BASE = window.DSA_BASE || "";
  const RARITY_RE = /(?:^|[^A-Za-z0-9_])(SSR|UR|SEC|SP|PR|LR)(?:$|[^A-Za-z0-9_])|голограф|limited/i;
  const UR_RE = /(?:^|[^A-Za-z0-9_])(UR|SEC|SP)(?:$|[^A-Za-z0-9_])/i;
  const SSR_RE = /(?:^|[^A-Za-z0-9_])(SSR|PR|LR)(?:$|[^A-Za-z0-9_])/i;
  const BADGE_RE = /SSR|UR|Limited/i;
  const QV_HOLO_RE = /картк|бустер|tcg|голограф|limited|візит|(?:^|[^A-Za-z0-9_])(SSR|UR|SEC|SP|PR|LR)(?:$|[^A-Za-z0-9_])/i;

  const prefersReduced = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const isCoarsePointer = Boolean(
    window.matchMedia && window.matchMedia("(pointer: coarse)").matches
  );

  const observedContainers = new WeakSet();
  let scanRafId = 0;
  let pointerRafId = 0;
  let pendingPointer = null;
  let activeHost = null;
  let touchTimerMap = new WeakMap();

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function getTheme() {
    return document.documentElement?.dataset?.theme || "obsidian";
  }

  function isFxClean() {
    return Boolean(document.body && document.body.classList.contains("fx-clean"));
  }

  function resolveAsset(relPath) {
    if (!relPath) return "";
    return `${BASE}${relPath}`;
  }

  function getStampAssetUrl() {
    const brand = window.DSA_MASTER_ASSETS && window.DSA_MASTER_ASSETS.brand;
    if (!brand) return "";
    const theme = getTheme();
    const key = theme === "washi" ? "stamp_gentei_ink" : "stamp_gentei_white";
    return resolveAsset(brand[key] || brand.stamp_gentei_white || brand.stamp_gentei_ink || "");
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      /* === D&A Store // Module 09: Holographic Rainbow Foil & Rarity Shader === */
      .dsa-holo-rel {
        position: relative;
      }

      .dsa-holo-host {
        --holo-x: 50%;
        --holo-y: 50%;
        --holo-angle: 125deg;
        --holo-sparkle: 0;
        --holo-opacity: 0;
        --holo-active-opacity: 0.86;
        --holo-seal-url: none;
      }

      .dsa-holo-host[data-holo-tier="ssr"] {
        --holo-active-opacity: 0.9;
      }

      .dsa-holo-host[data-holo-tier="ur"] {
        --holo-active-opacity: 0.95;
      }

      .dsa-holo-host[data-holo-tier="sr"] {
        --holo-active-opacity: 0.78;
      }

      .dsa-holo-host.dsa-holo-badge {
        --holo-active-opacity: 0.82;
      }

      /* Keep interactive & badge overlays strictly above the foil layer (z-index: 3) */
      .dsa-holo-host > :not(.dsa-holo-foil):not(.hud-ticks) {
        z-index: 4;
      }
      .dsa-holo-host > .photo-count-pill,
      .dsa-holo-host > .product-cat-badge,
      .dsa-holo-host > .card-tap-hint,
      .dsa-holo-host > .qv-nav-btn,
      .dsa-holo-host > .qv-counter,
      .dsa-holo-host > .dsa-rarity-pill {
        z-index: 5;
      }
      .dsa-holo-host > .fav-toggle-btn {
        z-index: 6;
      }

      .dsa-holo-foil {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        z-index: 3;
        overflow: hidden;
        opacity: var(--holo-opacity, 0);
        transition: opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1);
        will-change: opacity;
      }

      /* Layer 1: Prismatic Rainbow Spectrum + Fine Diffraction Grating */
      .dsa-holo-foil::before {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background-image:
          repeating-linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.05) 0px,
            rgba(255, 255, 255, 0.05) 1px,
            transparent 1px,
            transparent 4px
          ),
          linear-gradient(
            var(--holo-angle, 125deg),
            transparent 12%,
            rgba(255, 42, 109, 0.64) 27%,
            rgba(255, 209, 102, 0.6) 40%,
            rgba(5, 217, 232, 0.68) 54%,
            rgba(185, 103, 255, 0.64) 69%,
            rgba(239, 68, 68, 0.42) 79%,
            transparent 90%
          );
        background-size: 100% 100%, 240% 240%;
        background-position: 0 0, var(--holo-x, 50%) var(--holo-y, 50%);
        mix-blend-mode: color-dodge;
        transition: background-position 0.08s linear;
      }

      /* Layer 2: Specular Spotlight + Parallax Micro-Glitter */
      .dsa-holo-foil::after {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background-image:
          radial-gradient(
            circle 220px at var(--holo-x, 50%) var(--holo-y, 50%),
            rgba(255, 255, 255, 0.56) 0%,
            rgba(0, 242, 254, 0.16) 30%,
            transparent 66%
          ),
          radial-gradient(rgba(255, 255, 255, 0.42) 0.8px, transparent 0.8px),
          radial-gradient(rgba(0, 242, 254, 0.34) 0.75px, transparent 0.75px);
        background-size: 100% 100%, 14px 14px, 19px 19px;
        background-position:
          0 0,
          calc(var(--holo-x, 50%) * 0.25) calc(var(--holo-y, 50%) * 0.25),
          calc(var(--holo-x, 50%) * -0.18) calc(var(--holo-y, 50%) * 0.18);
        mix-blend-mode: screen;
        opacity: calc(0.55 + var(--holo-sparkle, 0) * 0.45);
      }

      /* Bright/paper surfaces (e.g. light front of 3D business card) use hard-light/overlay fallback */
      .dsa-holo-host[data-holo-surface="light"] .dsa-holo-foil::before {
        mix-blend-mode: hard-light;
        opacity: 0.72;
      }
      .dsa-holo-host[data-holo-surface="light"] .dsa-holo-foil::after {
        mix-blend-mode: overlay;
        opacity: 0.65;
      }

      /* Tier refinements: UR prism border + gold-cyan-magenta burst */
      .dsa-holo-host[data-holo-tier="ur"] .dsa-holo-foil {
        box-shadow:
          inset 0 0 0 1px rgba(250, 204, 21, 0.44),
          inset 0 0 24px rgba(0, 242, 254, 0.18);
      }

      .dsa-holo-host[data-holo-tier="ur"] .dsa-holo-foil::before {
        background-image:
          repeating-linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.06) 0px,
            rgba(255, 255, 255, 0.06) 1px,
            transparent 1px,
            transparent 3px
          ),
          linear-gradient(
            var(--holo-angle, 125deg),
            transparent 10%,
            rgba(250, 204, 21, 0.72) 24%,
            rgba(255, 42, 109, 0.68) 38%,
            rgba(0, 242, 254, 0.74) 54%,
            rgba(185, 103, 255, 0.68) 70%,
            rgba(250, 204, 21, 0.5) 82%,
            transparent 92%
          );
      }

      .dsa-holo-host[data-holo-tier="sr"] .dsa-holo-foil::before {
        background-image:
          repeating-linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.03) 0px,
            rgba(255, 255, 255, 0.03) 1px,
            transparent 1px,
            transparent 5px
          ),
          linear-gradient(
            var(--holo-angle, 125deg),
            transparent 18%,
            rgba(236, 72, 153, 0.5) 35%,
            rgba(0, 242, 254, 0.54) 52%,
            rgba(226, 232, 240, 0.45) 68%,
            transparent 84%
          );
      }

      /* Optional Micro-Watermark Foil Seal (stamp_gentei) for UR / Limited hosts */
      .dsa-holo-seal {
        position: absolute;
        bottom: 8px;
        right: 8px;
        width: 32px;
        height: 32px;
        pointer-events: none;
        opacity: 0.42;
        background: linear-gradient(
          var(--holo-angle, 125deg),
          rgba(250, 204, 21, 0.9),
          rgba(0, 242, 254, 0.85),
          rgba(255, 42, 109, 0.9)
        );
        -webkit-mask-image: var(--holo-seal-url, none);
        mask-image: var(--holo-seal-url, none);
        -webkit-mask-size: contain;
        mask-size: contain;
        -webkit-mask-repeat: no-repeat;
        mask-repeat: no-repeat;
        -webkit-mask-position: center;
        mask-position: center;
      }

      .dsa-holo-host[data-holo-mode="card"] .dsa-holo-seal {
        top: 10px;
        left: 12px;
        bottom: auto;
        right: auto;
        width: 38px;
        height: 38px;
        opacity: 0.34;
      }

      /* Subtle continuous shimmer for SSR/UR/Limited badges */
      .dsa-holo-host.dsa-holo-badge {
        overflow: hidden;
      }
      .dsa-holo-host.dsa-holo-badge .dsa-holo-foil {
        opacity: 0.45;
      }
      .dsa-holo-host.dsa-holo-badge .dsa-holo-foil::before {
        background-size: 100% 100%, 260% 260%;
        animation: dsa-holo-sweep 5.2s ease-in-out infinite;
      }

      /* Active hover / touch state on desktop */
      .dsa-holo-host:hover .dsa-holo-foil,
      .dsa-holo-host.is-holo-active .dsa-holo-foil {
        opacity: var(--holo-active-opacity, 0.88);
      }

      /* Subtle ambient gleam on 3D card scene even before hover */
      #card-3d-scene .dsa-holo-host .dsa-holo-foil {
        opacity: 0.24;
      }
      #card-3d-scene:hover .dsa-holo-host .dsa-holo-foil,
      #card-3d-scene .dsa-holo-host.is-holo-active .dsa-holo-foil,
      #card-3d-scene.is-holo-pulse .dsa-holo-host .dsa-holo-foil {
        opacity: var(--holo-active-opacity, 0.95);
      }

      /* Rarity Pill injected inside Catalog .card-img-wrapper (bottom-left, collision-free) */
      .dsa-rarity-pill {
        position: absolute;
        bottom: 10px;
        left: 10px;
        z-index: 5;
        pointer-events: none;
        padding: 2px 8px;
        border-radius: 999px;
        font-family: var(--font-mono, monospace);
        font-size: 0.66rem;
        font-weight: 800;
        letter-spacing: 0.08em;
        line-height: 1.35;
        color: #fff;
        background: linear-gradient(120deg, rgba(239, 68, 68, 0.9), rgba(168, 85, 247, 0.9), rgba(0, 242, 254, 0.88));
        border: 1px solid rgba(255, 255, 255, 0.35);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.65);
      }
      .dsa-rarity-pill[data-rarity="UR"] {
        background: linear-gradient(120deg, #f59e0b, #ef4444, #06b6d4);
        border-color: rgba(250, 204, 21, 0.72);
      }
      .dsa-rarity-pill[data-rarity="LIMITED"] {
        background: linear-gradient(120deg, #ec4899, #8b5cf6);
      }

      /* === THEME 2: WASHI (Warm Paper & Sumi-e Ink) === */
      html[data-theme="washi"] .dsa-holo-foil::before {
        background-image:
          repeating-linear-gradient(
            135deg,
            rgba(20, 20, 24, 0.03) 0px,
            rgba(20, 20, 24, 0.03) 1px,
            transparent 1px,
            transparent 5px
          ),
          linear-gradient(
            var(--holo-angle, 125deg),
            transparent 14%,
            rgba(234, 179, 8, 0.56) 28%,
            rgba(217, 30, 54, 0.48) 44%,
            rgba(20, 184, 166, 0.52) 60%,
            rgba(245, 158, 11, 0.48) 76%,
            transparent 90%
          );
        mix-blend-mode: overlay;
      }

      html[data-theme="washi"] .dsa-holo-foil::after {
        background-image:
          radial-gradient(
            circle 200px at var(--holo-x, 50%) var(--holo-y, 50%),
            rgba(255, 250, 235, 0.52) 0%,
            rgba(234, 179, 8, 0.16) 35%,
            transparent 68%
          ),
          radial-gradient(rgba(217, 30, 54, 0.24) 0.75px, transparent 0.75px),
          radial-gradient(rgba(20, 184, 166, 0.24) 0.75px, transparent 0.75px);
        mix-blend-mode: soft-light;
      }

      html[data-theme="washi"] .dsa-holo-host[data-holo-surface="light"] .dsa-holo-foil::before {
        mix-blend-mode: overlay;
        opacity: 0.85;
      }

      html[data-theme="washi"] .dsa-rarity-pill {
        color: #fffdf9;
        background: linear-gradient(120deg, #d91e36, #b45309);
        border-color: #141418;
      }

      /* === THEME 3: NEOMANGA (Crisp B&W + Crimson Halftone Prism) === */
      html[data-theme="neomanga"] .dsa-holo-foil::before {
        background-image:
          radial-gradient(rgba(239, 68, 68, 0.26) 0.85px, transparent 0.85px),
          radial-gradient(rgba(0, 242, 254, 0.24) 0.85px, transparent 0.85px),
          linear-gradient(
            var(--holo-angle, 125deg),
            transparent 14%,
            rgba(255, 255, 255, 0.56) 30%,
            rgba(239, 68, 68, 0.62) 45%,
            rgba(0, 242, 254, 0.58) 60%,
            rgba(226, 232, 240, 0.5) 76%,
            transparent 90%
          );
        background-size: 8px 8px, 11px 11px, 240% 240%;
        background-position: 0 0, 4px 4px, var(--holo-x, 50%) var(--holo-y, 50%);
        mix-blend-mode: hard-light;
      }

      html[data-theme="neomanga"] .dsa-holo-foil::after {
        background-image:
          radial-gradient(
            circle 210px at var(--holo-x, 50%) var(--holo-y, 50%),
            rgba(255, 255, 255, 0.48) 0%,
            rgba(239, 68, 68, 0.16) 34%,
            transparent 66%
          ),
          radial-gradient(rgba(255, 255, 255, 0.36) 0.8px, transparent 0.8px);
        background-size: 100% 100%, 12px 12px;
        mix-blend-mode: screen;
      }

      html[data-theme="neomanga"] .dsa-rarity-pill {
        border: 1.5px solid #141418;
        box-shadow: 2px 2px 0 #ef4444;
      }

      /* === Mobile & Coarse Pointer Passive GPU Shimmer === */
      @keyframes dsa-holo-sweep {
        0%, 100% {
          background-position: 0 0, 12% 18%;
        }
        50% {
          background-position: 0 0, 88% 82%;
        }
      }

      @media (max-width: 768px), (pointer: coarse) {
        .dsa-holo-host[data-holo-tier="ssr"] .dsa-holo-foil,
        .dsa-holo-host[data-holo-tier="ur"] .dsa-holo-foil,
        #card-3d-scene .dsa-holo-host .dsa-holo-foil {
          opacity: 0.46;
        }
        .dsa-holo-host[data-holo-tier="ssr"] .dsa-holo-foil::before,
        .dsa-holo-host[data-holo-tier="ur"] .dsa-holo-foil::before,
        #card-3d-scene .dsa-holo-host .dsa-holo-foil::before {
          animation: dsa-holo-sweep 6s ease-in-out infinite;
        }
        .dsa-holo-host.is-holo-active .dsa-holo-foil {
          opacity: var(--holo-active-opacity, 0.88);
        }
      }

      /* === Clean FX Mode & Reduced Motion Respect === */
      body.fx-clean .dsa-holo-foil,
      body.fx-clean .dsa-holo-foil::before,
      body.fx-clean .dsa-holo-foil::after {
        opacity: 0 !important;
        animation: none !important;
      }

      @media (prefers-reduced-motion: reduce) {
        .dsa-holo-foil,
        .dsa-holo-foil::before,
        .dsa-holo-foil::after {
          opacity: 0 !important;
          animation: none !important;
          transition: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function applySealAsset(host) {
    if (!host) return;
    const sealUrl = getStampAssetUrl();
    if (sealUrl) {
      host.style.setProperty("--holo-seal-url", `url("${sealUrl}")`);
    } else {
      host.style.removeProperty("--holo-seal-url");
    }
  }

  function attachFoil(el, options = {}) {
    if (!el || !(el instanceof Element)) return null;

    const opts = typeof options === "string" ? { tier: options } : options;
    const tier = (opts.tier || el.getAttribute("data-holo-tier") || el.getAttribute("data-holo") || "ssr").toLowerCase();
    if (tier === "off" || tier === "false" || tier === "none") return null;

    const mode = opts.mode || (el.classList.contains("banner-pill") ? "badge" : "card");
    const surface = opts.surface || el.getAttribute("data-holo-surface") || "";
    const wantSeal = Boolean(opts.seal || tier === "ur");

    if (el.dataset.holoBound === "1") {
      el.setAttribute("data-holo-tier", tier);
      if (surface) el.setAttribute("data-holo-surface", surface);
      if (wantSeal) applySealAsset(el);
      return el.querySelector(":scope > .dsa-holo-foil");
    }

    const computedPos = window.getComputedStyle(el).position;
    if (computedPos === "static") {
      el.classList.add("dsa-holo-rel");
    }

    el.classList.add("dsa-holo-host");
    el.setAttribute("data-holo-tier", tier);
    el.setAttribute("data-holo-mode", mode);
    if (mode === "badge") {
      el.classList.add("dsa-holo-badge");
    }
    if (surface) {
      el.setAttribute("data-holo-surface", surface);
    }

    const foil = document.createElement("span");
    foil.className = "dsa-holo-foil";
    foil.setAttribute("aria-hidden", "true");

    if (wantSeal && mode !== "badge") {
      const seal = document.createElement("span");
      seal.className = "dsa-holo-seal";
      seal.setAttribute("aria-hidden", "true");
      foil.appendChild(seal);
      applySealAsset(el);
    }

    el.appendChild(foil);
    el.dataset.holoBound = "1";
    return foil;
  }

  function detachFoil(el) {
    if (!el || !(el instanceof Element)) return;
    const foil = el.querySelector(":scope > .dsa-holo-foil");
    if (foil) foil.remove();
    el.classList.remove("dsa-holo-host", "dsa-holo-badge", "dsa-holo-rel", "is-holo-active");
    delete el.dataset.holoBound;
    el.removeAttribute("data-holo-tier");
    el.removeAttribute("data-holo-mode");
    el.removeAttribute("data-holo-surface");
    resetHostVars(el);
  }

  function classifyRarityFromText(text, isCardCategory = false) {
    if (UR_RE.test(text)) {
      return { tier: "ur", label: "UR", seal: true };
    }
    if (SSR_RE.test(text) || isCardCategory) {
      return { tier: "ssr", label: "SSR", seal: false };
    }
    return { tier: "sr", label: "LIMITED", seal: true };
  }

  function ensureRarityPill(wrapper, label) {
    if (!wrapper || wrapper.querySelector(":scope > .dsa-rarity-pill")) return;
    const pill = document.createElement("span");
    pill.className = "dsa-rarity-pill";
    pill.setAttribute("data-rarity", label);
    pill.textContent = label;
    wrapper.appendChild(pill);
  }

  function scanBusinessCardAndGateway() {
    const front = document.querySelector("#card-3d-scene .card-3d-front");
    if (front) attachFoil(front, { tier: "ur", mode: "card", surface: "light", seal: true });

    const back = document.querySelector("#card-3d-scene .card-3d-back");
    if (back) attachFoil(back, { tier: "ur", mode: "card", seal: true });

    const gwCardThumb = document.querySelector(".gw-about .gw-card-thumb");
    if (gwCardThumb) attachFoil(gwCardThumb, { tier: "ur", mode: "card", surface: "light", seal: true });
  }

  function scanPortalBanners() {
    const cardsBanner = document.querySelector(".portal-banner.banner-cards");
    if (cardsBanner) attachFoil(cardsBanner, { tier: "ssr", mode: "banner" });

    const pinsBanner = document.querySelector(".portal-banner.banner-pins");
    if (pinsBanner) attachFoil(pinsBanner, { tier: "sr", mode: "banner" });

    const pills = document.querySelectorAll(".banner-pill");
    for (let i = 0; i < pills.length; i++) {
      const pill = pills[i];
      const txt = pill.textContent || "";
      if (BADGE_RE.test(txt)) {
        const tier = UR_RE.test(txt) ? "ur" : SSR_RE.test(txt) ? "ssr" : "sr";
        attachFoil(pill, { tier, mode: "badge" });
      }
    }
  }

  function scanCatalogProducts() {
    const cards = document.querySelectorAll(".product-card");
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const wrapper = card.querySelector(".card-img-wrapper");
      if (!wrapper) continue;

      const isCardCat = card.classList.contains("cat-cards");
      const titleText = card.querySelector(".product-title")?.textContent || "";
      const descText = card.querySelector(".product-desc")?.textContent || "";
      const badgeText = card.querySelector(".product-cat-badge")?.textContent || "";
      const combined = `${titleText} ${descText} ${badgeText}`;

      if (isCardCat || RARITY_RE.test(combined)) {
        const meta = classifyRarityFromText(combined, isCardCat);
        attachFoil(wrapper, { tier: meta.tier, mode: "card", seal: meta.seal });
        ensureRarityPill(wrapper, meta.label);
      }
    }
  }

  function scanQuickView() {
    const qvBody = document.getElementById("qv-body");
    if (!qvBody) return;

    const mediaHost =
      qvBody.querySelector(".qv-media") ||
      qvBody.querySelector(".qv-stage") ||
      qvBody.querySelector("img")?.parentElement;
    if (!mediaHost) return;

    const titleText = qvBody.querySelector("#qv-title, .qv-title")?.textContent || "";
    const descText = qvBody.querySelector(".qv-desc")?.textContent || "";
    const metaText = qvBody.querySelector(".qv-meta")?.textContent || "";
    const combined = `${titleText} ${descText} ${metaText}`;

    if (QV_HOLO_RE.test(combined)) {
      const isCard = /картк|бустер|tcg/i.test(combined);
      const meta = classifyRarityFromText(combined, isCard);
      attachFoil(mediaHost, { tier: meta.tier, mode: "card", seal: meta.seal });
    }
  }

  function scanStickersAndGenericHooks() {
    const featured = document.querySelectorAll(
      ".sticker-card.is-featured, .stk-card.is-featured, .dsa-sticker-featured, .pack-card[data-featured='true'], [data-holo]"
    );
    for (let i = 0; i < featured.length; i++) {
      const el = featured[i];
      const attr = el.getAttribute("data-holo");
      if (attr === "off" || attr === "false") continue;
      const tier = attr && /^(sr|ssr|ur)$/i.test(attr) ? attr.toLowerCase() : "ssr";
      attachFoil(el, { tier, mode: "card", seal: tier === "ur" });
    }
  }

  function observeDynamicContainers() {
    if (typeof MutationObserver !== "function") return;
    const selectors = ["#products-grid", "#qv-body", "#stickers-grid", "#stk-grid"];
    for (let i = 0; i < selectors.length; i++) {
      const node = document.querySelector(selectors[i]);
      if (!node || observedContainers.has(node)) continue;
      const obs = new MutationObserver(() => scheduleScan());
      obs.observe(node, { childList: true, subtree: true });
      observedContainers.add(node);
    }
  }

  function scanAll() {
    scanBusinessCardAndGateway();
    scanPortalBanners();
    scanCatalogProducts();
    scanQuickView();
    scanStickersAndGenericHooks();
    observeDynamicContainers();
    syncTheme();
  }

  function scheduleScan() {
    if (scanRafId) return;
    scanRafId = window.requestAnimationFrame(() => {
      scanRafId = 0;
      scanAll();
    });
  }

  function syncTheme() {
    const hosts = document.querySelectorAll(".dsa-holo-host[data-holo-tier='ur'], .dsa-holo-host .dsa-holo-seal");
    for (let i = 0; i < hosts.length; i++) {
      const host = hosts[i].classList.contains("dsa-holo-host")
        ? hosts[i]
        : hosts[i].closest(".dsa-holo-host");
      if (host) applySealAsset(host);
    }
  }

  function updateHostFromPoint(host, clientX, clientY) {
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = clamp((clientX - rect.left) / rect.width, 0, 1);
    const ny = clamp((clientY - rect.top) / rect.height, 0, 1);
    const angle = (Math.atan2(ny - 0.5, nx - 0.5) * 180) / Math.PI + 135;
    const dist = Math.hypot(nx - 0.5, ny - 0.5);
    const sparkle = clamp(1 - dist * 0.9, 0.2, 1);

    host.style.setProperty("--holo-x", `${(nx * 100).toFixed(1)}%`);
    host.style.setProperty("--holo-y", `${(ny * 100).toFixed(1)}%`);
    host.style.setProperty("--holo-angle", `${angle.toFixed(1)}deg`);
    host.style.setProperty("--holo-sparkle", sparkle.toFixed(2));
    host.style.setProperty("--holo-opacity", "var(--holo-active-opacity, 0.88)");
  }

  function resetHostVars(host) {
    if (!host) return;
    host.style.removeProperty("--holo-x");
    host.style.removeProperty("--holo-y");
    host.style.removeProperty("--holo-angle");
    host.style.removeProperty("--holo-sparkle");
    host.style.removeProperty("--holo-opacity");
    host.classList.remove("is-holo-active");
  }

  function pulseTouchHost(host, clientX, clientY) {
    if (!host || isFxClean() || prefersReduced) return;
    updateHostFromPoint(host, clientX, clientY);
    host.classList.add("is-holo-active");

    const prevTimer = touchTimerMap.get(host);
    if (prevTimer) window.clearTimeout(prevTimer);
    const timerId = window.setTimeout(() => {
      resetHostVars(host);
      touchTimerMap.delete(host);
    }, 750);
    touchTimerMap.set(host, timerId);
  }

  function initPointerPhysics() {
    if (prefersReduced) return;

    if (!isCoarsePointer) {
      document.addEventListener(
        "pointermove",
        (e) => {
          if (isFxClean()) return;
          pendingPointer = {
            target: e.target,
            x: e.clientX,
            y: e.clientY,
          };
          if (pointerRafId) return;
          pointerRafId = window.requestAnimationFrame(() => {
            pointerRafId = 0;
            const snap = pendingPointer;
            pendingPointer = null;
            if (!snap || isFxClean()) return;

            const host =
              snap.target && snap.target.closest ? snap.target.closest(".dsa-holo-host") : null;
            if (activeHost && activeHost !== host) {
              resetHostVars(activeHost);
            }
            activeHost = host;
            if (host) {
              updateHostFromPoint(host, snap.x, snap.y);
            }
          });
        },
        { passive: true }
      );

      document.addEventListener("pointerout", (e) => {
        const host = e.target && e.target.closest ? e.target.closest(".dsa-holo-host") : null;
        if (!host) return;
        if (!e.relatedTarget || !host.contains(e.relatedTarget)) {
          if (activeHost === host) activeHost = null;
          resetHostVars(host);
        }
      });
    } else {
      document.addEventListener(
        "pointerdown",
        (e) => {
          if (isFxClean()) return;
          const host = e.target && e.target.closest ? e.target.closest(".dsa-holo-host") : null;
          if (host) pulseTouchHost(host, e.clientX, e.clientY);
        },
        { passive: true }
      );

      document.addEventListener(
        "touchmove",
        (e) => {
          if (isFxClean() || !e.touches || !e.touches.length) return;
          const touch = e.touches[0];
          const el = document.elementFromPoint(touch.clientX, touch.clientY);
          const host = el && el.closest ? el.closest(".dsa-holo-host") : null;
          if (host) pulseTouchHost(host, touch.clientX, touch.clientY);
        },
        { passive: true }
      );
    }

    // Pulse 3D business card shimmer briefly on flip
    document.addEventListener("click", (e) => {
      if (isFxClean()) return;
      if (e.target && e.target.closest && e.target.closest("#card-3d-scene, #flip-card-btn")) {
        const scene = document.getElementById("card-3d-scene");
        if (!scene) return;
        scene.classList.add("is-holo-pulse");
        window.setTimeout(() => scene.classList.remove("is-holo-pulse"), 820);
      }
    });
  }

  function initObservers() {
    window.addEventListener("dsa:theme-change", syncTheme);
    window.addEventListener("dsa:banners-shuffle", scheduleScan);

    if (typeof MutationObserver === "function" && document.documentElement) {
      const themeObs = new MutationObserver(() => syncTheme());
      themeObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    }
  }

  function init() {
    if (window.DSA_TG_WEBVIEW || document.documentElement.classList.contains("is-tg-webview")) {
      return;
    }
    injectStyles();
    scanAll();
    initPointerPhysics();
    initObservers();
  }

  window.DSA_HOLO_FOIL = {
    refresh: scanAll,
    attach: attachFoil,
    detach: detachFoil,
    cardsMeta: () => (window.DSA_MASTER_ASSETS && window.DSA_MASTER_ASSETS.cards_12) || [],
    getStampAsset: getStampAssetUrl,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
