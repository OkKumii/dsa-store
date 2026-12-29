/**
 * D&A Store // Module 24: Clean 1-to-1 Home Enhancements
 * - Strictly preserves the exact 1-to-1 release Home layout & Ukrainian store text
 * - Upgrades the 3 existing Gateways with crisp 3D animated VEX (Workshop) and real theme-matched
 *   Business Card preview (About) without dumping extra preview/demo blocks onto the homepage
 * - Adds a subtle narrative animated VEX wave sticker peeking gently near the footer
 */
(() => {
  "use strict";

  const ASSETS = window.DSA_MASTER_ASSETS;
  if (!ASSETS) return;
  const BASE = window.DSA_BASE || "";

  function findAnim(stem) {
    const hit = (ASSETS.pack_anim || []).find((a) => a.stem === stem);
    return hit ? `${BASE}${hit.file}` : "";
  }

  function findStatic(stem) {
    const hit = (ASSETS.pack_static || []).find((a) => a.stem === stem);
    return hit ? `${BASE}${hit.file}` : "";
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

  function pickThemeCardFront() {
    const t = document.documentElement.dataset.theme || "obsidian";
    const cards = ASSETS.cards_12 || [];
    const want = t === "washi" ? "04_Sumie" : t === "neomanga" ? "02_Manga" : "05_Neon";
    const hit = cards.find((c) => c.id.includes(want)) || cards[0];
    return hit ? `${BASE}${hit.front}` : "";
  }

  function injectStyles() {
    if (document.getElementById("dsa-home-clean-css")) return;
    const s = document.createElement("style");
    s.id = "dsa-home-clean-css";
    s.textContent = `
      .gw-workshop .dsa-gw-vex-video {
        width: 148px;
        height: 148px;
        object-fit: contain;
        filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.45));
      }
      .gw-about .gw-card-img {
        border-radius: 12px;
        box-shadow: 0 12px 26px rgba(0, 0, 0, 0.45);
        transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .gw-about:hover .gw-card-img {
        transform: perspective(600px) rotateY(-8deg) rotateX(4deg) scale(1.03);
      }
      /* Subtle narrative VEX farewell sticker sitting naturally beside footer links */
      .dsa-footer-vex-story {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        margin: 0 auto 14px;
      }
      .dsa-footer-vex-story video,
      .dsa-footer-vex-story img {
        width: 82px;
        height: 82px;
        object-fit: contain;
        filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.38));
      }
    `;
    document.head.appendChild(s);
  }

  function boot() {
    if (!document.getElementById("hero")) return;
    injectStyles();
    const lite = isLiteMedia();

    // 1. Workshop Gateway: live animated Vex on desktop, crisp transparent WebP on Telegram/mobile WebView
    const gwWorkshopArt = document.querySelector(".gw-workshop .gw-art");
    const craftAnim = findAnim("08_VEX_KRAFTYMO");
    const craftStatic = findStatic("08_VEX_KRAFTYMO");
    if (gwWorkshopArt) {
      if (lite) {
        if (craftStatic) gwWorkshopArt.src = craftStatic;
        gwWorkshopArt.classList.add("dsa-gw-vex-video");
      } else if (craftAnim) {
        const v = document.createElement("video");
        v.className = "dsa-gw-vex-video";
        v.src = craftAnim;
        if (craftStatic) v.poster = craftStatic;
        v.autoplay = true;
        v.loop = true;
        v.muted = true;
        v.playsInline = true;
        v.preload = "none";
        v.setAttribute("aria-label", "Майстерня D&A");
        gwWorkshopArt.replaceWith(v);
      }
    }

    // 2. About Gateway: live theme-matched real Business Card front preview
    const cardImg = document.querySelector(".gw-about .gw-card-img");
    function syncCardThumb() {
      if (!cardImg) return;
      const src = pickThemeCardFront();
      if (src) cardImg.src = src;
    }
    syncCardThumb();
    window.addEventListener("dsa:theme-change", syncCardThumb);

    // 3. Subtle narrative VEX waving goodbye above footer links
    const footer = document.querySelector("footer.site-footer");
    const waveAnim = findAnim("20_VEX_DO_ZUSTRICHI");
    const waveStatic = findStatic("20_VEX_DO_ZUSTRICHI");
    if (footer && (waveAnim || waveStatic) && !footer.querySelector(".dsa-footer-vex-story")) {
      const wrap = document.createElement("div");
      wrap.className = "dsa-footer-vex-story";
      if (lite && waveStatic) {
        const img = document.createElement("img");
        img.src = waveStatic;
        img.alt = "";
        img.loading = "lazy";
        img.setAttribute("aria-hidden", "true");
        wrap.appendChild(img);
      } else if (waveAnim) {
        const v = document.createElement("video");
        v.src = waveAnim;
        if (waveStatic) v.poster = waveStatic;
        v.autoplay = true;
        v.loop = true;
        v.muted = true;
        v.playsInline = true;
        v.preload = "none";
        v.setAttribute("aria-hidden", "true");
        wrap.appendChild(v);
      }
      footer.prepend(wrap);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
