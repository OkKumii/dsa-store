/**
 * D&A Store // Module 20: Clean 1-to-1 About & Cabinet Upgrade
 * - About: adds clean 2K banners to Location/Delivery/Festivals & live 720p VEX in Dossier
 * - Cabinet: keeps exact 5-role TG cabinet cleanly interactive for previewing roles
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

  function injectStyles() {
    if (document.getElementById("dsa-about-clean-css")) return;
    const s = document.createElement("style");
    s.id = "dsa-about-clean-css";
    s.textContent = `
      .dsa-about-card-photo {
        margin: -22px -22px 14px;
        aspect-ratio: 16 / 8.5;
        overflow: hidden;
        border-bottom: 1px solid var(--border-subtle);
        background: #0c0d14;
      }
      .dsa-about-card-photo img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 22%;
        transition: transform 0.35s ease;
      }
      .info-card:hover .dsa-about-card-photo img {
        transform: scale(1.04);
      }
      .dsa-dossier-vex-video {
        width: min(260px, 100%);
        height: min(260px, 70vw);
        object-fit: contain;
        margin: 0 auto;
        display: block;
        filter: drop-shadow(0 14px 24px rgba(0, 0, 0, 0.45));
      }
    `;
    document.head.appendChild(s);
  }

  function upgradeAbout() {
    const aboutHero = document.querySelector(".about-hero");
    if (!aboutHero) return;
    injectStyles();

    const b2k = ASSETS.banners_2k || {};
    const cards = document.querySelectorAll("#delivery .three-col-grid > article.info-card");
    const files = [b2k.delivery_box, b2k.about_world_map, b2k.events_festival];
    cards.forEach((card, i) => {
      if (!files[i] || card.querySelector(".dsa-about-card-photo")) return;
      card.style.overflow = "hidden";
      const box = document.createElement("div");
      box.className = "dsa-about-card-photo";
      box.innerHTML = `<img src="${BASE}${files[i]}" alt="" loading="lazy">`;
      card.prepend(box);
    });

    // Live animated VEX on desktop, crisp transparent WebP on Telegram/mobile WebView
    const dossierImg = document.querySelector(".mascot-dossier img, #mascot img");
    const rockSrc = findAnim("26_VEX_ROK_N_ROL");
    const rockStatic = findStatic("26_VEX_ROK_N_ROL");
    if (dossierImg) {
      if (isLiteMedia()) {
        if (rockStatic) dossierImg.src = rockStatic;
        dossierImg.classList.add("dsa-dossier-vex-video");
      } else if (rockSrc) {
        const v = document.createElement("video");
        v.className = "dsa-dossier-vex-video";
        v.src = rockSrc;
        if (rockStatic) v.poster = rockStatic;
        v.autoplay = true;
        v.loop = true;
        v.muted = true;
        v.playsInline = true;
        v.preload = "none";
        v.setAttribute("aria-label", "Маскот Векс");
        dossierImg.replaceWith(v);
      }
    }
  }

  function upgradeCabinet() {
    // Allow previewing the 5-role demo switcher inside local preview without requiring ?dev=1
    const box = document.getElementById("preview-auth-box");
    if (box && window.DSA_PREVIEW_50_AGENTS) {
      box.style.display = "block";
    }
  }

  function boot() {
    upgradeAbout();
    upgradeCabinet();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
