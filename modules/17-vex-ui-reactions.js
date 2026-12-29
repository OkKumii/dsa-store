/**
 * D&A Store // Module 17 v2.0: Living VEX Reactions & Dynamic Manga FX Engine
 * - Full-site living personality for VEX (Guide, Shelf Manager, Crafter, Blogger, 21+ Vault, D20 Host)
 * - 6 lightweight hardware-accelerated Manga FX presets: impact, glitch, crit, hearts, ink, bounce
 * - 14 contextual reactions & easter eggs (time greeting, 5-click BANKAI logo, 5 search eggs,
 *   cart combo x1/x2/x3+, favorites hearts, checkout NP, theme swap, 3D card flip & skin change,
 *   Quick View, 21+ & NRI filters, footer farewell interaction, clickable toast poke!)
 * - 100% Telegram WebView & fx-clean safe (auto-switches to crisp WebP + minimal CSS transitions)
 */
(() => {
  "use strict";

  const ASSETS = window.DSA_MASTER_ASSETS;
  if (!ASSETS) return;
  const BASE = window.DSA_BASE || "";

  function findEntry(list, stem, pack) {
    if (!Array.isArray(list)) return null;
    if (pack) {
      const exact = list.find((a) => a.stem === stem && a.pack === pack);
      if (exact) return exact;
    }
    // Prefer SFW when pack is not explicitly specified
    const sfw = list.find((a) => a.stem === stem && (!a.pack || a.pack === "SFW"));
    if (sfw) return sfw;
    return list.find((a) => a.stem === stem) || null;
  }

  function animUrl(stem, pack = "") {
    const hit = findEntry(ASSETS.pack_anim, stem, pack);
    return hit ? `${BASE}${hit.file}` : "";
  }

  function staticUrl(stem, pack = "") {
    const hit = findEntry(ASSETS.pack_static, stem, pack);
    return hit ? `${BASE}${hit.file}` : "";
  }

  function uiUrl(key) {
    const f = ASSETS.ui_stickers && ASSETS.ui_stickers[key];
    return f ? `${BASE}${f}` : "";
  }

  function isLiteMedia() {
    const ua = navigator.userAgent || "";
    return Boolean(
      window.DSA_TG_WEBVIEW ||
      document.documentElement.classList.contains("is-tg-webview") ||
      /iPhone|iPad|iPod|Telegram|AyuGram|;\s*wv\)/i.test(ua) ||
      (window.matchMedia?.("(pointer: coarse)").matches && window.innerWidth <= 900)
    );
  }

  function isFxReduced() {
    return Boolean(
      isLiteMedia() ||
      document.body?.classList.contains("fx-clean") ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );
  }

  function injectStyles() {
    if (document.getElementById("dsa-vex-story-css")) return;
    const s = document.createElement("style");
    s.id = "dsa-vex-story-css";
    s.textContent = `
      /* === Search Easter-Egg Dynamic Banner === */
      .dsa-manga-easter-egg {
        position: relative;
        overflow: hidden;
        display: flex;
        align-items: center;
        gap: 16px;
        margin: 12px 0 18px;
        padding: 14px 18px;
        border-radius: 18px;
        background: var(--bg-surface, #13131e);
        border: 1.5px solid var(--accent-red, #ef4444);
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.32);
        animation: dsaEggPop 0.38s cubic-bezier(0.22, 1.25, 0.36, 1) both;
      }
      .dsa-manga-easter-egg.egg-crit { border-color: #f59e0b; box-shadow: 0 14px 32px rgba(245, 158, 11, 0.24); }
      .dsa-manga-easter-egg.egg-21 { border-color: #ec4899; box-shadow: 0 14px 32px rgba(236, 72, 153, 0.24); }
      .dsa-manga-easter-egg.egg-craft { border-color: var(--accent-cyan, #00f2fe); }
      .dsa-manga-easter-egg video,
      .dsa-manga-easter-egg img {
        width: 108px;
        height: 108px;
        object-fit: contain;
        flex-shrink: 0;
        filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.3));
      }
      .dsa-manga-easter-egg strong {
        display: block;
        font-family: var(--font-display);
        font-size: 1.02rem;
        margin-bottom: 4px;
      }
      .dsa-manga-easter-egg p {
        margin: 0;
        font-size: 0.88rem;
        color: var(--text-secondary);
        line-height: 1.42;
      }
      .dsa-egg-kicker {
        display: inline-block;
        font-family: var(--font-mono);
        font-size: 0.66rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--accent-red, #ef4444);
        margin-bottom: 3px;
      }
      @keyframes dsaEggPop {
        0% { opacity: 0; transform: translateY(-10px) scale(0.96); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }

      /* === Empty Cart / Search / Cabinet VEX Stickers === */
      .dsa-empty-cart-vex {
        display: block;
        width: clamp(168px, 24vh, 256px);
        height: clamp(168px, 24vh, 256px);
        max-width: 78%;
        margin: 0 auto 8px;
        object-fit: contain;
        cursor: pointer;
        filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.22));
        transition: transform 0.22s cubic-bezier(0.22, 1.35, 0.36, 1);
      }
      .dsa-empty-cart-vex:hover { transform: scale(1.05) rotate(-2deg); }
      .dsa-empty-cart-vex.is-pop,
      .dsa-empty-state-vex.is-pop {
        animation: dsaStickerSquash 0.42s cubic-bezier(0.22, 1.35, 0.36, 1);
      }
      .dsa-empty-role-tag {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 4px 11px;
        border-radius: 999px;
        background: var(--accent-red-soft, rgba(239, 68, 68, 0.12));
        border: 1px solid var(--border-crimson, rgba(239, 68, 68, 0.36));
        font-family: var(--font-mono);
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: var(--accent-red, #ef4444);
        margin: 0 auto 8px;
      }
      .dsa-empty-role-tag i,
      .dsa-empty-role-tag svg {
        font-size: 0.78rem !important;
        width: auto !important;
        height: auto !important;
        margin: 0 !important;
        display: inline-block !important;
        opacity: 1 !important;
        color: inherit !important;
      }
      .empty-cart-message.has-vex-sticker { padding: 8px 16px 14px; }
      .empty-cart-message.has-vex-sticker > i.fa-shopping-bag { display: none; }

      .dsa-empty-state-vex {
        display: block;
        width: clamp(168px, 22vw, 218px);
        height: clamp(168px, 22vw, 218px);
        margin: 0 auto 10px;
        object-fit: contain;
        cursor: pointer;
        filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.24));
        transition: transform 0.22s cubic-bezier(0.22, 1.35, 0.36, 1);
      }
      .dsa-empty-state-vex:hover { transform: scale(1.06) rotate(2deg); }
      .empty-results.has-vex-sticker > i,
      .empty-box.has-vex-sticker > i { display: none; }
      .empty-box .dsa-empty-state-vex { width: 156px; height: 156px; }

      /* === Dynamic VEX Reaction Toast + Manga FX Stage === */
      .dsa-story-toast {
        position: fixed;
        right: 20px;
        bottom: 24px;
        z-index: 980;
        display: flex;
        align-items: center;
        gap: 12px;
        max-width: min(390px, calc(100vw - 28px));
        padding: 11px 30px 13px 11px;
        border-radius: 18px;
        background: var(--bg-surface, rgba(16, 16, 26, 0.96));
        border: 1.5px solid var(--accent-red, #ef4444);
        color: var(--text-primary, #f8f9fc);
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.42), 0 0 0 1px rgba(255, 255, 255, 0.06);
        transform: translateY(28px) scale(0.92);
        opacity: 0;
        pointer-events: none;
        overflow: visible;
        transition: opacity 0.24s ease, transform 0.34s cubic-bezier(0.22, 1.32, 0.36, 1), border-color 0.24s ease;
      }
      html:not(.is-tg-webview) .dsa-story-toast {
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }
      .dsa-story-toast.is-open {
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }
      .dsa-toast-clip {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        overflow: hidden;
        pointer-events: none;
        z-index: 0;
      }
      .dsa-toast-speedlines {
        position: absolute;
        inset: -60%;
        opacity: 0;
        background: repeating-conic-gradient(
          from 0deg,
          rgba(239, 68, 68, 0.14) 0deg 4deg,
          transparent 4deg 14deg
        );
        pointer-events: none;
      }
      .dsa-toast-ring {
        position: absolute;
        left: 44px;
        top: 50%;
        width: 24px;
        height: 24px;
        margin: -12px 0 0 -12px;
        border-radius: 50%;
        border: 2.5px solid var(--accent-red, #ef4444);
        opacity: 0;
        pointer-events: none;
      }
      .dsa-toast-progress {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 3px;
        background: linear-gradient(90deg, var(--accent-red, #ef4444), var(--accent-cyan, #00f2fe));
        transform-origin: left center;
        transform: scaleX(0);
      }
      .dsa-story-toast.is-open .dsa-toast-progress {
        animation: dsaToastBar var(--toast-dur, 4000ms) linear forwards;
      }
      .dsa-toast-media-wrap {
        position: relative;
        z-index: 2;
        width: 78px;
        height: 78px;
        flex-shrink: 0;
        cursor: pointer;
      }
      .dsa-toast-media-wrap video,
      .dsa-toast-media-wrap img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
        filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.34));
        transition: transform 0.2s ease;
      }
      .dsa-toast-media-wrap:hover video,
      .dsa-toast-media-wrap:hover img {
        transform: scale(1.08) rotate(-4deg);
      }
      .dsa-toast-body {
        position: relative;
        z-index: 2;
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
      }
      .dsa-toast-role {
        font-family: var(--font-mono);
        font-size: 0.64rem;
        font-weight: 800;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--accent-red, #ef4444);
      }
      .dsa-toast-text {
        font-size: 0.84rem;
        font-weight: 600;
        line-height: 1.36;
        color: var(--text-primary);
      }
      .dsa-toast-close {
        position: absolute;
        top: 6px;
        right: 7px;
        z-index: 3;
        width: 22px;
        height: 22px;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: var(--text-muted, #94a3b8);
        font-size: 0.78rem;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .dsa-toast-close:hover {
        background: rgba(239, 68, 68, 0.14);
        color: var(--accent-red, #ef4444);
      }
      .dsa-toast-badge {
        position: absolute;
        top: -12px;
        left: 12px;
        z-index: 5;
        padding: 3px 9px;
        border-radius: 999px;
        font-family: var(--font-display);
        font-size: 0.68rem;
        font-weight: 900;
        letter-spacing: 0.07em;
        color: #fff;
        background: linear-gradient(135deg, #ef4444, #f59e0b);
        box-shadow: 0 6px 16px rgba(239, 68, 68, 0.45);
        animation: dsaBadgePop 0.45s cubic-bezier(0.22, 1.45, 0.36, 1) both;
      }

      /* === 6 Signature FX Presets === */
      .dsa-story-toast.fx-impact.is-open .dsa-toast-media-wrap {
        animation: dsaStickerSquash 0.52s cubic-bezier(0.22, 1.4, 0.36, 1);
      }
      .dsa-story-toast.fx-impact.is-open .dsa-toast-speedlines {
        animation: dsaSpeedFlash 0.7s ease-out forwards;
      }
      .dsa-story-toast.fx-impact.is-open .dsa-toast-ring {
        animation: dsaShockRing 0.55s ease-out forwards;
      }

      .dsa-story-toast.fx-glitch {
        border-color: #ec4899;
        box-shadow: 0 18px 40px rgba(236, 72, 153, 0.32), -2px 0 0 rgba(0, 242, 254, 0.55), 2px 0 0 rgba(239, 68, 68, 0.55);
      }
      .dsa-story-toast.fx-glitch.is-open {
        animation: dsaGlitchKick 0.38s steps(2, end);
      }
      .dsa-story-toast.fx-glitch .dsa-toast-role { color: #ec4899; }

      .dsa-story-toast.fx-crit {
        border-color: #f59e0b;
        box-shadow: 0 18px 42px rgba(245, 158, 11, 0.36);
      }
      .dsa-story-toast.fx-crit .dsa-toast-role { color: #f59e0b; }
      .dsa-story-toast.fx-crit .dsa-toast-ring { border-color: #f59e0b; }
      .dsa-story-toast.fx-crit.is-open .dsa-toast-ring {
        animation: dsaShockRing 0.65s ease-out forwards;
      }
      .dsa-story-toast.fx-crit.is-open .dsa-toast-media-wrap {
        animation: dsaCritSpinPop 0.58s cubic-bezier(0.22, 1.38, 0.36, 1);
      }

      .dsa-story-toast.fx-hearts {
        border-color: #fb7185;
      }
      .dsa-story-toast.fx-hearts.is-open .dsa-toast-media-wrap {
        animation: dsaHeartBounce 0.5s ease;
      }

      .dsa-story-toast.fx-ink {
        border-color: var(--accent-cyan, #00f2fe);
      }
      .dsa-story-toast.fx-ink .dsa-toast-ring { border-color: var(--accent-cyan, #00f2fe); }
      .dsa-story-toast.fx-ink.is-open .dsa-toast-ring {
        animation: dsaShockRing 0.6s ease-out forwards;
      }
      .dsa-story-toast.fx-ink.is-open .dsa-toast-media-wrap {
        animation: dsaStickerSquash 0.45s ease;
      }

      .dsa-story-toast.fx-bounce.is-open .dsa-toast-media-wrap {
        animation: dsaStickerSquash 0.44s cubic-bezier(0.22, 1.3, 0.36, 1);
      }

      /* Floating lightweight CSS burst particles (desktop only) */
      .dsa-fx-spark {
        position: fixed;
        z-index: 995;
        pointer-events: none;
        font-size: var(--sz, 16px);
        font-weight: 900;
        color: var(--col, #ef4444);
        text-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
        will-change: transform, opacity;
        animation: dsaSparkFly var(--dur, 760ms) cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .dsa-fx-spark.is-heart {
        animation: dsaHeartFloat var(--dur, 920ms) ease-out forwards;
      }

      @keyframes dsaStickerSquash {
        0% { transform: scale(0.55) rotate(-10deg); }
        45% { transform: scale(1.14, 0.9) rotate(4deg); }
        72% { transform: scale(0.95, 1.05) rotate(-2deg); }
        100% { transform: scale(1) rotate(0deg); }
      }
      @keyframes dsaCritSpinPop {
        0% { transform: scale(0.4) rotate(-26deg); }
        55% { transform: scale(1.18) rotate(8deg); }
        100% { transform: scale(1) rotate(0deg); }
      }
      @keyframes dsaHeartBounce {
        0%, 100% { transform: scale(1); }
        35% { transform: scale(1.16) translateY(-4px); }
        65% { transform: scale(0.96); }
      }
      @keyframes dsaSpeedFlash {
        0% { opacity: 0.92; transform: scale(0.7) rotate(0deg); }
        100% { opacity: 0; transform: scale(1.25) rotate(18deg); }
      }
      @keyframes dsaShockRing {
        0% { opacity: 0.95; transform: scale(0.8); }
        100% { opacity: 0; transform: scale(5.4); }
      }
      @keyframes dsaGlitchKick {
        0% { transform: translate(0, 0); }
        25% { transform: translate(-4px, 1px) skewX(-2deg); }
        50% { transform: translate(4px, -1px) skewX(2deg); }
        75% { transform: translate(-2px, 0); }
        100% { transform: translate(0, 0); }
      }
      @keyframes dsaBadgePop {
        0% { opacity: 0; transform: scale(0.5) translateY(8px) rotate(-8deg); }
        100% { opacity: 1; transform: scale(1) translateY(0) rotate(-3deg); }
      }
      @keyframes dsaToastBar {
        0% { transform: scaleX(1); }
        100% { transform: scaleX(0); }
      }
      @keyframes dsaSparkFly {
        0% { opacity: 1; transform: translate(0, 0) scale(0.6) rotate(0deg); }
        100% { opacity: 0; transform: translate(var(--tx, 0px), var(--ty, -40px)) scale(1.15) rotate(var(--rot, 35deg)); }
      }
      @keyframes dsaHeartFloat {
        0% { opacity: 0.95; transform: translate(0, 0) scale(0.65); }
        60% { opacity: 0.9; }
        100% { opacity: 0; transform: translate(var(--tx, 0px), var(--ty, -76px)) scale(1.2) rotate(var(--rot, 14deg)); }
      }

      /* Safe mode for Telegram WebView & Reduced Motion */
      html.is-tg-webview .dsa-toast-speedlines,
      html.is-tg-webview .dsa-toast-ring,
      body.fx-clean .dsa-toast-speedlines,
      body.fx-clean .dsa-toast-ring {
        display: none !important;
      }

      @media (max-width: 900px) {
        .dsa-story-toast { bottom: 78px; right: 12px; max-width: calc(100vw - 24px); }
        .dsa-toast-media-wrap { width: 66px; height: 66px; }
      }
    `;
    document.head.appendChild(s);
  }

  let toastEl = null;
  let toastTimer = null;
  const cooldowns = new Map();

  function passCooldown(key, ms) {
    const now = Date.now();
    const until = cooldowns.get(key) || 0;
    if (now < until) return false;
    cooldowns.set(key, now + ms);
    return true;
  }

  function spawnFxBurst(fx, anchorEl) {
    if (isFxReduced()) return;
    const rect = anchorEl?.getBoundingClientRect?.();
    if (!rect || rect.width === 0) return;
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.48;

    const presets = {
      impact: { chars: ["⚡", "✦", "★", "◆"], colors: ["#ef4444", "#f59e0b", "#00f2fe"], count: 8, heart: false },
      crit: { chars: ["★", "✦", "⚡", "20"], colors: ["#f59e0b", "#ef4444", "#fde047"], count: 9, heart: false },
      hearts: { chars: ["♥", "✦", "♥", "♡"], colors: ["#ef4444", "#fb7185", "#ec4899"], count: 7, heart: true },
      glitch: { chars: ["⚡", "◆", "✦"], colors: ["#ec4899", "#00f2fe", "#ef4444"], count: 6, heart: false },
      ink: { chars: ["✦", "●", "◆"], colors: ["#00f2fe", "#ef4444", "#a855f7"], count: 6, heart: false },
    };
    const cfg = presets[fx];
    if (!cfg) return;

    for (let i = 0; i < cfg.count; i++) {
      const sp = document.createElement("span");
      sp.className = `dsa-fx-spark${cfg.heart ? " is-heart" : ""}`;
      sp.textContent = cfg.chars[i % cfg.chars.length];
      const angle = cfg.heart
        ? (-Math.PI * 0.85) + (i / Math.max(1, cfg.count - 1)) * (Math.PI * 0.7)
        : (Math.PI * 2 * i) / cfg.count + (Math.random() * 0.35 - 0.17);
      const dist = cfg.heart ? 46 + Math.random() * 44 : 42 + Math.random() * 48;
      const tx = Math.round(Math.cos(angle) * dist);
      const ty = Math.round(Math.sin(angle) * dist - (cfg.heart ? 24 : 8));
      sp.style.left = `${Math.round(cx)}px`;
      sp.style.top = `${Math.round(cy)}px`;
      sp.style.setProperty("--tx", `${tx}px`);
      sp.style.setProperty("--ty", `${ty}px`);
      sp.style.setProperty("--rot", `${Math.round(Math.random() * 70 - 35)}deg`);
      sp.style.setProperty("--sz", `${13 + Math.round(Math.random() * 7)}px`);
      sp.style.setProperty("--col", cfg.colors[i % cfg.colors.length]);
      sp.style.setProperty("--dur", `${cfg.heart ? 880 : 720}ms`);
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 960);
    }
  }

  function playReactionSound(fx) {
    try {
      const snd = window.DSA_SOUND;
      if (!snd || !snd.isEnabled?.()) return;
      if (fx === "crit" || fx === "impact") snd.play?.("success");
      else if (fx === "glitch") snd.play?.("click");
      else snd.play?.("pop");
    } catch (_) {}
  }

  const POKE_POOL = [
    { stem: "12_VEX_AHAHA", role: "Векс // Панк-настрій", text: "Ахаха, лоскотно! Тицяй на картки в каталозі, там теж вогонь!", fx: "impact" },
    { stem: "26_VEX_ROK_N_ROL", role: "Векс // Рок-хвиля", text: "Рок-н-рол! Залітай у мій щоденник @vex_dsa_diary або в бот @VEX_dsa_bot!", fx: "impact" },
    { stem: "13_VEX_BAZA", role: "Векс // Оцінка", text: "База! У тебе точно хороший смак у мерчі!", fx: "ink" },
    { stem: "06_VEX_ZATSYNY", role: "Векс // Гід D&A", text: "Підказка: клікни 5 разів по логотипу D&A у шапці — знайдеш пасхалку!", fx: "crit", badge: "СЕКРЕТ" },
  ];
  let pokeIdx = 0;

  function showStoryToast(opts) {
    // Support both object API and legacy (stem, text, uiKey)
    let cfg = opts;
    if (typeof opts === "string") {
      cfg = { stem: arguments[0], text: arguments[1], uiKey: arguments[2] || "" };
    }
    const {
      stem = "10_VEX_DYAKUYU",
      pack = "",
      text = "",
      uiKey = "",
      role = "Векс // Гід D&A",
      fx = "bounce",
      badge = "",
      duration = 4200,
    } = cfg || {};
    if (!text) return;

    const lite = isLiteMedia();
    const customUi = uiKey ? uiUrl(uiKey) : "";
    const useImg = lite || Boolean(customUi);
    const src = customUi || (lite ? staticUrl(stem, pack) : animUrl(stem, pack)) || staticUrl(stem, pack);
    if (!src) return;

    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "dsa-story-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }

    toastEl.className = `dsa-story-toast fx-${fx}`;
    toastEl.style.setProperty("--toast-dur", `${duration}ms`);
    toastEl.innerHTML = `
      <div class="dsa-toast-clip">
        <div class="dsa-toast-speedlines"></div>
        <div class="dsa-toast-ring"></div>
        <div class="dsa-toast-progress"></div>
      </div>
      ${badge ? `<span class="dsa-toast-badge">${badge}</span>` : ""}
      <div class="dsa-toast-media-wrap" title="Клікни на Векс!">
        ${
          useImg
            ? `<img src="${src}" alt="Векс">`
            : `<video src="${src}" poster="${staticUrl(stem, pack)}" autoplay loop muted playsinline></video>`
        }
      </div>
      <div class="dsa-toast-body">
        <span class="dsa-toast-role">⚡ ${role}</span>
        <span class="dsa-toast-text"></span>
      </div>
      <button type="button" class="dsa-toast-close" aria-label="Закрити">&times;</button>
    `;

    toastEl.querySelector(".dsa-toast-text").textContent = text;
    if (!useImg) {
      const v = toastEl.querySelector("video");
      if (v) v.play().catch(() => {});
    }

    toastEl.querySelector(".dsa-toast-close")?.addEventListener("click", (e) => {
      e.stopPropagation();
      toastEl.classList.remove("is-open");
      clearTimeout(toastTimer);
    });

    const mediaWrap = toastEl.querySelector(".dsa-toast-media-wrap");
    mediaWrap?.addEventListener("click", (e) => {
      e.stopPropagation();
      const next = POKE_POOL[pokeIdx++ % POKE_POOL.length];
      showStoryToast({ ...next, duration: 3800 });
    });

    // Trigger reflow to restart FX animations cleanly
    void toastEl.offsetWidth;
    toastEl.classList.add("is-open");

    if (fx !== "bounce") {
      setTimeout(() => spawnFxBurst(fx, mediaWrap), 90);
    }
    playReactionSound(fx);

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-open"), duration);
  }

  /* 1. Multi-keyword Search Easter Eggs in Catalog */
  function wireSearchEasterEggs() {
    const input = document.getElementById("search-input");
    const grid = document.getElementById("products-grid");
    if (!input || !grid) return;

    const EGGS = [
      {
        id: "manga",
        re: /(манг|манґ|комікс|комикс|manga|книжк|книг)/i,
        stem: "05_VEX_MANGY_NEMA",
        pack: "SFW",
        cls: "",
        kicker: "ВЕКС // ФАКТ ПРО D&A",
        title: "Манґи й паперових книжок немає — зате є жирний аніме-мерч!",
        body: "У D&A спеціалізуємося на японських фігурках, картках TCG, авторському хендмейді, косплеї та НРІ.",
        fx: "glitch",
      },
      {
        id: "nri",
        re: /(d20|д20|днд|dnd|нрі|нри|кубик|дайс|dice|ttrpg)/i,
        stem: "03_VEX_KRYT_D20",
        pack: "SFW",
        cls: "egg-crit",
        kicker: "NAT 20! // НРІ-КУТОЧОК D&A",
        title: "КРИТ D20! Бро Кумі водить НРІ по різних сетингах!",
        body: "У нас є литі дайси, дайстреї та мініатюри. Хочеш на партію у Києві — залітай у наш чат або @VEX_dsa_bot!",
        fx: "crit",
      },
      {
        id: "nsfw21",
        re: /(21\+|ecchi|етті|хентай|hentai|дакімакур|дакимакур|dakimakura|18\+)/i,
        stem: "06_VEX_OY_ZAYSHOV",
        pack: "21PLUS",
        cls: "egg-21",
        kicker: "ВЕКС // 21+ СЕЙФ",
        title: "Ой, зайшов у 21+ Сейф Векс! Тсс...",
        body: "Колекційні дакімакури, артбуки та гострі стікери 21+ — запитуй свіжу добірку напряму в @magazindsa!",
        fx: "hearts",
      },
      {
        id: "craft",
        re: /(кастом|покрас|аерограф|3д|3d|друк|маск|коспле|хендмейд)/i,
        stem: "08_VEX_KRAFTYMO",
        pack: "SFW",
        cls: "egg-craft",
        kicker: "ВЕКС // КРАФТЕРКА МАЙСТЕРНІ",
        title: "Крафтимо під твоє ТЗ у Майстерні D&A!",
        body: "Художній розпис одягу, маски, SLA/DLP 3D-друк і фінішний покрас — оформи заявку в розділі «Майстерня».",
        fx: "impact",
      },
      {
        id: "vex",
        re: /\b(векс|vex)\b/i,
        stem: "26_VEX_ROK_N_ROL",
        pack: "SFW",
        cls: "",
        kicker: "ВЕКС // МАСКОТ D&A",
        title: "Шукаєш мене? Лови рок-н-рол!",
        body: "Я живу в @VEX_dsa_bot, веду щоденник @vex_dsa_diary і маю свій анімований манга-стікерпак!",
        fx: "impact",
      },
    ];

    let box = null;
    let lastEggId = "";
    const check = () => {
      const q = (input.value || "").trim();
      const hit = q ? EGGS.find((e) => e.re.test(q)) : null;
      if (hit) {
        if (!box) {
          box = document.createElement("div");
          grid.parentElement.insertBefore(box, grid);
        }
        if (lastEggId !== hit.id) {
          lastEggId = hit.id;
          const lite = isLiteMedia();
          const mediaSrc = lite ? staticUrl(hit.stem, hit.pack) : animUrl(hit.stem, hit.pack);
          const poster = staticUrl(hit.stem, hit.pack);
          const mediaHtml = lite
            ? `<img src="${mediaSrc || poster}" alt="">`
            : `<video src="${mediaSrc}" poster="${poster}" autoplay loop muted playsinline></video>`;
          box.className = `dsa-manga-easter-egg ${hit.cls}`;
          box.innerHTML = `
            ${mediaHtml}
            <div>
              <span class="dsa-egg-kicker">⚡ ${hit.kicker}</span>
              <strong>${hit.title}</strong>
              <p>${hit.body}</p>
            </div>
          `;
          spawnFxBurst(hit.fx, box.querySelector("img, video"));
        }
        box.style.display = "flex";
      } else if (box) {
        lastEggId = "";
        box.style.display = "none";
      }
    };
    input.addEventListener("input", check);
  }

  /* 2. Empty Cart with 5-mode clickable sticker rotation + squash FX */
  function wireEmptyCartAnimation() {
    const cartItems = document.getElementById("cart-items");
    if (!cartItems) return;

    const cartModes = [
      { type: "anim", stem: "14_VEX_CHEKAYU", quote: "Твій кошик порожній. Векс чекає — обери щось круте в каталозі!" },
      { type: "ui", key: "empty_basket_porozhno", quote: "Порожньо! Перевернула весь кошик — залітай на полиці DsA!" },
      { type: "ui", key: "empty_basket_doday", quote: "Додай щось! Фігурки, картки TCG або авторський хендмейд вже чекають." },
      { type: "ui", key: "empty_cart_porozhno", quote: "Візок пустий — натисни на мене ще раз або гайда обирати мерч!" },
      { type: "ui", key: "empty_cart_de_tovary", quote: "Де товари?! Обери щось на полицях або замов кастом у майстерні!" },
    ];
    let modeIdx = 0;

    const inject = () => {
      const empty = cartItems.querySelector(".empty-cart-message");
      if (!empty || empty.querySelector(".dsa-empty-cart-vex")) return;
      const lite = isLiteMedia();

      const renderMode = (idx, withFx) => {
        const m = cartModes[idx % cartModes.length];
        const prev = empty.querySelector(".dsa-empty-cart-vex");
        if (prev) prev.remove();
        let el;
        const src = m.type === "ui" ? uiUrl(m.key) : (lite ? staticUrl(m.stem) : animUrl(m.stem));
        if (!src) return;
        if (m.type === "ui" || lite) {
          el = document.createElement("img");
          el.alt = "Векс — кошик порожній";
        } else {
          el = document.createElement("video");
          el.autoplay = true;
          el.loop = true;
          el.muted = true;
          el.playsInline = true;
          el.poster = staticUrl(m.stem);
        }
        el.className = "dsa-empty-cart-vex" + (withFx ? " is-pop" : "");
        el.title = "Натисни на Векс для іншої емоції!";
        el.src = src;
        el.addEventListener("click", () => {
          modeIdx = (modeIdx + 1) % cartModes.length;
          renderMode(modeIdx, true);
        });
        empty.prepend(el);
        if (withFx) spawnFxBurst("impact", el);
        const p = empty.querySelector("p");
        if (p) p.textContent = m.quote;
      };

      empty.classList.add("has-vex-sticker");
      if (!empty.querySelector(".dsa-empty-role-tag")) {
        const tag = document.createElement("div");
        tag.className = "dsa-empty-role-tag";
        tag.innerHTML = `<i class="fas fa-headset"></i> Векс // Менеджерка полиць`;
        const p = empty.querySelector("p");
        if (p) empty.insertBefore(tag, p);
      }
      renderMode(modeIdx, false);
    };
    inject();
    new MutationObserver(inject).observe(cartItems, { childList: true, subtree: true });
  }

  /* 3. Empty Search / Empty Favorites stickers + click burst FX */
  function wireEmptySearchStickers() {
    const grid = document.getElementById("products-grid");
    if (!grid) return;
    const searchPool = [
      { key: "empty_search_binoculars", quote: "Векс шукала з біноклем — за цим запитом порожньо! Спробуй інший запит або замов кастом." },
      { key: "empty_search_loupe", quote: "Заглянула з лупою — нічого не знайшлось! Скинь фільтри або напиши нам у @magazindsa." },
      { key: "empty_frame_pusto", quote: "Тут пусто! Але наші майстри можуть скрафтити річ під твій улюблений тайтл." },
    ];
    let sIdx = 0;

    const decorate = () => {
      const box = grid.querySelector(".empty-results");
      if (!box || box.querySelector(".dsa-empty-state-vex")) return;
      const p = box.querySelector("p");
      const isFav = p && /Обраному|❤️/i.test(p.textContent || "");
      const img = document.createElement("img");
      img.className = "dsa-empty-state-vex";
      if (isFav) {
        img.src = uiUrl("empty_fav_obrane") || uiUrl("empty_frame_pusto");
        img.alt = "Векс — Обране порожнє";
      } else {
        const pick = searchPool[sIdx % searchPool.length];
        img.src = uiUrl(pick.key) || uiUrl("empty_frame_pusto");
        img.alt = "Векс — нічого не знайдено";
        img.title = "Натисни на Векс!";
        if (p) p.textContent = pick.quote;
        img.addEventListener("click", () => {
          sIdx = (sIdx + 1) % searchPool.length;
          const next = searchPool[sIdx];
          img.src = uiUrl(next.key);
          img.classList.remove("is-pop");
          void img.offsetWidth;
          img.classList.add("is-pop");
          spawnFxBurst("ink", img);
          if (p) p.textContent = next.quote;
        });
      }
      if (!img.src) return;
      box.classList.add("has-vex-sticker");
      const tag = document.createElement("div");
      tag.className = "dsa-empty-role-tag";
      tag.innerHTML = isFav
        ? `<i class="fas fa-heart"></i> Векс // Твоє Обране`
        : `<i class="fas fa-headset"></i> Векс // Менеджерка пошуку`;
      box.prepend(tag);
      box.prepend(img);
    };
    decorate();
    new MutationObserver(decorate).observe(grid, { childList: true, subtree: true });
  }

  /* 4. Cabinet Empty Boxes */
  function wireCabinetEmptyBoxes() {
    const main = document.getElementById("cabinet-main");
    if (!main) return;
    const decorate = () => {
      main.querySelectorAll(".empty-box").forEach((box) => {
        if (box.querySelector(".dsa-empty-state-vex")) return;
        const txt = (box.textContent || "").toLowerCase();
        let key = "empty_bag_pusto";
        if (/обран|сердеч|улюблен/.test(txt)) key = "empty_fav_obrane";
        else if (/замовлен|історі/.test(txt)) key = "empty_folder_pusto";
        else if (/цін|до\/після|поданих|фото|студі/.test(txt)) key = "mgr_do_pislya";
        else if (/черз|немає|порожн/.test(txt)) key = "empty_frame_pusto";
        const src = uiUrl(key);
        if (!src) return;
        const img = document.createElement("img");
        img.className = "dsa-empty-state-vex";
        img.src = src;
        img.alt = "Векс — тут поки порожньо";
        img.loading = "lazy";
        box.classList.add("has-vex-sticker");
        box.prepend(img);
      });
    };
    decorate();
    new MutationObserver(decorate).observe(main, { childList: true, subtree: true });
  }

  /* 5. Secret 5-Click BANKAI Logo Easter Egg */
  function wireLogoBankaiEgg() {
    let clicks = 0;
    let resetTimer = null;
    document.addEventListener(
      "click",
      (e) => {
        const tag = e.target.closest?.(".brand-tag, .dsa-crest-3d-badge");
        const logo = tag || e.target.closest?.(".brand-link, .site-brand, .brand-logo");
        if (!logo) return;
        clicks++;
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => { clicks = 0; }, 2400);
        // Clicking the city/mode badge (KYIV / CRAFT LAB) or 3D crest stays on page so 5-click egg works smoothly
        if (tag) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (clicks >= 5) {
          clicks = 0;
          e.preventDefault();
          e.stopPropagation();
          showStoryToast({
            stem: "21_VEX_BANKAI",
            role: "Векс // Секретна пасхалка",
            text: "БАНКАЙ! Ти активував секретну пасхалку Векс! Скрінь і покажи на «Даринку» або в @magazindsa!",
            fx: "impact",
            badge: "BANKAI!",
            duration: 5600,
          });
        }
      },
      true
    );
  }

  /* 6. Time-of-Day Welcome Greeting (once per session, gentle delay) */
  function wireTimeOfDayGreeting() {
    if (sessionStorage.getItem("dsa_vex_greeted_v2")) return;
    const isHomeOrCatalog = Boolean(document.getElementById("hero") || document.getElementById("products-grid"));
    if (!isHomeOrCatalog) return;
    setTimeout(() => {
      if (sessionStorage.getItem("dsa_vex_greeted_v2") || toastEl?.classList.contains("is-open")) return;
      sessionStorage.setItem("dsa_vex_greeted_v2", "1");
      const h = new Date().getHours();
      if (h >= 6 && h < 12) {
        showStoryToast({
          stem: "31_VEX_RANOK",
          role: "Векс // Ранкова зміна",
          text: "Добрий ранок! Бери каву і гайда дивитися свіжі полиці D&A Store!",
          fx: "ink",
          duration: 4200,
        });
      } else if (h >= 22 || h < 6) {
        showStoryToast({
          stem: "11_VEX_DOBRANICH",
          role: "Векс // Нічний двіж",
          text: "Нічна зміна в D&A! Заварюй чай і спокійно обирай фігурки чи крафт.",
          fx: "ink",
          duration: 4200,
        });
      } else {
        showStoryToast({
          stem: "01_VEX_PRYVIT",
          role: "Векс // Гід D&A Store",
          text: "Привіт! Я Векс — твій живий гід по D&A. Клікай на мене, якщо хочеш драйву!",
          fx: "bounce",
          duration: 3800,
        });
      }
    }, 1700);
  }

  /* 7. All Interactive Site Reactions (Cart Combo, Favs, Theme, 3D Cards, Filters, Forms, Quick View) */
  function wireActionReactions() {
    let cartCombo = 0;

    // Theme change reaction
    const THEME_LINES = {
      obsidian: "Неон-Обсидіан увімкнено! Кіберпанк-вайб нічної майстерні на максимум!",
      washi: "Теплий Ваші-папір! Ламповий японський стиль — очі просто відпочивають!",
      neomanga: "Чорно-біла Нео-Манга! Мій фірмовий панк-стиль — кайф!",
    };
    let lastTheme = document.documentElement?.dataset?.theme || "";
    const onThemeChange = (theme) => {
      if (!theme || theme === lastTheme) return;
      lastTheme = theme;
      if (!passCooldown("theme", 1500)) return;
      showStoryToast({
        stem: "36_VEX_KAYF",
        role: "Векс // Стилістка",
        text: THEME_LINES[theme] || "Нова атмосфера D&A — кайф!",
        fx: "ink",
        duration: 3600,
      });
    };
    window.addEventListener("dsa:theme-change", (e) => onThemeChange(e?.detail?.theme || document.documentElement?.dataset?.theme));
    if (document.documentElement) {
      new MutationObserver(() => onThemeChange(document.documentElement.dataset.theme))
        .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }

    // Global click reactions (capture phase so e.stopPropagation() in catalog cards doesn't swallow add-to-cart / fav!)
    document.addEventListener(
      "click",
      (e) => {
        const t = e.target;
        if (!t?.closest) return;

        // Add to cart combo (x1 -> x2 -> x3+ LEGEND!)
        if (t.closest("[data-add-id], .btn-add-to-cart, .add-to-cart-btn, .qv-add-btn, #qv-add-btn")) {
          cartCombo++;
          if (cartCombo >= 3) {
            showStoryToast({
              stem: "40_VEX_LEHENDA",
              role: "Векс // Менеджерка полиць",
              text: `ЛЕГЕНДА! Вже ${cartCombo} позиції в кошику — полиця вдома буде вогонь!`,
              fx: "crit",
              badge: `COMBO x${cartCombo}!`,
              duration: 4200,
            });
          } else if (cartCombo === 2) {
            showStoryToast({
              stem: "23_VEX_ZLOVYLA",
              role: "Векс // Менеджерка полиць",
              text: "Зловила! Друга позиція в кошику — чудовий смак!",
              fx: "impact",
              badge: "x2",
              duration: 3600,
            });
          } else {
            showStoryToast({
              stem: "02_VEX_VOHON",
              role: "Векс // Менеджерка полиць",
              text: "Вогонь! Додано до кошика — менеджерка Векс схвалює вибір!",
              fx: "impact",
              duration: 3600,
            });
          }
          return;
        }

        // Checkout button
        if (t.closest("#btn-checkout")) {
          showStoryToast({
            stem: "10_VEX_DYAKUYU",
            uiKey: "mgr_np_yide",
            role: "Векс // Логістика НП",
            text: "НП вже їде! Передаємо замовлення нашій директорці в @magazindsa!",
            fx: "impact",
            badge: "ДЯКУЮ!",
            duration: 4400,
          });
          return;
        }

        // Favorite toggle
        if (t.closest(".fav-btn, .fav-toggle-btn, [data-fav-id], #qv-fav-btn")) {
          showStoryToast({
            stem: "15_VEX_KHOCHU",
            uiKey: "empty_fav_obrane",
            role: "Векс // Твоє Обране",
            text: "Збережено в Обране! Не загубиться на полицях!",
            fx: "hearts",
            duration: 3200,
          });
          return;
        }

        // Blog / Sticker Studio / Catalog 21+ filter click
        const chip = t.closest(".blog-chip, .cat-pill, [data-cat], [data-filter]");
        if (chip) {
          const val = `${chip.dataset.cat || ""} ${chip.dataset.filter || ""} ${chip.textContent || ""}`.toLowerCase();
          if (/(ecchi|21\+|nsfw)/.test(val) && passCooldown("21plus", 5000)) {
            showStoryToast({
              stem: "04_VEX_HARYACHE",
              pack: "21PLUS",
              role: "Векс // 21+ Сейф",
              text: "Ой, гаряча полиця 21+! Найсміливіші колекційні штуки та стікери Векс!",
              fx: "glitch",
              badge: "21+ СЕЙФ",
              duration: 4000,
            });
            return;
          }
          if (/(nri|нрі|дайс|кубик)/.test(val) && passCooldown("nri", 6000)) {
            showStoryToast({
              stem: "03_VEX_KRYT_D20",
              role: "Векс // НРІ-компаньйонка",
              text: "Крит D20! Забирай дайси й записуйся на київську НРІ-партію з Кумі!",
              fx: "crit",
              badge: "NAT 20!",
              duration: 3800,
            });
            return;
          }
        }

        // Quick View open on catalog product image/title
        if (t.closest(".product-card .product-image, .quick-view-btn") && passCooldown("qv", 14000)) {
          showStoryToast({
            stem: "28_VEX_ROZSHYRENNYA",
            role: "Векс // Огляд позиції",
            text: "Заціни деталі ближче! Гортай фото та перевіряй характеристики.",
            fx: "bounce",
            duration: 3200,
          });
          return;
        }

        // Sticker Studio card click reaction
        if (t.closest(".sticker-card, .ss-card") && passCooldown("sticker-studio", 4500)) {
          showStoryToast({
            stem: "06_VEX_ZATSYNY",
            role: "Векс // Стікер-Студія",
            text: "Класний вибір! Повний анімований манга-пак можна забрати в Telegram в 1 клік!",
            fx: "impact",
            duration: 3400,
          });
        }
      },
      true
    );

    // Forms submit (Workshop custom & About quick inquiry)
    document.addEventListener("submit", (e) => {
      const form = e.target;
      if (!form?.matches) return;
      if (form.matches("#workshop-form, #contact-form")) {
        showStoryToast({
          stem: "27_VEX_ZAPYSALA",
          role: form.id === "workshop-form" ? "Векс // Крафтерка" : "Векс // Менеджерка зв'язку",
          text: "Записала! Відкриваю чат із @magazindsa — відповімо швидко!",
          fx: "hearts",
          badge: "ЗАПИСАЛА!",
          duration: 4200,
        });
      }
    });

    // Custom events from 3D Card Studio, Footer Farewell & other modules
    window.addEventListener("dsa:vex-react", (e) => {
      const d = e.detail || {};
      if (d.type === "card-skin") {
        const sid = String(d.skinId || "");
        if (sid.includes("Chibi")) {
          showStoryToast({
            stem: "18_VEX_OBIIMAYU",
            role: "Векс // Візитка Chibi",
            text: "Чібі-Векс активована — максимальна милота на головній візитці!",
            fx: "hearts",
            duration: 3600,
          });
        } else if (sid.includes("Manga")) {
          showStoryToast({
            stem: "26_VEX_ROK_N_ROL",
            role: "Векс // Візитка Manga BW",
            text: "Чорно-біла манга-класика — мій фірмовий панк-стиль!",
            fx: "glitch",
            duration: 3600,
          });
        } else if (passCooldown("card-skin", 2200)) {
          showStoryToast({
            stem: "29_VEX_VYBUKH",
            role: "Векс // 3D-Студія",
            text: d.text || "Вибуховий скін 3D-візитки! Крути її на всі 360°!",
            fx: "impact",
            duration: 3400,
          });
        }
        return;
      }
      if (d.type === "card-flip") {
        if (!passCooldown("card-flip", 6500)) return;
        showStoryToast({
          stem: "06_VEX_ZATSYNY",
          role: "Векс // 3D-Візитка",
          text: d.onBack
            ? "Зворот із контактами й QR! Потягни картку мишкою або пальцем на 360°!"
            : "Заціни голографічний відблиск на 3D-візитці D&A!",
          fx: "impact",
          duration: 3400,
        });
        return;
      }
      if (d.text) {
        showStoryToast({
          stem: d.stem || "10_VEX_DYAKUYU",
          pack: d.pack || "",
          text: d.text,
          uiKey: d.uiKey || "",
          role: d.role || "Векс // Гід D&A",
          fx: d.fx || "impact",
          badge: d.badge || "",
          duration: d.duration || 3800,
        });
      }
    });
  }

  // Expose helper for debugging / console / future modules
  window.DSA_VEX_REACT = showStoryToast;

  function boot() {
    injectStyles();
    wireSearchEasterEggs();
    wireEmptyCartAnimation();
    wireEmptySearchStickers();
    wireCabinetEmptyBoxes();
    wireLogoBankaiEgg();
    wireTimeOfDayGreeting();
    wireActionReactions();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
