/**
 * D&A Store // Module 05: 3D Business-Card Brand Crest & Background-Only Kanji Watermarks
 * - Replicates the business-card overlapping lockup (VEX Emblem + crimson D&A overlapping lower half)
 *   with true interactive 3D depth parallax (translateZ layers + layered extrusion shadow)
 * - Places Japanese Kanji strictly as subtle, non-interactive atmospheric background watermarks
 *   (NEVER clickable UI buttons or cluttered card badges!)
 */
(() => {
  "use strict";

  const BRAND = window.DSA_MASTER_ASSETS && window.DSA_MASTER_ASSETS.brand;
  if (!BRAND) return;

  const BASE = window.DSA_BASE || "";
  const STYLE_ID = "dsa-brand-3d-css";

  function getTheme() {
    const raw = (document.documentElement.dataset.theme || "obsidian").toLowerCase();
    return raw === "washi" || raw === "neomanga" ? raw : "obsidian";
  }

  function brandUrl(key) {
    return BRAND[key] ? `${BASE}${BRAND[key]}` : "";
  }

  function pickInkOrWhite(baseKey, forceLightSurface = false) {
    const t = getTheme();
    const useInk = t === "washi" || (t === "neomanga" && forceLightSurface);
    if (baseKey === "emblem") {
      return brandUrl(useInk ? "logo_emblem_ink" : "logo_emblem_dark");
    }
    if (baseKey === "logo_da_crimson") {
      return brandUrl("logo_da_crimson");
    }
    return brandUrl(useInk ? `${baseKey}_ink` : `${baseKey}_white`);
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      /* ===== 1. COMPACT 3D OVERLAPPING HEADER CREST (EXACT CARD LAYERING) ===== */
      .dsa-header-crest {
        position: relative;
        width: 44px;
        height: 44px;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .dsa-header-crest-emblem {
        width: 40px;
        height: 40px;
        object-fit: contain;
        border-radius: 50%;
        position: relative;
        z-index: 1;
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .dsa-header-crest-da {
        position: absolute;
        left: -4px;
        bottom: -2px;
        width: 48px;
        height: auto;
        z-index: 2;
        object-fit: contain;
        transform: rotate(-5deg);
        filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.65));
        pointer-events: none;
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .brand-link:hover .dsa-header-crest-emblem {
        transform: scale(1.04);
      }
      .brand-link:hover .dsa-header-crest-da {
        transform: translate(2px, -2px) rotate(-3deg) scale(1.06);
      }

      /* ===== 2. HERO 3D PARALLAX LOCKUP (1-TO-1 BUSINESS CARD PROPORTIONS: VEX CIRCLE + COMPACT D&A AT LOWER RIM + CALLIGRAPHY BELOW) ===== */
      .dsa-hero-crest-lockup {
        --crest-w: clamp(300px, 27.5vw, 356px);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0;
        margin: 4px 0 6px 0;
        width: var(--crest-w);
        max-width: 100%;
        --px: 0px;
        --py: 0px;
        --rx: 0deg;
        --ry: 0deg;
      }
      .dsa-crest-3d-badge {
        position: relative;
        width: 100%;
        height: calc(var(--crest-w) * 0.72);
        transform: none;
        transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .dsa-hero-crest-lockup.is-tilting .dsa-crest-3d-badge {
        transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));
      }
      .dsa-crest-3d-emblem {
        position: absolute;
        top: 0;
        left: 50%;
        width: 70%;
        height: auto;
        z-index: 1;
        object-fit: contain;
        transform: translate(calc(-50% + var(--px) * 0.35), calc(var(--py) * 0.35));
        transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .dsa-crest-3d-da {
        position: absolute;
        left: 50%;
        bottom: calc(var(--crest-w) * -0.045);
        width: 48%;
        height: auto;
        z-index: 3;
        object-fit: contain;
        /* Crisp, unblurred crimson ink — 3D purely via optical parallax depth & subtle shadow! */
        transform: translate(calc(-50% + var(--px) * 1.45), calc(var(--py) * 1.45));
        transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
        filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.38));
        pointer-events: none;
      }
      .dsa-crest-3d-calligraphy {
        width: 92%;
        height: auto;
        margin-top: calc(var(--crest-w) * 0.025);
        position: relative;
        z-index: 2;
        object-fit: contain;
        object-position: center;
        transform: translate(calc(var(--px) * 0.8), calc(var(--py) * 0.8));
        transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
      }
      html[data-theme="washi"] .dsa-crest-3d-calligraphy {
        filter: drop-shadow(0 2px 5px rgba(20, 20, 24, 0.14));
      }
      html[data-theme="washi"] .dsa-crest-3d-emblem {
        filter: drop-shadow(0 6px 14px rgba(20, 20, 24, 0.16));
      }
      html[data-theme="washi"] .dsa-crest-3d-da {
        filter: drop-shadow(0 4px 8px rgba(20, 20, 24, 0.22));
      }
      .dsa-sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      /* Compact variant for subpage heroes */
      .dsa-hero-crest-lockup--sub {
        --crest-w: 140px;
      }

      /* ===== 3. ATMOSPHERIC BACKGROUND-ONLY KANJI WATERMARKS (NEVER UI BUTTONS!) ===== */
      .dsa-bg-kanji-watermark {
        position: absolute !important;
        pointer-events: none !important;
        user-select: none;
        z-index: 0 !important;
        width: clamp(180px, 24vw, 320px);
        height: auto;
        object-fit: contain;
        opacity: 0.055;
        filter: blur(0.4px);
        transition: opacity 0.35s ease, transform 0.4s ease;
      }
      html[data-theme="washi"] .dsa-bg-kanji-watermark {
        opacity: 0.075;
      }
      html[data-theme="neomanga"] .dsa-bg-kanji-watermark[data-kanji-surface="light"] {
        opacity: 0.08;
      }
      .dsa-bg-kanji-watermark--tr { top: 18px; right: 24px; }
      .dsa-bg-kanji-watermark--bl { bottom: 18px; left: 18px; }
      .dsa-bg-kanji-watermark--br { bottom: 16px; right: 24px; }

      body.fx-clean .dsa-crest-3d-badge,
      body.fx-clean .dsa-crest-3d-calligraphy {
        transform: none !important;
      }
      body.fx-clean .dsa-crest-3d-emblem,
      body.fx-clean .dsa-crest-3d-da {
        transform: translateX(-50%) !important;
      }

      @media (max-width: 960px) {
        .dsa-hero-crest-lockup {
          --crest-w: min(360px, 84vw);
          margin: 0 auto 10px;
        }
        #hero .hero-copy {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        #hero .hero-cta-row,
        #hero .hero-mini-stats {
          justify-content: center;
        }
      }
      @media (max-width: 640px) {
        .dsa-hero-crest-lockup {
          --crest-w: min(310px, 86vw);
        }
        .dsa-bg-kanji-watermark { width: 150px; opacity: 0.04; }
      }
      @media (max-width: 480px) {
        .dsa-header-crest { width: 36px; height: 36px; }
        .dsa-header-crest-emblem { width: 32px; height: 32px; }
        .dsa-header-crest-da { width: 40px; left: -3px; bottom: -2px; }
      }
    `;
    document.head.appendChild(style);
  }

  function upgradeHeaderCrest() {
    document.querySelectorAll(".brand-link").forEach((link) => {
      if (link.dataset.dsaCrestWired === "1") return;
      const oldLogo = link.querySelector("img.brand-logo");
      if (!oldLogo) return;
      link.dataset.dsaCrestWired = "1";

      const wrap = document.createElement("span");
      wrap.className = "dsa-header-crest";

      const emb = document.createElement("img");
      emb.className = "dsa-header-crest-emblem";
      emb.alt = "D&A Emblem";
      emb.loading = "eager";
      emb.decoding = "sync";
      emb.dataset.brandKey = "emblem";
      emb.src = pickInkOrWhite("emblem");

      const da = document.createElement("img");
      da.className = "dsa-header-crest-da";
      da.alt = "D&A";
      da.loading = "eager";
      da.decoding = "sync";
      da.dataset.brandKey = "logo_da_crimson";
      da.src = pickInkOrWhite("logo_da_crimson");

      wrap.appendChild(emb);
      wrap.appendChild(da);
      oldLogo.replaceWith(wrap);
    });

    // Card back logo in about/index.html
    document.querySelectorAll("img.card-back-logo").forEach((img) => {
      img.dataset.brandKey = "emblem";
      img.src = pickInkOrWhite("emblem");
    });
  }

  function build3DHeroLockup() {
    // Only on Home Hero: ensure 3D business-card overlapping lockup is present (already SSR-rendered
    // in index.html for 0 ms FOUC!) and wire interactive 3D pointer parallax on desktop.
    const heroTitle = document.querySelector("#hero .hero-title");
    if (!heroTitle || heroTitle.dataset.dsaCrestWired === "1") return;
    heroTitle.dataset.dsaCrestWired = "1";

    const glitchSpan = heroTitle.querySelector(".glitch-heading");
    if (glitchSpan) {
      glitchSpan.classList.add("dsa-sr-only");
    }

    let lockup = document.getElementById("dsa-hero-crest-lockup");
    if (!lockup) {
      lockup = document.createElement("div");
      lockup.className = "dsa-hero-crest-lockup";
      lockup.id = "dsa-hero-crest-lockup";

      const badge = document.createElement("div");
      badge.className = "dsa-crest-3d-badge";

      const emb = document.createElement("img");
      emb.className = "dsa-crest-3d-emblem";
      emb.alt = "Емблема Векс D&A";
      emb.loading = "eager";
      emb.decoding = "sync";
      emb.dataset.brandKey = "emblem";
      emb.src = pickInkOrWhite("emblem");

      const da = document.createElement("img");
      da.className = "dsa-crest-3d-da";
      da.alt = "D&A";
      da.loading = "eager";
      da.decoding = "sync";
      da.dataset.brandKey = "logo_da_crimson";
      da.src = pickInkOrWhite("logo_da_crimson");

      badge.appendChild(emb);
      badge.appendChild(da);

      const calli = document.createElement("img");
      calli.className = "dsa-crest-3d-calligraphy";
      calli.alt = "Аніме Магазин";
      calli.loading = "eager";
      calli.decoding = "sync";
      calli.dataset.brandKey = "title_anime_magazyn";
      calli.src = pickInkOrWhite("title_anime_magazyn");

      lockup.appendChild(badge);
      lockup.appendChild(calli);
      heroTitle.prepend(lockup);
    }

    // Subtle 3D interactive parallax on the Hero crest as cursor moves over Hero (desktop only)
    const hero = document.getElementById("hero");
    const isWebView = Boolean(
      window.DSA_TG_WEBVIEW || document.documentElement.classList.contains("is-tg-webview")
    );
    if (hero && !isWebView && !window.matchMedia?.("(pointer: coarse)").matches) {
      hero.addEventListener("pointermove", (e) => {
        if (document.body.classList.contains("fx-clean")) return;
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        lockup.classList.add("is-tilting");
        lockup.style.setProperty("--ry", `${(nx * 12).toFixed(2)}deg`);
        lockup.style.setProperty("--rx", `${(-ny * 8).toFixed(2)}deg`);
        lockup.style.setProperty("--px", `${(nx * 14).toFixed(1)}px`);
        lockup.style.setProperty("--py", `${(ny * 10).toFixed(1)}px`);
      }, { passive: true });
      hero.addEventListener("pointerleave", () => {
        lockup.classList.remove("is-tilting");
        lockup.style.setProperty("--ry", "0deg");
        lockup.style.setProperty("--rx", "0deg");
        lockup.style.setProperty("--px", "0px");
        lockup.style.setProperty("--py", "0px");
      });
    }
  }

  function injectBackgroundKanjiWatermarks() {
    // Strictly subtle, large, non-interactive atmospheric background art (NEVER UI buttons!)
    const placements = [
      { sel: "#hero", key: "stamp_mise", pos: "br", surface: "dark" },
      { sel: "#directions", key: "stamp_gentei", pos: "tr", surface: "light" },
      { sel: ".gateways-section", key: "stamp_ninki", pos: "bl", surface: "dark" },
      { sel: ".ws-hero", key: "stamp_koubou", pos: "br", surface: "dark" },
      { sel: ".ws-section", key: "stamp_katana", pos: "tr", surface: "dark" },
      { sel: ".about-hero", key: "stamp_ryuu", pos: "br", surface: "dark" },
      { sel: ".blog-hero-section", key: "stamp_manga", pos: "tr", surface: "dark" },
      { sel: ".catalog-container", key: "stamp_shinsaku", pos: "tr", surface: "dark" },
    ];

    placements.forEach((p) => {
      const sec = document.querySelector(p.sel);
      if (!sec || sec.querySelector(".dsa-bg-kanji-watermark")) return;
      const cs = getComputedStyle(sec);
      if (cs.position === "static") sec.style.position = "relative";
      sec.style.overflowX = "clip";

      const wm = document.createElement("img");
      wm.className = `dsa-bg-kanji-watermark dsa-bg-kanji-watermark--${p.pos}`;
      wm.alt = "";
      wm.setAttribute("aria-hidden", "true");
      wm.loading = "lazy";
      wm.dataset.brandKey = p.key;
      wm.dataset.kanjiSurface = p.surface;
      wm.src = pickInkOrWhite(p.key, p.surface === "light");
      sec.prepend(wm);
    });
  }

  function syncThemeBrandAssets() {
    document.querySelectorAll("[data-brand-key]").forEach((img) => {
      const key = img.dataset.brandKey;
      const forceLight = img.dataset.kanjiSurface === "light";
      const next = pickInkOrWhite(key, forceLight);
      if (next && img.getAttribute("src") !== next) {
        img.src = next;
      }
    });
  }

  function boot() {
    injectStyles();
    upgradeHeaderCrest();
    build3DHeroLockup();
    injectBackgroundKanjiWatermarks();
    syncThemeBrandAssets();
    window.addEventListener("dsa:theme-change", syncThemeBrandAssets);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
